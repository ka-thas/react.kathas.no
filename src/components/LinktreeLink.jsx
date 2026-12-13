import React, { useContext } from "react";
import { SocialCounts, glow, track } from "../lib/stats";

function LinktreeLink({ href, icon, text, className = "" }) {
    // On /social: clicks are counted, and the dev view shows them with a glow (lib/stats.js).
    const stats = useContext(SocialCounts);
    const id = text.toLowerCase().replace(/[^\w.-]+/g, "-");
    const clicks = stats?.counts[id] ?? 0;
    return (
        <a
            href={href}
            onClick={stats ? () => track("social", id) : undefined}
            style={stats?.dev && clicks > 0 ? { boxShadow: glow(clicks, stats.max) } : undefined}
            target="_blank"
            rel="noopener noreferrer"
            className={`group flex items-center justify-start w-[80vw] max-w-[400px] text-[larger] h-fit bg-[rgba(150,200,150,0.1)] border border-ink/10 text-ink rounded-lg cursor-pointer mb-[15px] p-[15px] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(0,0,0,0.2)] hover:border-accent-green/40 ${className}`}
        >
            {icon}
            <span className="grow text-center"> {text} </span>
            {stats?.dev && (
                <span className="rounded-full bg-black/70 px-2 py-0.5 text-xs font-bold tabular-nums text-white">
                    {clicks}
                </span>
            )}
        </a>
    );
}

export default LinktreeLink;
