import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { extract, pagesFor } from "../pdfOps";
import { Download, FilePlus2 } from "lucide-react";

export default function Extract() {
  const [source, setSource] = useState(null);
  const [range, setRange] = useState("");
  const [mark, setMark] = useState("");
  const [split, setSplit] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  async function load(file) {
    if (!file) return;
    setSource(null);
    setRange("");
    setError("");
    setBusy("Reading PDF…");
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer());
      if (!doc.getPageCount()) throw Error();
      setSource({ doc, name: file.name });
    } catch {
      setError("Choose a readable, unlocked PDF.");
    } finally {
      setBusy("");
    }
  }
  async function save() {
    setError("");
    try {
      const indexes = pagesFor(range, source.doc.getPageCount());
      const label = mark.trim();
      if (/[^ -~]/.test(label))
        throw Error(
          "Use English letters, numbers and basic punctuation for the watermark.",
        );
      setBusy("Building PDF…");
      let blob;
      if (split) {
        const { default: Zip } = await import("jszip");
        const zip = new Zip();
        for (const index of indexes) {
          setBusy("Exporting page " + (index + 1) + "…");
          zip.file(
            "page-" + String(index + 1).padStart(4, "0") + ".pdf",
            await extract(source.doc, [index], label),
          );
        }
        blob = await zip.generateAsync({ type: "blob" });
      } else {
        blob = new Blob([await extract(source.doc, indexes, label)], {
          type: "application/pdf",
        });
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download =
        source.name.replace(/\.pdf$/i, "") +
        "-pages." +
        (split ? "zip" : "pdf");
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch (e) {
      setError(e.message || "Export failed. Try fewer pages.");
    } finally {
      setBusy("");
    }
  }
  return (
    <section className="extract">
      <h1>Split & watermark</h1>
      <p>Save selected pages together or as individual PDFs.</p>
      <fieldset className="glass-card" disabled={!!busy}>
        <label className="choose">
          <FilePlus2 />{" "}
          {source
            ? source.name + " · " + source.doc.getPageCount() + " pages"
            : "Choose a PDF"}
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => {
              load(e.target.files[0]);
              e.target.value = "";
            }}
          />
        </label>
        {source && (
          <>
            <label>
              Pages in export order
              <input
                value={range}
                placeholder="All pages, or e.g. 1, 3-5"
                onChange={(e) => setRange(e.target.value)}
              />
            </label>
            <label>
              Watermark (optional)
              <input
                value={mark}
                placeholder="e.g. DRAFT"
                maxLength={60}
                onChange={(e) => setMark(e.target.value)}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={split}
                onChange={(e) => setSplit(e.target.checked)}
              />{" "}
              Separate PDF for each page (ZIP)
            </label>
            <button className="primary" onClick={save}>
              <Download size={18} />
              Download {split ? "ZIP" : "PDF"}
            </button>
          </>
        )}
        {busy && <p role="status">{busy}</p>}
        {error && <p role="alert">{error}</p>}
      </fieldset>
    </section>
  );
}
