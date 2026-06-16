// Thin wrapper over the tmux CLI. Everything that actually shells out to tmux
// lives here, so the rest of the app deals only with plain JS objects.

import { execFileSync, spawnSync } from "node:child_process";

// Field separator for our `-F` format string. A literal tab is a safe choice:
// session names can contain spaces, but not tabs.
const SEP = "\t";
const FORMAT = ["#{session_name}", "#{session_windows}", "#{session_attached}", "#{session_created}"].join(SEP);

/**
 * Parse the raw stdout of `tmux list-sessions -F '<FORMAT>'` into structs.
 * Kept separate from the I/O so it can be unit-tested with sample output.
 */
export function parseSessions(raw) {
  return raw
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .map((line) => {
      const [name, windows, attached, created] = line.split(SEP);
      return {
        name,
        windows: Number.parseInt(windows, 10),
        attached: attached === "1",
        createdEpoch: Number.parseInt(created, 10),
      };
    });
}

/** True when tmux is callable on this machine. */
export function isTmuxInstalled() {
  const result = spawnSync("tmux", ["-V"], { stdio: "ignore" });
  return result.status === 0;
}

/** True when we're running inside an existing tmux session. */
export function insideTmux() {
  return Boolean(process.env.TMUX);
}

/**
 * Return the list of running sessions. An absent tmux server (nothing running
 * yet) is not an error here — it just means zero sessions.
 */
export function listSessions() {
  try {
    const raw = execFileSync("tmux", ["list-sessions", "-F", FORMAT], {
      encoding: "utf8",
    });
    return parseSessions(raw);
  } catch (err) {
    const stderr = String(err.stderr || "");
    if (stderr.includes("no server running")) return [];
    throw err;
  }
}

/**
 * Hand the terminal over to tmux for the chosen session. From inside tmux we
 * must `switch-client` (attaching would nest); from outside we `attach-session`.
 * stdio:'inherit' lets tmux take over our TTY directly.
 */
export function attachOrSwitch(name) {
  const args = insideTmux()
    ? ["switch-client", "-t", name]
    : ["attach-session", "-t", name];
  const result = spawnSync("tmux", args, { stdio: "inherit" });
  return result.status ?? 1;
}

/**
 * Create a new session and attach/switch to it. Detached-then-switch from
 * inside tmux, plain attaching create from outside.
 */
export function newSession(name) {
  if (insideTmux()) {
    const created = spawnSync("tmux", ["new-session", "-d", "-s", name], {
      stdio: "inherit",
    });
    if (created.status !== 0) return created.status ?? 1;
    return attachOrSwitch(name);
  }
  const result = spawnSync("tmux", ["new-session", "-s", name], {
    stdio: "inherit",
  });
  return result.status ?? 1;
}
