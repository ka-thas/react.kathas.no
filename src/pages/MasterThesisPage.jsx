import "../styles/global.css";
import Footer from "../components/Footer.jsx";
import Countdown from "../components/Countdown.jsx";
import PostCard from "../components/PostCard.jsx";
import Timeline from "../components/Timeline.jsx";
import LinktreeLink from "../components/LinktreeLink.jsx";
import { externalLinkIcon } from "../assets/socialIcons.jsx";
import { start, end, milestones } from "../data/thesisTimeline.js";
import PageTitle from "../components/PageTitle.jsx";
import { pages } from "../lib/pages";

function MasterThesisPage() {
  return (
    <>
      <main className="max-w-[780px] mx-auto px-4 w-full">
        <PageTitle title={pages.thesis.title} />
        <h1 className="font-bold text-5xl mt-5 mb-4">{pages.thesis.title}</h1>
        <p className="mb-8 opacity-70 max-w-[520px]">
          {pages.thesis.description}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-12">
          {/* {milestones.map((m) => (
            <Countdown key={m.date} date={m.date} label={m.label} />
          ))}*/}
          <PostCard slug="/my-masters-thesis" title="My Master's Thesis" date="2026-10-17" description="Writing my thesis in Japan, evolving soft robots with VLMs" />
          <LinktreeLink text="AROB 2027" href="https://isarob.org/symposium/" icon={externalLinkIcon} className="w-full! max-w-none! mb-0!" />
        </div>

        <Timeline
          start={start}
          end={end}
          milestones={milestones}
          className="bg-[rgba(150,200,150,0.12)] border border-white/7 rounded-xl py-5 px-5 mb-4"
        />
      </main>
      <Footer />
    </>
  );
}

export default MasterThesisPage;
