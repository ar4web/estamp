import { useRef, useState } from "react";
import { Download } from "lucide-react";
import useStampStore from "../store/useStampStore";
import { downloadStampImage } from "../utils/canvas";

export default function DownloadDialog() {
  const dialog = useRef(null);
  const [format, setFormat] = useState("png");
  const [error, setError] = useState("");

  const download = (event) => {
    event.preventDefault();
    const { canvas, designName } = useStampStore.getState();
    if (!canvas?.getObjects().some((object) => object.visible !== false)) {
      setError("Add or show a layer before downloading.");
      return;
    }
    try {
      downloadStampImage(canvas, designName, format);
      dialog.current.close();
    } catch {
      setError("The stamp could not be downloaded. Try again.");
    }
  };

  return (
    <>
      <button
        type="button"
        className="btn btn-accent shrink-0 gap-1.5 px-2"
        onClick={() => {
          setError("");
          dialog.current.showModal();
        }}
      >
        <Download size={14} aria-hidden />
        Download
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="download-title"
        className="fixed inset-0 m-auto w-[min(24rem,calc(100%-2rem))] rounded border p-4 backdrop:bg-black/60"
        style={{ background: "var(--bg-panel)", color: "var(--text)", borderColor: "var(--border)" }}
      >
        <form className="flex flex-col gap-3" onSubmit={download}>
          <h2 id="download-title" className="text-sm font-semibold">Download stamp</h2>
          <label className="flex flex-col gap-1.5">
            File format
            <select className="field" value={format} onChange={(event) => setFormat(event.target.value)}>
              <option value="png">PNG (transparent)</option>
              <option value="jpeg">JPG (white background)</option>
              <option value="svg">SVG</option>
            </select>
          </label>
          {error && <p role="alert" className="text-sm">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn" onClick={() => dialog.current.close()}>Cancel</button>
            <button type="submit" className="btn btn-accent">Download file</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
