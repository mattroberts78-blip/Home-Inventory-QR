import assert from "node:assert/strict";
import test from "node:test";
import {
  chunkLabels,
  getLabelPreset,
  LABELS_PER_SHEET,
} from "../lib/print/labels.ts";

test("groups labels into ten-label sheets", () => {
  const labels = Array.from({ length: 23 }, (_, index) => index + 1);
  const sheets = chunkLabels(labels);
  assert.equal(LABELS_PER_SHEET, 10);
  assert.deepEqual(sheets.map((sheet) => sheet.length), [10, 10, 3]);
  assert.deepEqual(sheets.flat(), labels);
});

test("rejects invalid sheet sizes", () => {
  assert.throws(() => chunkLabels([1, 2], 0), /positive whole number/);
  assert.throws(() => chunkLabels([1, 2], 1.5), /positive whole number/);
});

test("selects only supported Avery presets", () => {
  assert.equal(getLabelPreset("5160").columns * getLabelPreset("5160").rows, 30);
  assert.equal(getLabelPreset("5163").columns * getLabelPreset("5163").rows, 10);
  assert.equal(getLabelPreset("5164").columns * getLabelPreset("5164").rows, 6);
  assert.equal(getLabelPreset("5168").columns * getLabelPreset("5168").rows, 4);
  assert.equal(getLabelPreset("unknown").id, "5163");
});
