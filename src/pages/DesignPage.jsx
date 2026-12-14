// Design profile: the site's colors, type and component styles in one place.
// Unlinked on purpose: not in the navbar, pages.js or search, and noindex.
// Also has an exportable QR code for the socials page.

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import "../styles/global.css";
import Footer from "../components/Footer.jsx";
import PageTitle from "../components/PageTitle.jsx";
import KaThasTitle from "../components/KaThasTitle.jsx";
import LinktreeLink from "../components/LinktreeLink";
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

const QR_TARGETS = [
  { label: "qr.kathas.no", url: "https://qr.kathas.no", note: "Short, so the code is simpler. Redirects to /social?src=qr." },
  { label: "kathas.no/social", url: "https://kathas.no/social", note: "Direct link, no redirect." },
];
const QR_COLORS = [
  { label: "Ink", fg: "#000000" },
  { label: "Green", fg: "#047857" },
];

function copy(text) {
  navigator.clipboard?.writeText(text).catch(() => {});
}

function Section({ title, children }) {
  return (
    <section className="w-full max-w-3xl mt-10">
      <h2 className="font-bold text-3xl mb-4 pb-2 border-b border-ink/10">{title}</h2>
      {children}
    </section>
  );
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

function QrCard() {
  const [target, setTarget] = useState(QR_TARGETS[0]);
  const [color, setColor] = useState(QR_COLORS[0]);
  const [svg, setSvg] = useState("");
  const opts = { errorCorrectionLevel: "M", margin: 2, color: { dark: color.fg, light: "#ffffff" } };

  useEffect(() => {
    QRCode.toString(target.url, { ...opts, type: "svg" }).then(setSvg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, color]);

  const fileBase = `kathas-socials-qr-${color.label.toLowerCase()}`;
  const download = (href, ext) => {
    const a = document.createElement("a");
    a.href = href;
    a.download = `${fileBase}.${ext}`;
    a.click();
  };
  const downloadSvg = () => {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    download(url, "svg");
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const downloadPng = () =>
    QRCode.toDataURL(target.url, { ...opts, width: 2048 }).then((d) => download(d, "png"));

  const chip = (active) =>
    `rounded-full px-3 py-1 text-sm font-semibold cursor-pointer border transition-colors ${
      active
        ? "bg-accent-green/15 border-accent-green/40 text-accent-green"
        : "bg-transparent border-ink/15 text-ink/70 hover:border-accent-green/40"
    }`;
  const btn =
    "inline-flex items-center gap-2 py-2 px-5 rounded-lg font-semibold text-[0.95rem] cursor-pointer bg-accent-green/15 text-accent-green border border-accent-green/40 hover:bg-accent-green/25";

  return (
    <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
      <div className="bg-white rounded-2xl p-4 shadow-[0_8px_24px_rgba(6,10,17,0.15)] flex flex-col items-center gap-2">
        <div className="w-64 h-64" dangerouslySetInnerHTML={{ __html: svg }} />
        <span className="text-sm font-semibold" style={{ color: color.fg }}>
          {target.label}
        </span>
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {QR_TARGETS.map((t) => (
            <button key={t.label} className={chip(t === target)} onClick={() => setTarget(t)}>
              {t.label}
            </button>
          ))}
        </div>
        <p className="text-sm text-ink/60 max-w-xs m-0">{target.note}</p>
        <div className="flex flex-wrap gap-2">
          {QR_COLORS.map((c) => (
            <button key={c.label} className={chip(c === color)} onClick={() => setColor(c)}>
              {c.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={btn} onClick={downloadPng}>PNG (2048 px)</button>
          <button className={btn} onClick={downloadSvg}>SVG</button>
        </div>
      </div>
    </div>
  );
}

function DesignPage() {
  return (
    <>
      <PageTitle title="Design profile" />
      <meta name="robots" content="noindex, nofollow" />
      <main className="flex flex-col items-center p-8">
        <h1 className="font-bold text-5xl mt-5 mb-2">Design profile</h1>
        <p className="text-ink/60 text-center max-w-xl">
          Colors, type and styles used on kathas.no. Click a swatch to copy it.
        </p>

        <Section title="Palette">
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
          <p className="text-sm text-ink/60 mt-4">
            Dark theme is switched off for now. Accents are darkened to pass WCAG AA on the mint background.
          </p>
        </Section>

        <Section title="Fills, glows and overlays">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-5">
            {extras.map((c) => (
              <Swatch key={c.value + c.use} color={c.value} label={c.use} />
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-2">
            <span className="font-semibold">Gradient text</span>
            <span className="gradient-text font-bold text-4xl">Ka Thas</span>
            <code className="font-mono text-xs text-ink/60">linear-gradient(100deg, #047857, #b45309) · .gradient-text</code>
          </div>
        </Section>

        <Section title="Type">
          <p className="text-sm text-ink/60 mb-4">
            DM Sans everywhere (Google Fonts, variable 100 to 900). Noto Sans JP for Japanese photo captions. Monospace for counts and code.
          </p>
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
        </Section>

        <Section title="Components">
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
        </Section>

        <Section title="Shape and motion">
          <ul className="text-sm flex flex-col gap-1 pl-5 list-disc">
            <li>Radius: rounded (badges), rounded-lg (buttons, links), rounded-xl (cards, panels), rounded-full (pills, portrait)</li>
            <li>Lines: 1px border-ink/10; accent borders at /35 to /40</li>
            <li>Shadow on hover: 0 8px 24px rgba(0,0,0,0.2); portrait: rgba(6,10,17,0.2) 0 8px 24px</li>
            <li>Hover: -translate-y-1 on cards; stickers scale 1.12 with a springy cubic-bezier(0.34, 1.56, 0.64, 1)</li>
            <li>Phones: page glows are dropped, solid mint only</li>
          </ul>
        </Section>

        <Section title="Socials QR">
          <QrCard />
        </Section>
      </main>
      <Footer />
    </>
  );
}

export default DesignPage;
