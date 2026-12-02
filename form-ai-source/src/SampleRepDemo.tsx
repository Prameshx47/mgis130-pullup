import { useEffect, useRef, useState } from "react";
import { analyzeSample, elbowAngle, elbowArc, sampleCheckpoints } from "./sampleRep";

export function SampleRepDemo() {
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const [variant, setVariant] = useState<"full" | "incomplete">("full");
  const [slow, setSlow] = useState(false);
  const incomplete = variant === "incomplete";
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const [ended, setEnded] = useState(false);
  const { stage, reps, pose } = analyzeSample(time);
  const angle = Math.round(elbowAngle(pose));
  const color = ended && incomplete ? "#ffb85e" : angle >= 165 ? "#c9ff4a" : "#f2f0e9";
  const { start, ascent, peak, descent, lockout } = sampleCheckpoints;
  const checkpoints = [{ label: "Start hang", time: start }, { label: "Max elevation", time: peak },
    incomplete ? { label: "Clip ends before lockout", time: 3.15 } : { label: "Bottom lockout", time: lockout }];

  function selectSample(next: typeof variant) {
    if (variant === next) return;
    video.current?.pause();
    setVariant(next);
    setPlaying(false);
    setTime(0);
    setEnded(false);
    setError(false);
  }

  function seek(next: number) {
    const player = video.current;
    if (!player || !Number.isFinite(player.duration)) return;
    player.pause();
    player.currentTime = Math.min(player.duration, Math.max(0, next));
    syncVideo();
  }

  function toggleSpeed() {
    const next = !slow;
    setSlow(next);
    if (video.current) video.current.playbackRate = next ? 0.5 : 1;
  }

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
      <div role="group" aria-label="Sample type" className="mt-4 flex flex-wrap gap-2">
        <button type="button" aria-pressed={!incomplete} onClick={() => selectSample("full")} className="rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold aria-pressed:border-[#c9ff4a] aria-pressed:text-[#c9ff4a]">Full rep</button>
        <button type="button" aria-pressed={incomplete} onClick={() => selectSample("incomplete")} className="rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold aria-pressed:border-[#c9ff4a] aria-pressed:text-[#c9ff4a]">Incomplete rep</button>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
          <video
            key={variant}
            ref={video}
            className="block h-full w-full"
            src={`${import.meta.env.BASE_URL}${incomplete ? "pull-up-incomplete.mp4" : "pull-up-sample.mp4"}`}
            aria-label="Edited pull-up sample video with a tracked arm overlay"
            controls
            muted
            playsInline
            preload="metadata"
            onLoadedMetadata={() => { if (video.current) video.current.playbackRate = slow ? 0.5 : 1; }}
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
            <path d={elbowArc(pose)} fill="none" stroke="#000" strokeWidth="4" />
            <path d={elbowArc(pose)} fill="none" stroke={color} strokeWidth="2" />
            <text x={pose.elbow[0] + 17} y={pose.elbow[1] + 4} fill={color} stroke="#000" strokeWidth="2" paintOrder="stroke" fontSize="11" fontWeight="700">{angle}°</text>
            {Object.entries(pose).map(([joint, [x, y]]) => <circle key={joint} cx={x} cy={y} r="3" fill="#c9ff4a" stroke="black" strokeWidth="1" />)}
          </svg>
        </div>
        <div className="rounded-xl border border-white/15 p-4">
          <p className="text-sm font-bold text-white/75">Movement phase</p>
          <p className="mt-1 text-lg font-bold">{stage}</p>
          <p className="mt-2 text-sm text-white/85">Estimated elbow angle <strong>{angle}°</strong></p>
          <p role="status" className="mt-4 text-xl font-bold text-[#c9ff4a]">{reps} {reps === 1 ? "rep" : "reps"} counted</p>
          <p className="mt-2 text-sm leading-relaxed text-white/85">
            {reps > 0 ? "Full extension detected at the bottom of this sample." : ended ? "Incomplete rep. The clip ends before the elbow returns to full extension." : "Return to full elbow extension to finish the rep."}
          </p>
          <button type="button" onClick={playSample} disabled={playing} className="mt-4 rounded-lg bg-[#c9ff4a] px-4 py-2 text-sm font-bold text-black disabled:opacity-50">
            {playing ? "Sample playing" : ended ? "Replay sample video" : time > 0 ? "Resume sample video" : "Try sample video"}
          </button>
          {error && <p role="alert" className="mt-3 text-sm text-white">The sample could not play. Try the video controls or reload the page.</p>}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Playback controls">
        <button type="button" className="rounded-lg border border-white/20 px-3 py-2 text-sm" onClick={() => seek(time - 1 / 30)}>Previous frame</button>
        <button type="button" className="rounded-lg border border-white/20 px-3 py-2 text-sm" onClick={() => playing ? video.current?.pause() : void playSample()}>{playing ? "Pause" : "Play"}</button>
        <button type="button" className="rounded-lg border border-white/20 px-3 py-2 text-sm" onClick={() => seek(time + 1 / 30)}>Next frame</button>
        <button type="button" aria-pressed={slow} className="rounded-lg border border-white/20 px-3 py-2 text-sm" onClick={toggleSpeed}>{slow ? "0.5× speed" : "1× speed"}</button>
      </div>
      <div className="mt-5 border-t border-white/15 pt-4">
        <h4 className="font-bold">Rep timeline</h4>
        <div className="mt-2 flex flex-wrap gap-2">
          {checkpoints.map((checkpoint) => (
            <button key={checkpoint.label} type="button" onClick={() => seek(checkpoint.time)}
              className="rounded-lg border border-white/20 px-3 py-2 text-sm hover:border-[#c9ff4a]">
              {checkpoint.label} · {checkpoint.time.toFixed(2)}s
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-white/75">
          Estimated ascent {(peak - ascent).toFixed(1)}s · {incomplete ? "Descent cut short" : `descent ${(lockout - descent).toFixed(1)}s`}
        </p>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-white/70">
        Video by <a className="underline" href="https://commons.wikimedia.org/wiki/File:Half_rack_resistance_exercise_workout.webm">FitnessScape</a>, <a className="underline" href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Two excerpts were joined and muted to show one full cycle. The incomplete sample is the same clip cut before lockout. Angles are estimates from hand-marked points.
      </p>
    </section>
  );
}
