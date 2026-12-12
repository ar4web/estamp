import { useState } from "react";
import useStampStore from "../../store/useStampStore";
import DraggablePanel from "../DraggablePanel";
import EditorControls from "../EditorControls";
import TemplateGallery from "./TemplateGallery";

export default function LeftSidebar() {
  const leftOpen = useStampStore((s) => s.leftOpen);
  const toggleLeft = useStampStore((s) => s.toggleLeft);
  const [showTemplates, setShowTemplates] = useState(false);

  return (
    <DraggablePanel
      title="Editor"
      width="var(--drawer-w)"
      side="left"
      open={leftOpen}
      onClose={toggleLeft}
      pad={false}
      className="inspector-panel"
    >
      <div className="grid shrink-0 grid-cols-2 gap-1.5 px-2.5 pt-2.5" aria-label="Sidebar views" role="group">
        <button type="button" className={`btn ${showTemplates ? "" : "btn-on"}`} aria-pressed={!showTemplates} onClick={() => setShowTemplates(false)}>
          Controls
        </button>
        <button type="button" className={`btn ${showTemplates ? "btn-on" : ""}`} aria-pressed={showTemplates} onClick={() => setShowTemplates(true)}>
          Templates
        </button>
      </div>
      <div key={showTemplates ? "templates" : "controls"} className="scroll-thin min-h-0 flex-1 overflow-y-auto p-2.5">
        {showTemplates ? <TemplateGallery /> : <EditorControls />}
      </div>
    </DraggablePanel>
  );
}
