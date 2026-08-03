import assert from "node:assert/strict";
import test from "node:test";
import {
  binNumberQuery,
  normalizeSearchQuery,
  toLikePattern,
} from "../lib/search/input.ts";

test("normalizes search text", () => {
  assert.equal(normalizeSearchQuery("  orange   cords  "), "orange cords");
  assert.equal(normalizeSearchQuery(["first", "second"]), "first");
  assert.equal(normalizeSearchQuery(undefined), "");
  assert.equal(normalizeSearchQuery("x".repeat(120)).length, 100);
});

test("escapes SQLite LIKE wildcard characters", () => {
  assert.equal(toLikePattern("100%_cotton\\box"), "%100\\%\\_cotton\\\\box%");
});

test("accepts friendly bin-number searches", () => {
  assert.equal(binNumberQuery("Bin 002"), "002");
  assert.equal(binNumberQuery("042"), "042");
});
