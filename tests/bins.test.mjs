import assert from "node:assert/strict";
import test from "node:test";
import { formatBinNumber, validateBinDescription } from "../lib/bins/validation.ts";

test("formats household-friendly bin numbers", () => {
  assert.equal(formatBinNumber(1), "001");
  assert.equal(formatBinNumber(42), "042");
  assert.equal(formatBinNumber(1234), "1234");
});

test("normalizes and validates bin descriptions", () => {
  assert.deepEqual(validateBinDescription("  Camping gear  "), {
    success: true,
    data: { description: "Camping gear" },
  });
  assert.equal(validateBinDescription("").success, true);
  assert.equal(validateBinDescription("x".repeat(501)).success, false);
});
