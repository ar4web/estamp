import { Ruler, Scaling, ChevronsLeftRight } from "lucide-react";
import useStampStore from "../store/useStampStore";
import { Slider } from "./ui";
import { isRTL } from "../utils/arabic";
import { rebuildArc } from "../utils/canvas";
import { refreshTextObject } from "../utils/fonts";

export default function InspectorSliders({ obj, kind }) {
  const canvas = useStampStore((s) => s.canvas);
  const commit = useStampStore((s) => s.commit);
  const touch = useStampStore((s) => s.touchSelection);
  const shapeStroke = useStampStore((s) => s.shapeStroke);
  const shapeScale = useStampStore((s) => s.shapeScale);
  const shapeGap = useStampStore((s) => s.shapeGap);
  const setShapeDefaults = useStampStore((s) => s.setShapeDefaults);

  const isText = kind === "text";
  const isShape = kind === "shape";
  const isArc = kind === "arc";
  const isMulti = kind === "multi";
  const meta = obj?.stampMeta || {};

  const targets = isMulti ? canvas?.getActiveObjects?.() || [] : obj ? [obj] : [];

  const update = (patch) => {
    targets.forEach((t) => t.set(patch));
    targets.forEach((t) => t.setCoords?.());
    canvas?.requestRenderAll();
    commit();
    touch();
  };

  const updateText = (patch) => {
    if (isArc) {
      rebuildArc(canvas, obj, patch);
    } else {
      obj.set(patch);
      refreshTextObject(obj);
      obj.setCoords();
      canvas.requestRenderAll();
    }
    commit();
    touch();
  };

  const updateRotation = (deg) => {
    targets.forEach((t) => {
      if (typeof t.rotate === "function") t.rotate(deg);
      else t.set({ angle: deg });
      t.setCoords?.();
    });
    canvas?.requestRenderAll();
    commit();
    touch();
  };

  const unavailable = "opacity-40 pointer-events-none";

  return (
    <div className="flex flex-col gap-3">
      <fieldset>
        <legend className="section-heading">New shape defaults</legend>
        <Slider label="Stroke" icon={Ruler} value={shapeStroke} min={1} max={20}
          onChange={(v) => setShapeDefaults({ shapeStroke: v })} suffix="px" resetValue={6} />
        <Slider label="Shape size" icon={Scaling} value={shapeScale} min={30} max={120}
          onChange={(v) => setShapeDefaults({ shapeScale: v })} suffix="%" resetValue={100} />
        <Slider label="Double-border gap" icon={ChevronsLeftRight} value={shapeGap} min={2} max={40}
          onChange={(v) => setShapeDefaults({ shapeGap: v })} suffix="px" resetValue={8} />
      </fieldset>
      <fieldset disabled={!obj} className={!obj ? unavailable : undefined}>
        <legend className="section-heading">Selected layer</legend>
        <Slider label="Scale" value={Math.round((obj?.scaleX ?? 1) * 100)} min={10} max={400}
          onChange={(v) => update({ scaleX: v / 100, scaleY: v / 100 })} suffix="%" resetValue={100} />
        <Slider label="Angle" value={Math.round(obj?.angle ?? 0)} min={-180} max={180}
          onChange={updateRotation} suffix="°" resetValue={0} format={(v) => `${v > 0 ? "+" : ""}${v}`} />
        <Slider label="Opacity" value={Math.round((obj?.opacity ?? 1) * 100)} min={5} max={100}
          onChange={(v) => update({ opacity: v / 100 })} suffix="%" resetValue={100} />
      </fieldset>
      <div>
        <h3 className="section-heading">Shape</h3>
        <fieldset disabled={!isShape} className={!isShape ? unavailable : undefined} aria-label="Shape stroke">
          <Slider label="Stroke width" value={isShape ? obj.strokeWidth ?? 1 : 1} min={0} max={20} step={0.5}
            onChange={(v) => update({ strokeWidth: v })} suffix="px" resetValue={1} />
        </fieldset>
        <fieldset disabled={!isShape || obj.type !== "rect"} className={isShape && obj.type === "rect" ? undefined : unavailable} aria-label="Rectangle corners">
          <Slider label="Corner radius" value={isShape ? obj.rx ?? 0 : 0} min={0} max={120}
            onChange={(v) => update({ rx: v, ry: v })} suffix="px" resetValue={0} />
        </fieldset>
      </div>
      <fieldset disabled={!isText} className={!isText ? unavailable : undefined}>
        <legend className="section-heading">Straight text</legend>
        <Slider label="Font size" value={isText ? Math.round(obj.fontSize ?? 36) : 36} min={6} max={160}
          onChange={(v) => updateText({ fontSize: v })} suffix="px" resetValue={36} />
        <Slider label="Text height" value={isText ? Math.round((obj.scaleY ?? 1) * 100) : 100} min={50} max={250} step={5}
          onChange={(v) => updateText({ scaleY: v / 100 })} suffix="%" resetValue={100} />
        <fieldset disabled={isText && isRTL(obj.text)} className={isText && isRTL(obj.text) ? unavailable : undefined} aria-label="Letter spacing">
          <Slider label="Letter spacing" value={isText ? obj.charSpacing ?? 0 : 0} min={-100} max={800} step={10}
            onChange={(v) => updateText({ charSpacing: v })} resetValue={0} />
        </fieldset>
        <Slider label="Line spacing" value={isText ? obj.lineHeight ?? 1.16 : 1.16} min={0.6} max={2.5} step={0.02}
          onChange={(v) => updateText({ lineHeight: v })} resetValue={1.16} />
      </fieldset>
      <fieldset disabled={!isArc} className={!isArc ? unavailable : undefined}>
        <legend className="section-heading">Curved text</legend>
        <Slider label="Radius" value={isArc ? meta.radius ?? 200 : 200} min={50} max={300}
          onChange={(v) => updateText({ radius: v })} suffix="px" resetValue={200} />
        <Slider label="Spread" value={isArc ? meta.letterSpacing ?? 2 : 2} min={-5} max={30} step={0.5}
          onChange={(v) => updateText({ letterSpacing: v })} resetValue={2} />
      </fieldset>
    </div>
  );
}
