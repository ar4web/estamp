import {
  ArrowDownToLine,
  ArrowUpToLine,
  ChevronDown,
  ChevronUp,
  Copy,
  Group,
  Lock,
  Spline,
  Trash2,
  Ungroup,
  Unlock,
} from "lucide-react";
import useStampStore from "../store/useStampStore";
import { selectionKind, toggleTextCurve } from "../utils/canvas";
import {
  bringForward,
  bringToFront,
  deleteSelection,
  duplicateSelection,
  groupSelection,
  sendBackwards,
  sendToBack,
  ungroupSelection,
} from "../utils/actions";
import Tooltip from "./Tooltip";

function ActionButton({ title, label = title, shortcut, disabled = false, onClick, children }) {
  return (
    <Tooltip label={title} shortcut={shortcut} side="top" delay={120}>
      <button
        type="button"
        aria-label={title}
        onClick={onClick}
        disabled={disabled}
        className="canvas-action flex min-h-11 min-w-14 flex-col items-center justify-center gap-1 px-1.5 text-[10px] font-medium leading-none"
      >
        {children}
        <span>{label}</span>
      </button>
    </Tooltip>
  );
}

export default function ContextToolbar() {
  const canvas = useStampStore((s) => s.canvas);
  const selected = useStampStore((s) => s.selected);
  const commit = useStampStore((s) => s.commit);
  const touchLayers = useStampStore((s) => s.touchLayers);
  const kind = selectionKind(selected);
  const isText = kind === "text" || kind === "arc";

  const curve = () => {
    toggleTextCurve(canvas, selected);
    commit();
    useStampStore.getState().syncSelection();
  };

  const locked = !!selected?.lockedLayer;
  const toggleLock = () => {
    selected.lockedLayer = !locked;
    selected.selectable = locked;
    selected.evented = locked;
    if (!locked) canvas.discardActiveObject();
    canvas.requestRenderAll();
    commit();
    touchLayers();
    useStampStore.getState().syncSelection();
  };

  return (
    <div
      role="toolbar"
      aria-label="Canvas actions"
      className="canvas-actions flex shrink-0 flex-wrap items-center justify-center gap-x-1 border-b px-1 py-1"
    >
      <ActionButton title="Duplicate" disabled={!selected} shortcut="Ctrl+D" onClick={duplicateSelection}>
        <Copy size={16} />
      </ActionButton>
      <ActionButton title="Bring to Front" label="To front" disabled={!selected} onClick={bringToFront}>
        <ArrowUpToLine size={16} />
      </ActionButton>
      <ActionButton title="Bring Forward" label="Forward" disabled={!selected} shortcut="Ctrl+]" onClick={bringForward}>
        <ChevronUp size={16} />
      </ActionButton>
      <ActionButton title="Send Backward" label="Backward" disabled={!selected} shortcut="Ctrl+[" onClick={sendBackwards}>
        <ChevronDown size={16} />
      </ActionButton>
      <ActionButton title="Send to Back" label="To back" disabled={!selected} onClick={sendToBack}>
        <ArrowDownToLine size={16} />
      </ActionButton>
      {kind === "multi" && (
        <ActionButton title="Group" shortcut="Ctrl+G" onClick={groupSelection}>
          <Group size={16} />
        </ActionButton>
      )}
      {kind === "group" && (
        <ActionButton title="Ungroup" shortcut="Ctrl+Shift+G" onClick={ungroupSelection}>
          <Ungroup size={16} />
        </ActionButton>
      )}
      {isText && (
        <ActionButton title={kind === "arc" ? "Make Straight" : "Make Curved"} label={kind === "arc" ? "Straighten" : "Curve"} onClick={curve}>
          <Spline size={16} />
        </ActionButton>
      )}
      {kind !== "multi" && (
        <ActionButton title={locked ? "Unlock Layer" : "Lock Layer"} label={locked ? "Unlock" : "Lock"} disabled={!selected} onClick={toggleLock}>
          {locked ? <Unlock size={16} /> : <Lock size={16} />}
        </ActionButton>
      )}
      <ActionButton title="Delete Layer" label="Delete" disabled={!selected} shortcut="Del" onClick={deleteSelection}>
        <Trash2 size={16} />
      </ActionButton>
    </div>
  );
}
