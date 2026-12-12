import { Search } from "lucide-react";
import useStampStore from "../store/useStampStore";
import { selectionKind } from "../utils/canvas";
import DraggablePanel from "./DraggablePanel";
import InspectorSliders from "./InspectorSliders";
import { Slider } from "./ui";

export default function AdjustmentsSidebar({ mobile, open, onClose }) {
  const selected = useStampStore((s) => s.selected);
  useStampStore((s) => s.selVersion);
  const kind = selectionKind(selected);
  const zoom = useStampStore((s) => s.zoom);
  const setZoom = useStampStore((s) => s.setZoom);
  const sliders = (
    <>
      <fieldset className="mb-3">
        <legend className="section-heading">Canvas</legend>
        <Slider label="Canvas zoom" icon={Search} value={Math.round(zoom * 100)} min={50}
          max={400} step={5} onChange={(value) => setZoom(value / 100)} suffix="%" resetValue={100} />
      </fieldset>
      <InspectorSliders key={`${selected?.id ?? ""}:${kind ?? ""}`} obj={selected} kind={kind} />
    </>
  );

  if (mobile) {
    return (
      <DraggablePanel title="Adjustments" side="right" open={open} onClose={onClose}>
        {sliders}
      </DraggablePanel>
    );
  }

  return (
    <aside
      aria-label="Adjustments"
      className="inspector-panel flex h-full w-[min(24vw,280px)] shrink-0 flex-col border"
      style={{ background: "var(--bg-panel)", borderColor: "var(--border)" }}
    >
      <div className="panel-header flex h-10 shrink-0 items-center border-b px-3"
        style={{ background: "var(--bg-raised)", borderColor: "var(--border)" }}>
        <h2 className="panel-heading">Adjustments</h2>
      </div>
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto p-2.5">{sliders}</div>
    </aside>
  );
}
