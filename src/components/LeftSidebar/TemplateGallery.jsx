import { useEffect, useMemo, useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import { TEMPLATES } from "../../templates";
import { renderTemplateThumb } from "../../utils/canvas";
import { loadTemplate } from "../../utils/actions";

const cache = new Map();

export function useTemplateThumbs(list = TEMPLATES) {
  const [thumbs, setThumbs] = useState(() => Object.fromEntries(cache));

  useEffect(() => {
    let alive = true;
    const pending = list.filter((t) => !cache.has(t.id));
    if (!pending.length) return;
    (async () => {
      // CRITICAL: wait for fonts first, otherwise text is measured with
      // fallback metrics and every preview renders misaligned forever.
      try {
        if (document.fonts?.ready) {
          await Promise.race([
            document.fonts.ready,
            new Promise((r) => setTimeout(r, 2500)),
          ]);
        }
      } catch { /* continue anyway */ }
      for (const tpl of pending) {
        if (!alive) return;
        try {
          const url = await renderTemplateThumb(tpl);
          cache.set(tpl.id, url);
          if (alive) setThumbs((prev) => ({ ...prev, [tpl.id]: url }));
        } catch (e) {
          console.warn("thumb failed", tpl.id, e);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [list]);

  return thumbs;
}

/** A labeled template card that remains legible at narrow drawer widths. */
export function TemplateCard({ tpl, thumb, onClick }) {
  return (
    <div
      className="template-card group relative overflow-hidden border"
      style={{ borderColor: "var(--border-soft)", background: "var(--bg-sunken)" }}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={`Use ${tpl.name} template`}
        title={tpl.name}
        className="block w-full"
      >
        <span
          className="checkerboard grid aspect-square w-full place-items-center p-2"
          style={{ backgroundSize: "10px 10px" }}
        >
          {thumb ? (
            <img
              src={thumb}
              alt={tpl.name}
              className="h-full w-full object-contain transition-transform duration-150 group-hover:scale-[1.04]"
              loading="lazy"
            />
          ) : (
            <span
              className="h-2.5 w-2.5 animate-pulse"
              style={{ background: "var(--border)" }}
            />
          )}
        </span>
        <span className="template-card-label" title={tpl.name}>{tpl.name}</span>
        <span className="template-card-category">{tpl.cat}</span>
      </button>

      {tpl.logo && (
        <span
          className="absolute left-0.5 top-0.5 grid h-5 w-5 place-items-center border"
          style={{
            background: "var(--bg-panel)",
            borderColor: "var(--accent)",
            color: "var(--accent)",
          }}
          title="Has a logo slot"
          aria-label="Template includes a logo slot"
        >
          <ImageIcon size={11} />
        </span>
      )}
    </div>
  );
}

export default function TemplateGallery() {
  const thumbs = useTemplateThumbs();
  const [category, setCategory] = useState("All");
  const categories = useMemo(
    () => ["All", ...new Set(TEMPLATES.map((tpl) => tpl.cat).filter(Boolean))],
    []
  );
  const visibleTemplates = category === "All"
    ? TEMPLATES
    : TEMPLATES.filter((tpl) => tpl.cat === category);

  return (
    <div className="template-gallery">
      <div className="template-gallery-meta">
        <span>{visibleTemplates.length} stamp designs</span>
        <span>Choose a starting point</span>
      </div>
      <div className="template-categories" role="toolbar" aria-label="Filter templates by category">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            className={`template-category ${category === item ? "is-active" : ""}`}
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="template-showcase">
        {visibleTemplates.map((tpl) => (
          <TemplateCard
            key={tpl.id}
            tpl={tpl}
            thumb={thumbs[tpl.id]}
            onClick={() => loadTemplate(tpl)}
          />
        ))}
      </div>
    </div>
  );
}
