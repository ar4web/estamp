import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  Crosshair,
  FlipHorizontal,
  FlipVertical,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import useStampStore from "../../store/useStampStore";
import { alignToPaper, flipSelection, rotateSelection } from "../../utils/actions";
import { IconBtn } from "../ui";

export default function ArrangeRow() {
  const selected = useStampStore((s) => s.selected);
  const hint = selected ? undefined : "Select a layer first";

  return (
    <div className="grid grid-cols-7 gap-1.5" role="toolbar" aria-label="Arrange and align">
      <IconBtn icon={AlignStartVertical} label="Align to left edge" hint={hint} disabled={!selected} onClick={() => alignToPaper("left")} />
      <IconBtn icon={AlignCenterVertical} label="Center horizontally" hint={hint} disabled={!selected} onClick={() => alignToPaper("h")} />
      <IconBtn icon={AlignEndVertical} label="Align to right edge" hint={hint} disabled={!selected} onClick={() => alignToPaper("right")} />
      <IconBtn icon={AlignStartHorizontal} label="Align to top edge" hint={hint} disabled={!selected} onClick={() => alignToPaper("top")} />
      <IconBtn icon={AlignCenterHorizontal} label="Center vertically" hint={hint} disabled={!selected} onClick={() => alignToPaper("v")} />
      <IconBtn icon={AlignEndHorizontal} label="Align to bottom edge" hint={hint} disabled={!selected} onClick={() => alignToPaper("bottom")} />
      <IconBtn icon={Crosshair} label="Center on paper" hint={hint} disabled={!selected} onClick={() => alignToPaper("both")} />
      <IconBtn icon={RotateCcw} label="Rotate −15°" disabled={!selected} onClick={() => rotateSelection(-15)} />
      <IconBtn icon={RotateCw} label="Rotate +15°" hint="Shift-drag snaps 15°" disabled={!selected} onClick={() => rotateSelection(15)} />
      <IconBtn icon={FlipHorizontal} label="Flip horizontal" disabled={!selected} onClick={() => flipSelection("h")} />
      <IconBtn icon={FlipVertical} label="Flip vertical" disabled={!selected} onClick={() => flipSelection("v")} />
    </div>
  );
}
