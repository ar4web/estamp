import { useLayoutEffect, useRef, useState } from "react";
import { util } from "fabric";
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

function ActionButton({ title, shortcut, onClick, children }) {
  return (
    <Tooltip label={title} shortcut={shortcut} side="top" delay={120}>
      <button
        type="button"
        aria-label={title}
        onClick={onClick}
        className="canvas-action grid h-8 w-7 place-items-center"
      >
        {children}
      </button>
    </Tooltip>
  );
}

/**
 * Floating quick-actions toolbar that tracks the selected object on screen.
 * Appears right above the active node and stays aligned while dragging / zooming.
 */
export default function ContextToolbar({ scrollRef }) {
  const canvas = useStampStore((s) => s.canvas);
  const selected = useStampStore((s) => s.selected);
  const selVersion = useStampStore((s) => s.selVersion);
  const zoom = useStampStore((s) => s.zoom);
  const commit = useStampStore((s) => s.commit);
  const touchLayers = useStampStore((s) => s.touchLayers);
  const showRulers = useStampStore((s) => s.showRulers);
  const [pos, setPos] = useState(null);
  const toolbarRef = useRef(null);
  const kind = selectionKind(selected);

  useLayoutEffect(() => {
    if (!canvas || !selected) {
      setPos(null);
      return;
    }
    const measure = () => {
      const active = canvas.getActiveObject();
      if (!active) return setPos(null);
      const el = canvas.getElement();
      const host = scrollRef?.current;
      if (!el || !host) return;
      const cRect = el.getBoundingClientRect();
      const hRect = host.getBoundingClientRect();
      const toolbar = toolbarRef.current;
      if (!toolbar) return;
      const gap = 8;
      const ruler = showRulers ? 18 : 0;
      const vpt = canvas.viewportTransform || [zoom, 0, 0, zoom, 0, 0];

      // Position above the selected object, not above the canvas centre.
      let minX = 0;
      let maxX = cRect.width;
      let minY = 0;
      try {
        active.setCoords?.();
        const points = active.getCoords().map((p) => util.transformPoint(p, vpt));
        const xs = points.map((p) => p.x);
        const ys = points.map((p) => p.y);
        minX = Math.min(...xs);
        maxX = Math.max(...xs);
        minY = Math.min(...ys);
      } catch {
        /* fall back to the canvas centre if coords are unavailable */
        minX = 0;
        maxX = cRect.width;
        minY = 0;
      }
      const centerX = (minX + maxX) / 2;
      const rawLeft = cRect.left - hRect.left + centerX;
      const halfBar = toolbar.offsetWidth / 2;
      const maxLeft = Math.max(halfBar, hRect.width - halfBar);
      setPos({
        left: Math.min(maxLeft, Math.max(halfBar, rawLeft)),
        top: Math.max(
          ruler + 4,
          cRect.top - hRect.top + minY - toolbar.offsetHeight - gap
        ),
      });
    };
    measure();
    const host = scrollRef?.current;
    const observer = new ResizeObserver(measure);
    if (host) observer.observe(host);
    if (toolbarRef.current) observer.observe(toolbarRef.current);
    const canvasEvents = ["object:moving", "object:scaling", "object:rotating", "object:modified"];
    canvasEvents.forEach((ev) => canvas.on(ev, measure));
    host?.addEventListener("scroll", measure);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      canvasEvents.forEach((ev) => canvas.off(ev, measure));
      host?.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [canvas, selected, selVersion, zoom, scrollRef, showRulers]);

  if (!selected) return null;
  const isText = kind === "text" || kind === "arc";

  const curve = () => {
    toggleTextCurve(canvas, selected);
    commit();
    useStampStore.getState().syncSelection();
  };

  const locked = !!selected.lockedLayer;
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
      ref={toolbarRef}
      role="toolbar"
      aria-label="Canvas actions"
      className="pointer-events-auto absolute z-[46] flex w-max max-w-full -translate-x-1/2 flex-wrap items-center justify-center"
      style={{ left: pos?.left, top: pos?.top, visibility: pos ? "visible" : "hidden" }}
    >
      <ActionButton title="Duplicate" shortcut="Ctrl+D" onClick={duplicateSelection}>
        <Copy size={16} />
      </ActionButton>
      <ActionButton title="Bring to Front" onClick={bringToFront}>
        <ArrowUpToLine size={16} />
      </ActionButton>
      <ActionButton title="Bring Forward" shortcut="Ctrl+]" onClick={bringForward}>
        <ChevronUp size={16} />
      </ActionButton>
      <ActionButton title="Send Backward" shortcut="Ctrl+[" onClick={sendBackwards}>
        <ChevronDown size={16} />
      </ActionButton>
      <ActionButton title="Send to Back" onClick={sendToBack}>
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
        <ActionButton title={kind === "arc" ? "Make Straight" : "Make Curved"} onClick={curve}>
          <Spline size={16} />
        </ActionButton>
      )}
      {kind !== "multi" && (
        <ActionButton title={locked ? "Unlock Layer" : "Lock Layer"} onClick={toggleLock}>
          {locked ? <Unlock size={16} /> : <Lock size={16} />}
        </ActionButton>
      )}
      <ActionButton title="Delete Layer" shortcut="Del" onClick={deleteSelection}>
        <Trash2 size={16} />
      </ActionButton>
    </div>
  );
}
