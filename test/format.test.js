import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDuration, sessionLabel } from "../src/format.js";

test("formatDuration shows seconds under a minute", () => {
  assert.equal(formatDuration(0), "0s");
  assert.equal(formatDuration(45), "45s");
});

test("formatDuration shows minutes under an hour", () => {
  assert.equal(formatDuration(60), "1m");
  assert.equal(formatDuration(200), "3m");
});

test("formatDuration shows hours and minutes", () => {
  assert.equal(formatDuration(5000), "1h 23m");
});

test("formatDuration shows days and hours", () => {
  assert.equal(formatDuration(90000), "1d 1h");
});

test("formatDuration clamps negative input to zero", () => {
  assert.equal(formatDuration(-10), "0s");
});

test("sessionLabel composes name, uptime, window count", () => {
  const now = 1000;
  const session = { name: "work", windows: 4, attached: false, createdEpoch: 0 };
  assert.equal(sessionLabel(session, now), "work  (up 16m, 4 windows)");
});

test("sessionLabel singularizes a single window and marks attached", () => {
  const now = 100;
  const session = { name: "scratch", windows: 1, attached: true, createdEpoch: 100 };
  assert.equal(sessionLabel(session, now), "scratch  (up 0s, 1 window) [attached]");
});
