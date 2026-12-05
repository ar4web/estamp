import { useState } from "react";
import { ChevronDown, ChevronUp, Group as GroupIcon, MousePointerClick, Ungroup, Wrench } from "lucide-react";
import useStampStore from "../../store/useStampStore";
import DraggablePanel from "../DraggablePanel";
import Tooltip from "../Tooltip";
import { Divider } from "../ui";
import { selectionKind } from "../../utils/canvas";
import { groupSelection, ungroupSelection } from "../../utils/actions";
import LayersPanel from "./LayersPanel";
import TextTool from "./TextTool";
import ArrangeRow from "./ArrangeRow";
import InspectorSliders from "./InspectorSliders";
import ShapeProperties from "./ShapeProperties";
import ImageProperties from "./ImageProperties";
import ShapesPanel from "./ShapesPanel";
import OrnamentsTool from "./OrnamentsTool";

/**
 * Inspector — layers, arrangement, selected-object properties, creation tools,
 * and adjustments in a labeled, predictable order.
 */
export default function RightPanel() {
  const rightOpen = useStampStore((s) => s.rightOpen);
  const toggleRight = useStampStore((s) => s.toggleRight);
  const selected = useStampStore((s) => s.selected);
  const selVersion = useStampStore((s) => s.selVersion);
  void selVersion;

  const [toolsOpen, setToolsOpen] = useState(true);
  const kind = selectionKind(selected);

  const properties = !selected ? (
    <Tooltip label="Nothing selected" hint="Click a layer on the canvas" side="top">
      <div className="grid place-items-center py-6">
        <MousePointerClick size={26} style={{ color: "var(--text-mute)" }} aria-hidden />
      </div>
    </Tooltip>
  ) : kind === "multi" ? (
    <div className="grid grid-cols-2 gap-1.5" aria-label={`${selected.size()} layers selected`}>
      <Tooltip label="Group" shortcut="Ctrl+G" side="top">
        <button type="button" className="btn" aria-label="Group selection" onClick={groupSelection}>
          <GroupIcon size={16} />
        </button>
      </Tooltip>
      <Tooltip label="Ungroup" side="top">
        <button type="button" className="btn" aria-label="Ungroup selection" onClick={ungroupSelection}>
          <Ungroup size={16} />
        </button>
      </Tooltip>
    </div>
  ) : (
    <div className="flex flex-col gap-2">
      {kind === "shape" && <ShapeProperties obj={selected} />}
      {(kind === "image" || kind === "textured") && <ImageProperties obj={selected} />}
      {kind === "group" && (
        <Tooltip label="Ungroup layers" side="top">
          <button type="button" className="btn w-full" aria-label="Ungroup layers" onClick={ungroupSelection}>
            <Ungroup size={15} />
          </button>
        </Tooltip>
      )}
    </div>
  );

  return (
    <DraggablePanel
      title="Properties"
      width="var(--insp-w)"
      side="right"
      open={rightOpen}
      onClose={toggleRight}
      pad={false}
      className="inspector-panel"
    >
      <div className="scroll-thin flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2.5">
        {/* Creation tools come first so the main actions are immediately visible. */}
        <section aria-label="Create stamp elements">
          <button
            type="button"
            className="tools-toggle"
            aria-expanded={toolsOpen}
            aria-controls="tools-section"
            aria-label={toolsOpen ? "Collapse create tools" : "Expand create tools"}
            title="Create tools"
            onClick={() => setToolsOpen((v) => !v)}
          >
            <span className="tools-toggle-icon">
              <Wrench size={13} strokeWidth={1.75} aria-hidden />
              <span>Create</span>
            </span>
            {toolsOpen ? (
              <ChevronUp size={14} strokeWidth={1.75} aria-hidden />
            ) : (
              <ChevronDown size={14} strokeWidth={1.75} aria-hidden />
            )}
          </button>
          {toolsOpen && (
            <div id="tools-section" className="flex flex-col gap-2 pt-1.5">
              <div>
                <h4 className="preset-heading mb-1.5">Text</h4>
                <TextTool />
              </div>
              <Divider />
              <div>
                <h4 className="preset-heading mb-1.5">Shapes</h4>
                <ShapesPanel />
              </div>
              <Divider />
              <div>
                <h4 className="preset-heading mb-1.5">Ornaments</h4>
                <OrnamentsTool />
              </div>
            </div>
          )}
        </section>
        <Divider />

        {/* Layers — always on top */}
        <section aria-label="Layers">
          <h3 className="section-heading">Layers</h3>
          <LayersPanel />
        </section>
        <Divider />

        {/* Align / arrange tools — right below Layers */}
        <section aria-label="Arrange layers">
          <h3 className="section-heading">Arrange</h3>
          <ArrangeRow />
        </section>
        <Divider />

        {/* Selected-layer property buttons (non-slider); empty state when
            nothing is selected */}
        <section aria-label="Selection properties">
          <h3 className="section-heading">{selected ? "Properties" : "Selection"}</h3>
          {properties}
        </section>
        <Divider />

        {/* Shared adjustment controls for the current selection. */}
        <Divider />
        <section aria-label="Adjustments">
          <h3 className="section-heading">Adjustments</h3>
          <InspectorSliders obj={selected} kind={kind} />
        </section>
      </div>
    </DraggablePanel>
  );
}
