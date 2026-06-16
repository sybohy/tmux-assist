// Orchestration layer: decide what to show, read the user's choice, act on it.

import { select, input } from "@inquirer/prompts";
import {
  isTmuxInstalled,
  listSessions,
  attachOrSwitch,
  newSession,
} from "./tmux.js";
import { sessionLabel } from "./format.js";

// A sentinel value distinct from any session name, used for the "create new"
// menu entry.
const CREATE_NEW = Symbol("create-new");

async function promptForNewSession() {
  const name = await input({
    message: "Name for the new session:",
    default: "main",
    validate: (value) =>
      value.trim().length > 0 ? true : "Please enter a name.",
  });
  return newSession(name.trim());
}

export async function run() {
  if (!isTmuxInstalled()) {
    console.error("tmux-assist: tmux does not appear to be installed or on your PATH.");
    return 1;
  }

  const sessions = listSessions();

  // No sessions yet — offer to create one instead of dead-ending.
  if (sessions.length === 0) {
    const choice = await select({
      message: "No tmux sessions are running. What would you like to do?",
      choices: [
        { name: "Create a new session", value: CREATE_NEW },
        { name: "Exit", value: null },
      ],
    });
    if (choice === CREATE_NEW) return promptForNewSession();
    return 0;
  }

  const now = Math.floor(Date.now() / 1000);
  const choice = await select({
    message: "Which session do you want to attach to?",
    choices: [
      ...sessions.map((s) => ({ name: sessionLabel(s, now), value: s.name })),
      { name: "+ Create a new session", value: CREATE_NEW },
    ],
  });

  if (choice === CREATE_NEW) return promptForNewSession();
  return attachOrSwitch(choice);
}

/**
 * Entry wrapper. Translates a Ctrl+C at any prompt (inquirer throws
 * ExitPromptError) into a clean, silent exit rather than a stack trace.
 */
export async function main() {
  try {
    const code = await run();
    process.exit(code ?? 0);
  } catch (err) {
    if (err && err.name === "ExitPromptError") {
      process.exit(0); // user pressed Ctrl+C — nothing to apologise for
    }
    console.error(`tmux-assist: ${err.message}`);
    process.exit(1);
  }
}
