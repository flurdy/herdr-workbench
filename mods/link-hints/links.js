import { URL } from "url";

// Foot's home-row hint alphabet.
export const ALPHABET = "sadfjklewcmpgh";
const MAX_ROWS = 8;
export const ROW_HEIGHT = 28;
const CHROME_HEIGHT = 100;

const CLOSERS = { ")": "(", "]": "[", "}": "{" };
const trimEnd = text => text.replace(/[.,;:!?…]+$/u, "");

// Drops prose and Markdown delimiters, but keeps balanced brackets in the address.
function trimLink(raw) {
  let link = trimEnd(raw);
  for (;;) {
    const last = link.slice(-1), opener = CLOSERS[last];
    if (!opener || link.split(last).length <= link.split(opener).length) return link;
    link = trimEnd(link.slice(0, -1));
  }
}

// Explicit OSC 8 destinations are exact; only visible prose needs punctuation trimming.
export function extractLinks(text, targets = []) {
  const links = new Map();
  function add(url) {
    if (typeof url !== "string" || !/^https?:\/\/[^/?#]/i.test(url) ||
        /[\s\\\x00-\x1f\x7f-\x9f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/u.test(url)) return;
    try {
      const parsed = new URL(url);
      if (parsed.hostname && !parsed.username && !parsed.password && !links.has(parsed.href)) {
        links.set(parsed.href, url);
      }
    } catch (_) { /* An incomplete address is not a link. */ }
  }
  for (const target of targets) add(target);
  for (const raw of text.match(/(?:https?:\/\/|\bwww\.)[^\s<>"'`\x00-\x1f\x7f]+/gi) ?? []) {
    const link = trimLink(raw);
    add(/^www\./i.test(link) ? `https://${link}` : link);
  }
  return [...links.values()];
}

async function namedLinks(terminal, exec, app) {
  try {
    const result = await exec("python3", ["-IB", `${app}/mods/link-hints/observe.py`, terminal], {timeout:3500});
    if (result.code === 0) {
      const targets = JSON.parse(result.stdout);
      if (Array.isArray(targets)) return targets;
    }
  } catch (_) { /* Observation is optional, including on older cores. */ }
  return [];
}

export async function readLinks(terminal, hc, exec, app) {
  // Neither read asks for history, which could scroll a full-screen program.
  const [screen, targets] = await Promise.all([
    hc(["read", "--json", "--lines", "0", terminal]),
    namedLinks(terminal, exec, app),
  ]);
  if (screen.code !== 0) throw new Error("Screen unavailable");
  return labelLinks(extractLinks(JSON.parse(screen.stdout).text, targets));
}

// Every hint has the same length, so none opens before a longer one is typed.
export function labelLinks(urls) {
  let width = 1;
  while (ALPHABET.length ** width < urls.length) width++;
  return urls.map((url, index) => {
    let hint = "";
    for (let i = 0, value = index; i < width; i++, value = Math.floor(value / ALPHABET.length)) {
      hint = ALPHABET[value % ALPHABET.length] + hint;
    }
    return { hint, url };
  });
}

export function pageRows(rows, at, height) {
  const count = Math.max(1, Math.min(MAX_ROWS, Math.floor((height - CHROME_HEIGHT) / ROW_HEIGHT)));
  const start = Math.max(0, Math.min(at - Math.floor(count / 2), rows.length - count));
  return { start, visible: rows.slice(start, start + count) };
}
