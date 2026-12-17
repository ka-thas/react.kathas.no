// Pieces for the "Design profile" blog post (src/posts/design-profile.mdx):
// the site's colors and type.

import React, { useState } from "react";
import KaThasTitle from "./KaThasTitle.jsx";

// Mirror of the tokens in src/styles/global.css. Keep in step if those change.
const palette = [
  { name: "page-bg", value: "#f1fff8", use: "Page background (--page-bg)" },
  { name: "ink", value: "#000000", use: "Text and lines (text-ink/60, border-ink/10)" },
  { name: "paper", value: "#ffffff", use: "Raised surfaces: bubbles, dropdowns, modals" },
  { name: "accent-green", value: "#047857", use: "Links, badges, primary accent" },
  { name: "accent-yellow", value: "#b45309", use: "Link hover, secondary accent" },
];

const type = [
  { cls: "font-bold text-5xl", label: "Page heading · text-5xl bold", text: "Blog ☕️" },
  { cls: "font-bold text-3xl", label: "Section heading · text-3xl bold", text: "Projects" },
  { cls: "font-bold text-2xl", label: "Trip heading · text-2xl bold", text: "Nagoya, December" },
  { cls: "font-bold text-[1.1rem]", label: "Card title · 1.1rem bold", text: "2026 in review" },
  { cls: "", label: "Body · DM Sans, font-size larger", text: "I like sketching, plants and coffee." },
  { cls: "text-sm text-ink/60", label: "Muted · text-sm ink/60", text: "Dec 14, 2026 · 4 min read" },
  { cls: "font-caption", label: "Caption · DM Sans + Noto Sans JP", text: "名古屋の朝、コーヒーと一緒に" },
];

function copy(text) {
  navigator.clipboard?.writeText(text).catch(() => {});
}

function Swatch({ color, label }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        copy(color);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      title="Copy"
      className="flex flex-col items-start gap-1 cursor-pointer bg-transparent border-none p-0 text-left text-ink"
    >
      <span className="w-full h-16 rounded-lg border border-ink/10 shadow-sm" style={{ background: color }} />
      <span className="font-mono text-xs">{copied ? "copied" : color}</span>
      {label && <span className="text-xs text-ink/50">{label}</span>}
    </button>
  );
}

export function Palette() {
  return (
    <div className="my-6 text-left">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-5">
            {palette.map((c) => (
              <div key={c.name} className="flex flex-col gap-2">
                <span className="font-semibold">{c.name}</span>
                <Swatch color={c.value} />
                <span className="text-xs text-ink/60">{c.use}</span>
              </div>
            ))}
          </div>
        
    </div>
  );
}

export function Type() {
  return (
    <div className="my-6 text-left">
          <div className="flex flex-col gap-5">
            {type.map((t) => (
              <div key={t.label}>
                <div className={`${t.cls} leading-tight`}>{t.text}</div>
                <code className="font-mono text-xs text-ink/50">{t.label}</code>
              </div>
            ))}
            <div>
              <a href="#">A link, hover me</a>
              <div><code className="font-mono text-xs text-ink/50">accent-green, hover accent-yellow, no underline</code></div>
            </div>
          </div>
          <div className="mt-6">
            <KaThasTitle className="!mx-0 max-w-xs" />
            <code className="font-mono text-xs text-ink/50">Hand-drawn title image · ka-thas-title.webp</code>
          </div>
        
    </div>
  );
}
