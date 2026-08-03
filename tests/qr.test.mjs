import assert from "node:assert/strict";
import test from "node:test";
import { buildBinUrl } from "../lib/qr/urls.ts";

test("builds a permanent bin URL from the current site origin", () => {
  assert.equal(
    buildBinUrl("https://inventory.example", "bin-123"),
    "https://inventory.example/bins/bin-123",
  );
});

test("encodes unexpected characters in a bin identifier", () => {
  assert.equal(
    buildBinUrl("https://inventory.example", "bin with spaces"),
    "https://inventory.example/bins/bin%20with%20spaces",
  );
});
