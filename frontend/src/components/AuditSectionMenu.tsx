import { useEffect, useRef, useState } from "react";

export type AuditSection = readonly [key: string, label: string];

const ICON_PATHS: Record<string, string[]> = {
  payments: ["M3 6h18v12H3z", "M3 10h18", "M7 15h3"],
  constitution: ["M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2z", "M12 6v14"],
  minutes: ["M6 3h9l4 4v14H6z", "M9 11h7", "M9 15h7"],
  financial_report: ["M4 20h16", "M7 16v-4", "M12 16V6", "M17 16v-7"],
  attendance: ["M4 5h16v16H4z", "M4 10h16", "M8 3v4", "M16 3v4", "M9 15l2 2 4-4"]
};

function SectionIcon({ name }: { name: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {(ICON_PATHS[name] ?? []).map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/**
 * Phone navigation for the Member Audit Portal: a bar that stays pinned under
 * the site header and opens a bottom sheet listing every section.
 * Larger screens use the tab row in AuditClient instead.
 */
export default function AuditSectionMenu({
  sections,
  current,
  onSelect
}: {
  sections: readonly AuditSection[];
  current: string;
  onSelect: (key: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const currentLabel = sections.find(([key]) => key === current)?.[1] ?? "";

  // Stop the page behind the sheet from scrolling.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  // Close the sheet if the screen grows to the tab layout (e.g. on rotation).
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)");
    const onChange = () => wide.matches && dialogRef.current?.close();
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  function openMenu() {
    dialogRef.current?.showModal();
    setOpen(true);
  }

  function choose(key: string) {
    onSelect(key);
    dialogRef.current?.close();
    // Wait for the new section to render and the scroll lock to lift.
    setTimeout(() => anchorRef.current?.scrollIntoView({ block: "start" }), 50);
  }

  return (
    <>
      {/* 69px = height of the sticky site header */}
      <div ref={anchorRef} className="scroll-mt-[69px] md:hidden" />
      <div className="sticky top-[69px] z-30 -mx-4 mt-2 bg-white/95 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 md:hidden">
        <button
          type="button"
          onClick={openMenu}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`Menu. Current section: ${currentLabel}`}
          className="flex w-full items-center gap-3 rounded-xl border border-navy-200 bg-white p-2 pl-4 text-left shadow-card"
        >
          <span className="text-navy-700">
            <SectionIcon name={current} />
          </span>
          <span className="min-w-0 flex-1 truncate text-[15px] font-bold text-navy-900">
            {currentLabel}
          </span>
          <span className="flex min-h-[44px] items-center gap-2 rounded-lg bg-gold-500 px-4 text-sm font-bold text-navy-950">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            Menu
          </span>
        </button>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="audit-menu-title"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          // Only the backdrop reports the dialog itself as the target.
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="audit-sheet"
      >
        <div className="px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4">
          <div className="flex items-center justify-between pl-2">
            <h2 id="audit-menu-title" className="font-display text-lg font-bold text-navy-900">
              My Records
            </h2>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close menu"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <ul className="mt-2 space-y-1">
            {sections.map(([key, label]) => {
              const active = key === current;
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => choose(key)}
                    aria-current={active ? "true" : undefined}
                    className={`flex min-h-[56px] w-full items-center gap-4 rounded-xl px-4 text-left text-[15px] font-semibold transition-colors ${
                      active
                        ? "bg-navy-700 text-white"
                        : "text-navy-900 hover:bg-navy-50 active:bg-navy-100"
                    }`}
                  >
                    <span className={active ? "text-gold-400" : "text-navy-500"}>
                      <SectionIcon name={key} />
                    </span>
                    <span className="flex-1">{label}</span>
                    {active && (
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FDC84D"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </dialog>
    </>
  );
}
