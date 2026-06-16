# tmux-assist

A tiny interactive CLI for reattaching to the right tmux session — without
having to remember its name. Run it, see your running sessions (with how long
each has been up and how many windows it has), pick one with the arrow keys,
and you're attached. Press <kbd>Ctrl+C</kbd> any time to bail out.

```
$ tma
? Which session do you want to attach to? (Use arrow keys)
❯ work     (up 3h 12m, 4 windows) [attached]
  scratch  (up 18m, 1 window)
  notes    (up 2d 4h, 2 windows)
  + Create a new session
```

## Features

- **Lists every running session** with uptime and window count.
- **Arrow-key picker** — no copy-pasting session names.
- **Works inside or outside tmux.** Outside, it attaches; inside an existing
  session, it uses `switch-client` so you don't end up with nested tmux.
- **No sessions running?** It offers to create and attach to a new one.
- **`Ctrl+C` exits cleanly** — no stack traces.

## Requirements

- [tmux](https://github.com/tmux/tmux) (any recent version; developed against 3.4)
- [Node.js](https://nodejs.org/) 18 or newer

## Install on Linux

Clone the repo, install its one dependency, then link it onto your `PATH`:

```bash
git clone https://github.com/sybohy/tmux-assist.git
cd tmux-assist
npm install
npm install -g .      # installs the `tmux-assist` and `tma` commands globally
```

`npm install -g .` installs the package from the current directory globally, so
the `tmux-assist` and `tma` commands become available in any terminal.

> **If you used `nvm`:** global installs land inside your active Node version's
> directory (e.g. `~/.nvm/versions/node/<version>/bin`), which `nvm` already
> puts on your `PATH` — no `sudo` needed. Verify with `which tma`.

### Alternative: link for development

If you plan to hack on the tool, use `npm link` instead of `npm install -g .`.
It symlinks the global command to your working copy, so edits take effect
immediately:

```bash
npm link
```

To remove it later: `npm uninstall -g tmux-assist`.

## Usage

Just run either command:

```bash
tmux-assist
# or the short alias
tma
```

- Use <kbd>↑</kbd>/<kbd>↓</kbd> and <kbd>Enter</kbd> to choose a session.
- Choose **Create a new session** to spin up a fresh one.
- Press <kbd>Ctrl+C</kbd> to exit without doing anything.

## How it works

The interesting bit is how a Node process attaches *your* terminal to tmux.
`tmux-assist` spawns `tmux attach-session` (or `switch-client`) with
`stdio: 'inherit'`, which hands the terminal straight to tmux — Node steps out
of the way and exits with tmux's status code.

The code is split into small, single-purpose modules:

| File | Responsibility |
| --- | --- |
| `bin/tmux-assist.js` | Executable entry point (shebang). |
| `src/cli.js` | Orchestration and prompts. |
| `src/tmux.js` | All calls to the `tmux` CLI + output parsing. |
| `src/format.js` | Pure helpers for human-readable uptime labels. |

## Development

```bash
npm test     # runs the unit tests (node:test, no extra deps)
```

Tests cover the pure formatting helpers and the `list-sessions` parser. The
interactive picker and the tmux spawn paths are verified manually.

## License

[MIT](./LICENSE)
