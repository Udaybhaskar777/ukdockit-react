import test from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import { extract, pagesFor } from "../src/pdfOps.js";
import { jpegBytes } from "../src/bytes.js";

test("byte counts include base64 padding correctly", () => {
  for (const n of [1, 2, 3, 51200, 51201])
    assert.equal(
      jpegBytes("data:image/jpeg;base64," + Buffer.alloc(n).toString("base64")),
      n,
    );
});
test("pages preserve order, skip duplicates and default to all", () => {
  assert.deepEqual(pagesFor("3,1-2,1", 3), [2, 0, 1]);
  assert.deepEqual(pagesFor("", 3), [0, 1, 2]);
});
test("reject bad ranges", () => {
  for (const s of ["0", "-1", "1.5", "2-1", "1-4", "1,"])
    assert.throws(() => pagesFor(s, 3));
});
test("watermarked selection reopens in requested order", async () => {
  const pdf = await PDFDocument.create();
  for (const w of [101, 202, 303]) pdf.addPage([w, 400]);
  const out = await PDFDocument.load(await extract(pdf, [2, 0], "DRAFT"));
  assert.deepEqual(
    out.getPages().map((p) => p.getWidth()),
    [303, 101],
  );
  assert.ok(out.getPage(0).node.Contents());
});
