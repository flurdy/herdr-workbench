// Pi puts the title first; later lines can contain private dialog details.
function dialogTitle(msg) {
  if (typeof msg !== "string") return null;
  const title = msg.split(/[\r\n\u0085\u2028\u2029]/, 1)[0]
    .replace(/(?:\x1b\[|\x9b)[0-?]*[ -/]*[@-~]/g, "")
    .replace(/\t/g, " ").replace(/[\p{Cc}\p{Bidi_Control}\u200b]/gu, "")
    .replace(/\s+/g, " ").trim();
  if (!title || /^waiting for your answer[. …]*$/i.test(title)) return null;
  const chars = Array.from(title);
  return chars.length > 96 ? chars.slice(0, 95).join("") + "…" : title;
}

// The card's own display facts. Its place and actions still go by the tree in row-model.js.
export function inboxFacts(term, ps, sp) {
  const panes = new Map(ps.map((p) => [p.pane, p])), spaces = new Map(sp.map((s) => [s.id, s]));
  const memo = new Map();
  return (a) => {
    if (memo.has(a.address)) return memo.get(a.address);
    const pane = panes.get(a.pane), space = spaces.get(a.space);
    const machine = space?.machine === undefined ? (!a.mod && a.address.includes("/") ? a.address.split("/")[0] : null) : space.machine;
    const own = a.mod ? null : term.get(a.address);
    const report = own?.report?.state === own?.status ? own?.report : null;
    const kind = own?.status === "blocked" ? report?.kind : null;
    const failed = own?.status === "error";
    const attention = failed ? "Failed" : kind === "permission" ? "Approval" : kind === "question" ? "Input" : null;
    const hasError = failed && typeof report?.msg === "string" && Boolean(report.msg.trim());
    const facts = {
      machine, cwd: !a.mod ? pane?.cwd ?? null : null, branch: pane?.branch ?? null, attention, failed, hasError,
      get promptTitle() {
        if (a.app !== "pi" || a.status !== "blocked" || own?.state !== "live" || report?.app !== "pi") return null;
        return kind === "permission" || kind === "question" ? dialogTitle(report.msg) : null;
      },
    };
    memo.set(a.address, facts);
    return facts;
  };
}
