import { test } from "node:test";
import assert from "node:assert/strict";
import { CrowsDoom, initialDoomState } from "../module/doom-state.mjs";

function makeGameMock(isGM = true, initial = { value: 0 }) {
  let stored = { ...initial };
  return {
    user: { isGM },
    settings: {
      get: (_scope, _key) => ({ ...stored }),
      set: async (_scope, _key, val) => { stored = { ...val }; },
    },
    _stored: () => stored,
  };
}

test("initialDoomState returns value 0", () => {
  assert.deepEqual(initialDoomState(), { value: 0 });
});

test("adjust adds doom (GM)", async () => {
  globalThis.game = makeGameMock(true, { value: 0 });
  try {
    await CrowsDoom.adjust(3);
    assert.equal(globalThis.game._stored().value, 3);
    await CrowsDoom.adjust(2);
    assert.equal(globalThis.game._stored().value, 5);
  } finally { delete globalThis.game; }
});

test("adjust clamps at 0 (no negative doom)", async () => {
  globalThis.game = makeGameMock(true, { value: 2 });
  try {
    await CrowsDoom.adjust(-10);
    assert.equal(globalThis.game._stored().value, 0);
  } finally { delete globalThis.game; }
});

test("reset sets value to 0", async () => {
  globalThis.game = makeGameMock(true, { value: 7 });
  try {
    await CrowsDoom.reset();
    assert.deepEqual(globalThis.game._stored(), { value: 0 });
  } finally { delete globalThis.game; }
});

test("non-GM cannot adjust doom", async () => {
  globalThis.game = makeGameMock(false, { value: 5 });
  try {
    await CrowsDoom.adjust(3);
    assert.equal(globalThis.game._stored().value, 5); // unchanged
  } finally { delete globalThis.game; }
});

test("non-GM cannot reset doom", async () => {
  globalThis.game = makeGameMock(false, { value: 5 });
  try {
    await CrowsDoom.reset();
    assert.equal(globalThis.game._stored().value, 5); // unchanged
  } finally { delete globalThis.game; }
});

test("getState returns current value", () => {
  globalThis.game = makeGameMock(true, { value: 4 });
  try {
    assert.deepEqual(CrowsDoom.getState(), { value: 4 });
  } finally { delete globalThis.game; }
});

test("spend reduces doom when sufficient", async () => {
  globalThis.game = makeGameMock(true, { value: 5 });
  let chatPosted = false;
  globalThis.ChatMessage = { create: async () => { chatPosted = true; } };
  try {
    await CrowsDoom.spend(2, "Test spend");
    assert.equal(globalThis.game._stored().value, 3);
    assert.ok(chatPosted);
  } finally { delete globalThis.game; delete globalThis.ChatMessage; }
});

test("spend does nothing when doom insufficient", async () => {
  globalThis.game = makeGameMock(true, { value: 1 });
  try {
    await CrowsDoom.spend(3, "Too expensive");
    assert.equal(globalThis.game._stored().value, 1);
  } finally { delete globalThis.game; }
});

test("non-GM cannot spend doom", async () => {
  globalThis.game = makeGameMock(false, { value: 5 });
  try {
    await CrowsDoom.spend(1, "Unauthorized");
    assert.equal(globalThis.game._stored().value, 5);
  } finally { delete globalThis.game; }
});
