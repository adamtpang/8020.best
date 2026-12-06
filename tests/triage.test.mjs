import assert from "node:assert/strict";
import test from "node:test";
import { MONTHLY_TABS, buildQuestions, buildState, currentAllowance, issueToken, pick, readToken, triageTitles, TIERS } from "../src/lib/triage.ts";

const SECRET = "test-secret";
const NOV = new Date("2026-11-15T12:00:00Z");
const DEC = new Date("2026-12-01T00:00:01Z");

test("an allowance token round-trips and a forged one is rejected", () => {
  const token = issueToken({ id: "install-12345", month: "2026-11", used: 42 }, SECRET);
  assert.deepEqual(readToken(token, SECRET), { id: "install-12345", month: "2026-11", used: 42 });
  const [payload, mac] = token.split(".");
  const forged = Buffer.from(JSON.stringify({ id: "install-12345", month: "2026-11", used: 0 })).toString("base64url");
  assert.equal(readToken(`${forged}.${mac}`, SECRET), null);
  assert.equal(readToken(`${payload}.${mac}`, "other-secret"), null);
  assert.equal(readToken("garbage", SECRET), null);
  assert.equal(readToken(undefined, SECRET), null);
});

test("the count carries within a month, resets next month, and is tied to one install", () => {
  const token = issueToken({ id: "install-12345", month: "2026-11", used: 480 }, SECRET);
  assert.equal(currentAllowance(token, "install-12345", SECRET, NOV).used, 480);
  assert.equal(currentAllowance(token, "install-12345", SECRET, DEC).used, 0);
  assert.equal(currentAllowance(token, "someone-else-1", SECRET, NOV).used, 0);
  assert.ok(MONTHLY_TABS > 0);
});

test("the user's own collections become categories, without duplicates or the inbox", () => {
  const { categories } = buildQuestions(["Guam work", "learning", "Unsorted", "Other", "  "]);
  assert.ok(Object.hasOwn(categories, "Guam work"));
  assert.equal(Object.keys(categories).filter((k) => k.toLowerCase() === "learning").length, 1);
  assert.ok(!Object.hasOwn(categories, "Unsorted"));
  assert.equal(Object.keys(categories).at(-1), "Other");
});

test("goals are quoted as data and their absence is stated", () => {
  const withGoals = buildQuestions([], "find a job").questions;
  assert.match(withGoals.tier.instructions, /find a job/);
  assert.doesNotMatch(withGoals.category.instructions, /find a job/);
  assert.match(buildQuestions([], "  ").questions.tier.instructions, /gave no goals/);
  assert.doesNotMatch(buildState("Apply here", "2026-11-15"), /find a job/);
});

test("only labels that were offered are accepted", () => {
  assert.equal(pick({ choice: "S" }, TIERS), "S");
  assert.equal(pick({ choice: "Z" }, TIERS), null);
  assert.equal(pick({ choice: "toString" }, TIERS), null);
  assert.equal(pick(undefined, TIERS), null);
});

test("each tab gets its own grade, and a failed call leaves that tab ungraded", async () => {
  const calls = [];
  const fake = async (_url, init) => {
    const body = JSON.parse(init.body);
    calls.push(body);
    if (body.state.includes("broken")) return { ok: false, status: 500 };
    return { ok: true, json: async () => ({ answers: { tier: { choice: "A" }, category: { choice: "Jobs" } } }) };
  };
  const out = await triageTitles(["Job post", "broken tab", "Another"], "get a job", [], "key", fake, NOV);
  assert.deepEqual(out, [
    { text: "Job post", tier: "A", bucket: "Jobs" },
    { text: "broken tab", tier: null, bucket: "Other" },
    { text: "Another", tier: "A", bucket: "Jobs" },
  ]);
  assert.equal(calls.length, 3);
  assert.equal(calls[0].model, "~typesafe/jev-latest");
});
