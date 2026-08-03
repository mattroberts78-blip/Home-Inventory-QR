import assert from "node:assert/strict";
import test from "node:test";
import { tagIdForName, validateItemInput } from "../lib/items/validation.ts";

test("normalizes valid item fields and reusable tags", () => {
  assert.deepEqual(
    validateItemInput({
      name: "  Extension   cords ",
      description: "  Orange, 25 feet  ",
      quantity: "3",
      tags: " Tools, electrical, tools ",
    }),
    {
      success: true,
      data: {
        name: "Extension cords",
        description: "Orange, 25 feet",
        quantity: 3,
        tags: ["tools", "electrical"],
      },
    },
  );
});

test("rejects unsafe item values", () => {
  const base = { name: "Gloves", description: "", quantity: "1", tags: "" };
  assert.equal(validateItemInput({ ...base, name: "" }).success, false);
  assert.equal(validateItemInput({ ...base, quantity: "0" }).success, false);
  assert.equal(validateItemInput({ ...base, quantity: "1.5" }).success, false);
  assert.equal(validateItemInput({ ...base, tags: "x".repeat(31) }).success, false);
});

test("creates deterministic tag IDs", async () => {
  const first = await tagIdForName("camping");
  const second = await tagIdForName("camping");
  assert.equal(first, second);
  assert.match(first, /^tag_[a-f\d]{32}$/);
});
