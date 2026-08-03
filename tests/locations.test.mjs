import assert from "node:assert/strict";
import test from "node:test";
import { validateLocationInput } from "../lib/locations/validation.ts";

test("normalizes valid location input", () => {
  assert.deepEqual(validateLocationInput("  Hall   Closet ", "  Upstairs  "), {
    success: true,
    data: { name: "Hall Closet", description: "Upstairs" },
  });
});

test("rejects missing and oversized location values", () => {
  assert.equal(validateLocationInput("   ", "").success, false);
  assert.equal(validateLocationInput("x".repeat(81), "").success, false);
  assert.equal(validateLocationInput("Garage", "x".repeat(501)).success, false);
});
