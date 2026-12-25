import importlib.util
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

SCRIPT = Path(__file__).resolve().parents[1] / "mods/link-hints/observe.py"
spec = importlib.util.spec_from_file_location("observer", SCRIPT)
observer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(observer)


class LinkHints(unittest.TestCase):
    def test_only_closed_web_targets_not_screen_text_or_other_osc(self):
        data = (
            b"private screen https://plain.example/\x1b]0;https://title.example\x07"
            b"\x1b]8;id=1;https://example.org/a;b!\x07Preview\x1b]8;;\x07"
            b"\x1b]8;;http://localhost:8000\x1b\\View\x1b]8;;\x1b\\"
            b"\x1b]8;;file:///private\x07File\x1b]8;;\x07"
            b"\x1b]8;;https://example.org/\xff\x07"
            b"\x1b]8;;https://truncated.example"
        )
        self.assertEqual(
            observer.targets(data),
            ["https://example.org/a;b!", "http://localhost:8000"],
        )

    def setUp(self):
        base = SCRIPT.parents[2] / ".artifacts"
        base.mkdir(exist_ok=True)
        temp = tempfile.TemporaryDirectory(dir=base)
        self.addCleanup(temp.cleanup)
        self.folder = Path(temp.name)
        self.hc = self.folder / "hc"
        self.pid = self.folder / "pid"
        env = patch.dict(os.environ, PATH=str(self.folder))
        env.start()
        self.addCleanup(env.stop)

    def stub(self, body):
        self.hc.write_text(f"""#!{sys.executable}
import os,sys,time
assert sys.argv[1:] == ['attach','--observe','--history','0','desk/t9']
with open({str(self.pid)!r}, 'w') as f:
    f.write(str(os.getpid()))
{body}
""")
        self.hc.chmod(0o700)

    def assert_reaped(self):
        with self.assertRaises(ProcessLookupError):
            os.kill(int(self.pid.read_text()), 0)

    def test_split_terminator_keeps_stdin_open_and_reaps_only_observer(self):
        self.stub(r"""
import select
os.write(1,b'private screen\x1b]8;;https://example.net/\x1b')
assert not select.select([0],[],[],0.02)[0]
os.write(1,b'\\Demo\x1b]8;;\x1b\\')
sys.stdin.buffer.read()
""")
        result = subprocess.run(
            [sys.executable, "-IB", SCRIPT, "desk/t9"],
            capture_output=True,
            check=True,
            timeout=5,
        )
        self.assertEqual(result.stdout.strip(), b'["https://example.net/"]')
        self.assertEqual(result.stderr, b"")
        self.assert_reaped()

    def test_busy_repaint_returns_complete_targets_once_and_stops(self):
        self.stub(r"""
while True:
    os.write(1,b'\x1b]8;;https://example.org/live\x07Live\x1b]8;;\x07')
    time.sleep(0.02)
""")
        self.assertEqual(observer.observe("desk/t9"), ["https://example.org/live"])
        self.assert_reaped()

    def test_timeout_overflow_and_failed_attach_discard_partial_data(self):
        for body in ("time.sleep(10)", 'os.write(1,b"x"*8192)', "sys.exit(1)"):
            self.stub(body)
            with (
                patch.object(observer, "TIMEOUT", 0.35),
                patch.object(observer, "LIMIT", 4096),
            ):
                self.assertEqual(observer.observe("desk/t9"), [])
            self.assert_reaped()

    def test_invalid_target_is_not_an_option_or_an_implicit_terminal(self):
        with patch.object(observer.subprocess, "Popen") as launch:
            for terminal in ("", "--help", "t1\n", "../t2", "desk/--history"):
                self.assertEqual(observer.observe(terminal), [])
            launch.assert_not_called()
