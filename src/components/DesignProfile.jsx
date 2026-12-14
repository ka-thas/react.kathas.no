// Pieces for the "Design profile" blog post (src/posts/design-profile.mdx):
// the site's colors, type and component styles.

import React, { useState } from "react";
import KaThasTitle from "./KaThasTitle.jsx";
import LinktreeLink from "./LinktreeLink";
import { instagramIcon } from "../assets/socialIcons.jsx";

// Mirror of the tokens in src/styles/global.css. Keep in step if those change.
const palette = [
  { name: "page-bg", light: "#f1fff8", dark: "#0d1a14", use: "Page background (--page-bg)" },
  { name: "ink", light: "#000000", dark: "#e4f3ea", use: "Text and lines (text-ink/60, border-ink/10)" },
  { name: "paper", light: "#ffffff", dark: "#1a2c23", use: "Raised surfaces: bubbles, dropdowns, modals" },
  { name: "accent-green", light: "#047857", dark: "#4fd1a1", use: "Links, badges, primary accent" },
  { name: "accent-yellow", light: "#b45309", dark: "#f2b35e", use: "Link hover, secondary accent" },
];

const extras = [
  { value: "rgba(0, 170, 128, 0.12)", use: "Page glow, green (top left)" },
  { value: "rgba(239, 170, 120, 0.08)", use: "Page glow, peach (top right)" },
  { value: "rgba(150, 200, 150, 0.1)", use: "Card fill: social links, post cards" },
  { value: "rgba(150, 200, 150, 0.12)", use: "Panel fill: countdown, timeline" },
  { value: "rgba(150, 200, 150, 0.2)", use: "Project card fill" },
  { value: "rgba(30, 61, 43, 0.97)", use: "Tooltip (footer email)" },
  { value: "rgba(20, 38, 28, 0.92)", use: "Ka captcha panel" },
  { value: "#14241c", use: "Portrait slot backdrop" },
  { value: "rgba(0, 255, 128, 0.18)", use: "Success fill (copied)" },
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
                <div className="grid grid-cols-2 gap-2">
                  <Swatch color={c.light} label="light" />
                  <Swatch color={c.dark} label="dark" />
                </div>
                <span className="text-xs text-ink/60">{c.use}</span>
              </div>
            ))}
          </div>
        
    </div>
  );
}

export function Fills() {
  return (
    <div className="my-6 text-left">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-5">
            {extras.map((c) => (
              <Swatch key={c.value + c.use} color={c.value} label={c.use} />
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-2">
            <span className="font-semibold">Gradient text</span>
            <span className="gradient-text font-bold text-4xl w-fit">Ka Thas</span>
            <code className="font-mono text-xs text-ink/60">linear-gradient(100deg, #047857, #b45309) · .gradient-text</code>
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

export function Components() {
  return (
    <div className="my-6 text-left">
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-3 items-center">
              <span className="text-[0.62rem] font-bold tracking-[0.04em] uppercase bg-accent-green/18 text-accent-green border border-accent-green/35 rounded py-px px-[5px] leading-[1.4]">New</span>
              <span className="text-[0.62rem] font-bold tracking-[0.04em] uppercase bg-accent-yellow/18 text-accent-yellow border border-accent-yellow/35 rounded py-px px-[5px] leading-[1.4]">Beta</span>
              <span className="rounded-full bg-accent-green/15 border border-accent-green/40 px-2.5 py-0.5 text-xs font-bold text-accent-green">Dev</span>
              <span className="rounded-full bg-black/70 px-2 py-0.5 text-xs font-bold tabular-nums text-white">42</span>
              <span className="inline-flex items-center gap-2 py-2 px-5 rounded-lg font-mono font-semibold text-[0.95rem] bg-accent-green/15 text-accent-green border border-accent-green/40">🌱 128</span>
            </div>
            <code className="font-mono text-xs text-ink/50 -mt-4">Badges (0.62rem, /18 fill, /35 border) · pills · count chip · visitor button</code>

            <LinktreeLink href="#" icon={instagramIcon} text="Social link" />
            <code className="font-mono text-xs text-ink/50 -mt-4">LinktreeLink · rounded-lg, fill rgba(150,200,150,0.1), border ink/10, lifts 4px on hover</code>

            <div className="max-w-md px-5 py-4 rounded-xl bg-[rgba(150,200,150,0.1)] border border-ink/10">
              <div className="font-bold text-[1.1rem]">Post card</div>
              <div className="text-sm text-ink/60">rounded-xl, px-5 py-4</div>
            </div>

            <div className="max-w-md bg-[rgba(150,200,150,0.12)] border border-ink/10 rounded-xl py-4 px-5 text-center">
              <div className="text-[1.8rem] font-bold text-accent-green leading-none">27</div>
              <div className="text-sm text-ink/60 mt-1">Panel (countdown, timeline)</div>
            </div>
          </div>
        
    </div>
  );
}
