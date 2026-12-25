"""Read only OSC 8 web targets from one bounded, screen-only Herdr repaint.

Based on Diego Echeverri's herdr-link-hints snapshot.py and links.js (MIT, see LICENSE).
"""

import json
import os
import re
import select
import subprocess
import sys
import time

TIMEOUT = 2.0
QUIET = 0.12
LIMIT = 1024 * 1024
OSC8 = re.compile(
    rb"\x1b\]8;[^;\x00-\x1f]*;(https?://[^\x00-\x1f]{1,8192})(?:\x07|\x1b\\)",
    re.IGNORECASE,
)


def targets(data):
    links = {}
    for match in OSC8.finditer(data):
        try:
            links[match[1].decode("utf-8")] = None
        except UnicodeDecodeError:
            continue
    return list(links)


def repaint(client):
    data = bytearray()
    deadline = time.monotonic() + TIMEOUT
    stop = deadline
    while True:
        remaining = stop - time.monotonic()
        if remaining <= 0:
            break
        wait = min(QUIET, remaining) if data else remaining
        if not select.select([client.stdout], [], [], wait)[0]:
            break
        chunk = os.read(client.stdout.fileno(), 65536)
        if not chunk:
            return targets(data) if client.wait(timeout=0.2) == 0 else []
        if not data:
            # Animated terminals need a deadline even when there is no quiet gap.
            stop = min(deadline, time.monotonic() + 0.4)
        data.extend(chunk)
        if len(data) > LIMIT:
            return []
    return targets(data) if time.monotonic() < deadline else []


def observe(terminal):
    if not re.fullmatch(r"(?:[a-zA-Z0-9_][\w.-]*/)?t[a-z0-9]+", terminal, re.ASCII):
        return []
    # Keep stdin open without writing. Terminate and reap only the observer CLI.
    with subprocess.Popen(
        ["hc", "attach", "--observe", "--history", "0", terminal],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
    ) as client:
        try:
            return repaint(client)
        finally:
            if client.poll() is None:
                client.terminate()
                try:
                    client.wait(timeout=0.25)
                except subprocess.TimeoutExpired:
                    client.kill()


if __name__ == "__main__":
    try:
        print(json.dumps(observe(sys.argv[1]) if len(sys.argv) == 2 else []))
    except (OSError, ValueError, subprocess.SubprocessError):
        print("[]")
