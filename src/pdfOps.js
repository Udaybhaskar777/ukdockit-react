import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";

export function pagesFor(value, count) {
  if (!value.trim()) return Array.from({ length: count }, (_, i) => i);
  const pages = new Set();
  for (const item of value.split(",")) {
    const match = item.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw Error("Use page numbers or ranges, like 1, 3-5.");
    const a = Number(match[1]),
      b = Number(match[2] ?? a);
    if (a < 1 || b > count || b < a)
      throw Error("Choose an ascending range within pages 1–" + count + ".");
    for (let n = a; n <= b; n++) pages.add(n - 1);
  }
  return [...pages];
}

export async function extract(source, indexes, mark = "") {
  const out = await PDFDocument.create();
  const font = mark ? await out.embedFont(StandardFonts.HelveticaBold) : null;
  for (const page of await out.copyPages(source, indexes)) {
    out.addPage(page);
    if (!font) continue;
    const { x, y, width, height } = page.getCropBox();
    const size = Math.min(
      64,
      (Math.min(width, height) * 0.82) / font.widthOfTextAtSize(mark, 1),
      height / 7,
    );
    const half = font.widthOfTextAtSize(mark, size) / 2;
    page.drawText(mark, {
      font,
      size,
      x: x + width / 2 - half * 0.866,
      y: y + height / 2 - half / 2,
      color: rgb(0.2, 0.3, 0.45),
      opacity: 0.32,
      rotate: degrees(30),
    });
  }
  return out.save();
}
