import { useEffect, useState } from "react";
import { PanelLeft, Sliders } from "lucide-react";
import TopBar from "./components/TopBar";
import LeftSidebar from "./components/LeftSidebar";
import AdjustmentsSidebar from "./components/AdjustmentsSidebar";
import CanvasArea from "./components/CanvasArea";
import ToastHost from "./components/Toast";
import BottomBar from "./components/BottomBar";
import ErrorBoundary from "./components/ErrorBoundary";
import { useIsMobile } from "./components/DraggablePanel";
import useStampStore from "./store/useStampStore";
import useKeyboard from "./hooks/useKeyboard";
import useAutoSave from "./hooks/useAutoSave";

function MobileBar({ adjustmentsOpen, setAdjustmentsOpen }) {
  const { leftOpen, toggleLeft } = useStampStore();
  return (
    <nav
      className="z-[60] flex shrink-0 items-center justify-around border-t md:hidden"
      style={{ height: "var(--bar-h)", background: "var(--bg-panel)", borderColor: "var(--border)" }}
    >
      <button
        type="button"
        className="btn btn-ghost flex-1 flex-col gap-0.5 text-[9px]"
        aria-label="Controls"
        title="Controls"
        aria-pressed={leftOpen}
        onClick={() => {
          setAdjustmentsOpen(false);
          toggleLeft();
        }}
        style={leftOpen ? { color: "var(--accent)" } : undefined}
      >
        <PanelLeft size={16} aria-hidden />
        <span>Controls</span>
      </button>
      <button
        type="button"
        className="btn btn-ghost flex-1 flex-col gap-0.5 text-[9px]"
        aria-pressed={adjustmentsOpen}
        onClick={() => {
          if (leftOpen) toggleLeft();
          setAdjustmentsOpen(!adjustmentsOpen);
        }}
        style={adjustmentsOpen ? { color: "var(--accent)" } : undefined}
      >
        <Sliders size={16} aria-hidden />
        <span>Adjustments</span>
      </button>
    </nav>
  );
}

export default function App() {
  const theme = useStampStore((s) => s.theme);
  const applyTheme = useStampStore((s) => s.applyTheme);
  const mobile = useIsMobile();
  const [adjustmentsOpen, setAdjustmentsOpen] = useState(false);

  useKeyboard();
  useAutoSave(2000);

  useEffect(() => {
    applyTheme(theme);
    useStampStore.getState().applyPersonalisation();
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => {
      const t = useStampStore.getState().theme;
      if (t === "system") applyTheme("system");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mobile) {
      setAdjustmentsOpen(false);
      return;
    }
    const store = useStampStore.getState();
    if (store.leftOpen) store.toggleLeft();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobile]);

  return (
   <ErrorBoundary>
    <div className="flex h-full w-full flex-col overflow-hidden" style={{ background: "var(--bg-primary)" }}>
      <a href="#canvas-workspace" className="skip-link">Skip to canvas</a>
      <TopBar />
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <LeftSidebar />
        <CanvasArea />
        <AdjustmentsSidebar mobile={mobile} open={adjustmentsOpen} onClose={() => setAdjustmentsOpen(false)} />
      </div>
      <BottomBar />
      <MobileBar adjustmentsOpen={adjustmentsOpen} setAdjustmentsOpen={setAdjustmentsOpen} />

      <ToastHost />
    </div>
   </ErrorBoundary>
  );
}
