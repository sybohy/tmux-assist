import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSessions } from "../src/tmux.js";

test("parseSessions parses tab-separated tmux output", () => {
  const raw = "work\t4\t1\t1700000000\nscratch\t1\t0\t1700001000\n";
  assert.deepEqual(parseSessions(raw), [
    { name: "work", windows: 4, attached: true, createdEpoch: 1700000000 },
    { name: "scratch", windows: 1, attached: false, createdEpoch: 1700001000 },
  ]);
});

test("parseSessions handles session names containing spaces", () => {
  const raw = "my project\t2\t0\t1700000000\n";
  assert.deepEqual(parseSessions(raw), [
    { name: "my project", windows: 2, attached: false, createdEpoch: 1700000000 },
  ]);
});

test("parseSessions returns an empty array for empty output", () => {
  assert.deepEqual(parseSessions(""), []);
  assert.deepEqual(parseSessions("\n\n"), []);
});
