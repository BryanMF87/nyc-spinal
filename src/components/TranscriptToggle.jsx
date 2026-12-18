"use client";
import { useId, useState } from "react";
import { render } from "storyblok-rich-text-react-renderer";

// True if a Storyblok rich-text field holds any text.
export function hasRichText(doc) {
  const walk = (n) => !!n && ((n.type === "text" && n.text?.trim()) || (n.content || []).some(walk));
  return walk(doc);
}

// "Read transcript" disclosure under an audio or video player (approved design,
// docs/ACCESSIBILITY_AUDIT.md Phase C). The text is always in the HTML, hidden
// while closed, so search engines and find-in-page can see it. The panel scrolls
// on its own and is keyboard-focusable; the button announces expanded/collapsed.
export default function TranscriptToggle({ doc, pdfHref }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <button
        type="button"
        id={`${id}-button`}
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 py-1 font-medium text-[#0062B1] hover:text-[#003666]"
      >
        Read transcript
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          className={`transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-button`}
        tabIndex={0}
        hidden={!open}
        className="mt-3 max-h-72 overflow-auto [overflow-wrap:anywhere] rounded-xl bg-sky-50 px-5 py-4 text-[15px] leading-relaxed text-gray-700 [&_p]:mb-3 [&_strong]:text-[#003666]"
      >
        {render(doc)}
        {pdfHref && (
          <p className="text-sm">
            <a href={pdfHref} className="text-[#0062B1] underline hover:text-[#003666]">Download transcript (PDF)</a>
          </p>
        )}
      </div>
    </div>
  );
}
