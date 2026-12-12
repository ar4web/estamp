import { Group as GroupIcon, MousePointerClick, Ungroup } from "lucide-react";
import useStampStore from "../../store/useStampStore";
import Tooltip from "../Tooltip";
import { Divider } from "../ui";
import { selectionKind } from "../../utils/canvas";
import { groupSelection, ungroupSelection } from "../../utils/actions";
import ArrangeRow from "./ArrangeRow";
import LayersPanel from "./LayersPanel";
import TextTool from "./TextTool";
import ShapeProperties from "./ShapeProperties";
import ImageProperties from "./ImageProperties";
import ShapesPanel from "./ShapesPanel";
import OrnamentsTool from "./OrnamentsTool";

export default function EditorControls() {
  const selected = useStampStore((s) => s.selected);
  const selVersion = useStampStore((s) => s.selVersion);
  void selVersion;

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

  const editingText = kind === "text" || kind === "arc";

  return (
    <div className="flex flex-col gap-2">
      <section aria-label="Layers">
        <h3 className="section-heading">Layers</h3>
        <LayersPanel />
      </section>
      <Divider />
      <section aria-label="Properties">
        <h3 className="section-heading">Properties</h3>
        {editingText ? <TextTool /> : properties}
      </section>
      <Divider />
      <section aria-label="Arrange">
        <h3 className="section-heading">Arrange</h3>
        <ArrangeRow />
      </section>
      <Divider />
      {!editingText && (
        <>
          <section aria-label="Text">
            <h3 className="section-heading">Text</h3>
            <TextTool />
          </section>
          <Divider />
        </>
      )}
      <section aria-label="Shapes">
        <h3 className="section-heading">Shapes</h3>
        <ShapesPanel />
      </section>
      <Divider />
      <section aria-label="Ornaments">
        <h3 className="section-heading">Ornaments</h3>
        <OrnamentsTool />
      </section>
    </div>
  );
}
