import { CircleOff, Maximize2, Minus, Plus, Ruler, Grid3x3, Droplet } from "lucide-react";
import useStampStore from "../../store/useStampStore";
import Tooltip from "../Tooltip";

export default function ZoomControls() {
  const zoom = useStampStore((s) => s.zoom);
  const setZoom = useStampStore((s) => s.setZoom);
  const zoomBy = useStampStore((s) => s.zoomBy);
  const showRulers = useStampStore((s) => s.showRulers);
  const toggleRulers = useStampStore((s) => s.toggleRulers);
  const showGrid = useStampStore((s) => s.showGrid);
  const toggleGrid = useStampStore((s) => s.toggleGrid);
  const canvasColor = useStampStore((s) => s.canvasColor);
  const setCanvasColor = useStampStore((s) => s.setCanvasColor);

  return (
    <div
      className="zoom-controls flex h-10 shrink-0 items-center justify-center gap-1 border-t px-2"
      style={{
        background: "var(--bg-panel)",
        borderColor: "var(--border)",
      }}
    >
      <Tooltip label="Rulers" side="top">
        <button
          type="button"
          className="btn btn-icon h-7 w-7 p-0"
          aria-pressed={showRulers}
          aria-label="Toggle rulers"
          onClick={toggleRulers}
          style={showRulers ? { color: "var(--accent)" } : undefined}
        >
          <Ruler size={14} />
        </button>
      </Tooltip>
      <Tooltip label="Grid" side="top">
        <button
          type="button"
          className="btn btn-icon h-7 w-7 p-0"
          aria-pressed={showGrid}
          aria-label="Toggle grid"
          onClick={toggleGrid}
          style={showGrid ? { color: "var(--accent)" } : undefined}
        >
          <Grid3x3 size={14} />
        </button>
      </Tooltip>
      <span className="mx-0.5 h-4 w-px" style={{ background: "var(--border)" }} />
      <Tooltip label="Zoom out" side="top">
        <button
          type="button"
          className="btn btn-icon h-7 w-7 p-0"
          aria-label="Zoom out"
          onClick={() => zoomBy(-0.25)}
        >
          <Minus size={14} />
        </button>
      </Tooltip>
      <output className="zoom-percent" aria-live="polite">{Math.round(zoom * 100)}%</output>
      <Tooltip label="Zoom in" side="top">
        <button
          type="button"
          className="btn btn-icon h-7 w-7 p-0"
          aria-label="Zoom in"
          onClick={() => zoomBy(0.25)}
        >
          <Plus size={14} />
        </button>
      </Tooltip>
      <Tooltip label="100%" side="top">
        <button
          type="button"
          className="btn btn-icon h-7 w-7 p-0"
          aria-label="Reset zoom to 100%"
          onClick={() => setZoom(1)}
        >
          <Maximize2 size={14} />
        </button>
      </Tooltip>
      <span className="mx-0.5 h-4 w-px" style={{ background: "var(--border)" }} />
      <Tooltip label="Stamp surface color" hint="Pick the stamp background" side="top">
        <label className="zoom-color-picker" aria-label="Choose stamp surface color">
          <Droplet size={15} aria-hidden />
          <input
            type="color"
            aria-label="Stamp surface color"
            value={canvasColor || "#ffffff"}
            onChange={(e) => setCanvasColor(e.target.value)}
          />
        </label>
      </Tooltip>
      <Tooltip label="Transparent background" side="top">
        <button
          type="button"
          className="btn btn-icon h-7 w-7 p-0"
          aria-label="Make stamp background transparent"
          aria-pressed={!canvasColor}
          onClick={() => setCanvasColor("")}
          style={!canvasColor ? { color: "var(--accent)" } : undefined}
        ><CircleOff size={14} aria-hidden /></button>
      </Tooltip>
    </div>
  );
}
