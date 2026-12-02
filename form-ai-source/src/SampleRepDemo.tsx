import { useEffect, useRef, useState } from "react";
import { analyzeSample } from "./sampleRep";

export function SampleRepDemo() {
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const [ended, setEnded] = useState(false);
  const { stage, reps, pose } = analyzeSample(time);

  useEffect(() => {
    if (!playing) return;
    let frame: number;
    function update() {
      if (video.current) setTime(video.current.currentTime);
      frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  function syncVideo() {
    if (video.current) setTime(video.current.currentTime);
  }

  async function playSample() {
    const player = video.current;
    if (!player) return;
    if (player.ended) player.currentTime = 0;
    try {
      await player.play();
      setError(false);
    } catch {
      setError(true);
    }
  }

  return (
    <section id="sample-rep" aria-labelledby="sample-rep-title" className="mt-8 scroll-mt-6 rounded-3xl border border-[#c9ff4a]/30 bg-[#131414] p-5 md:p-8">
      <h3 id="sample-rep-title" className="font-display text-4xl text-[#c9ff4a]">Sample rep analysis</h3>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80">
        Watch an edited practice clip with hand-marked landmarks. The demo uses those landmarks to count a full cycle and show a bottom-extension cue.
      </p>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
          <video
            ref={video}
            className="block h-full w-full"
            src={`${import.meta.env.BASE_URL}pull-up-sample.mp4`}
            aria-label="Edited pull-up sample video with a tracked arm overlay"
            controls
            muted
            playsInline
            preload="metadata"
            onPlay={() => { setPlaying(true); setEnded(false); }}
            onPause={() => { setPlaying(false); syncVideo(); }}
            onSeeked={() => { syncVideo(); setEnded(Boolean(video.current?.ended)); }}
            onTimeUpdate={syncVideo}
            onEnded={() => { setPlaying(false); setEnded(true); syncVideo(); }}
            onError={() => setError(true)}
          />
          <svg viewBox="0 0 320 180" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
            <polyline points={[pose.hip, pose.shoulder, pose.elbow, pose.wrist].map((point) => point.join(",")).join(" ")} fill="none" stroke="black" strokeWidth="4" strokeLinejoin="round" />
            <polyline points={[pose.hip, pose.shoulder, pose.elbow, pose.wrist].map((point) => point.join(",")).join(" ")} fill="none" stroke="#c9ff4a" strokeWidth="2" strokeLinejoin="round" />
            {Object.entries(pose).map(([joint, [x, y]]) => <circle key={joint} cx={x} cy={y} r="3" fill="#c9ff4a" stroke="black" strokeWidth="1" />)}
          </svg>
        </div>
        <div className="rounded-xl border border-white/15 p-4">
          <p className="text-sm font-bold text-white/75">Movement phase</p>
          <p className="mt-1 text-lg font-bold">{stage}</p>
          <p role="status" className="mt-4 text-xl font-bold text-[#c9ff4a]">{reps} {reps === 1 ? "rep" : "reps"} counted</p>
          <p className="mt-2 text-sm leading-relaxed text-white/85">
            {reps > 0 ? "Full extension detected at the bottom of this sample." : ended ? "The sample ended before a full cycle was detected." : "Return to full elbow extension to finish the rep."}
          </p>
          <button type="button" onClick={playSample} disabled={playing} className="mt-4 rounded-lg bg-[#c9ff4a] px-4 py-2 text-sm font-bold text-black disabled:opacity-50">
            {playing ? "Sample playing" : ended ? "Replay sample video" : time > 0 ? "Resume sample video" : "Try sample video"}
          </button>
          {error && <p role="alert" className="mt-3 text-sm text-white">The sample could not play. Try the video controls or reload the page.</p>}
        </div>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-white/70">
        Video by <a className="underline" href="https://commons.wikimedia.org/wiki/File:Half_rack_resistance_exercise_workout.webm">FitnessScape</a>, <a className="underline" href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Two excerpts were joined and muted to show one full cycle. The overlay is prepared for this clip.
      </p>
    </section>
  );
}
