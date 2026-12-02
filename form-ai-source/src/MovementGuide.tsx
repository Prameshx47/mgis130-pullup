import { useEffect, useState } from "react";

const poses = {
  hang: { head: [108, 69], body: "M108 79V112L105 139L105 160 M108 112L113 139L113 160 M108 83L90 70L84 26 M108 83L126 70L132 26", focus: [108, 83] },
  active: { head: [108, 61], body: "M108 71V104L105 131L105 152 M108 104L113 131L113 152 M108 76L90 59L84 26 M108 76L126 59L132 26", focus: [108, 76] },
  rising: { head: [108, 39], body: "M108 49V87L105 113L105 134 M108 87L113 113L113 134 M108 52L86 62L84 26 M108 52L130 62L132 26", focus: [130, 62] },
  top: { head: [108, 15], body: "M108 25V64L105 90L105 112 M108 64L113 90L113 112 M108 31L87 54L84 26 M108 31L129 54L132 26", focus: [108, 31] },
  rowStart: { head: [89, 91], body: "M98 98L134 121L178 147L188 147 M105 102L94 70L88 36 M109 106L111 71L107 36", focus: [134, 121] },
  rowTop: { head: [76, 45], body: "M83 51L128 89L178 147L188 147 M91 58L72 79L88 36 M95 61L105 81L107 36", focus: [91, 58] },
  hollowLeft: { head: [75, 112], body: "M85 118Q116 147 132 138L171 106L185 96 M91 125L71 108L52 95", focus: [116, 139] },
  hollowRight: { head: [78, 89], body: "M86 96Q109 138 132 140L175 128L189 123 M91 104L74 86L57 73", focus: [116, 135] },
};

type Pose = keyof typeof poses;
type Step = { pose: Pose; title: string; cue: string };

const hang: Step = { pose: "hang", title: "Set your grip", cue: "Hold the bar with your hands just outside shoulder width. Let your elbows straighten and keep your legs quiet." };
const active: Step = { pose: "active", title: "Set your shoulders", cue: "Draw your shoulders slightly down away from your ears. Keep your elbows straight and brace your torso." };
const rise: Step = { pose: "rising", title: "Pull your elbows down", cue: "Bring your chest up toward the bar by driving your elbows down. Keep your legs from swinging." };
const top: Step = { pose: "top", title: "Clear the bar", cue: "Bring your chin above the bar while keeping your neck neutral." };
const lower: Step = { pose: "active", title: "Lower under control", cue: "Reverse the movement slowly. Finish with straight elbows and a stable body." };
const strict = [hang, active, rise, top, lower, hang];

export const movementGuides = {
  scapular: {
    title: "Scapular pulls", focus: "Shoulder blades and upper back",
    steps: [hang, active, { pose: "hang", title: "Return slowly", cue: "Let your shoulders rise back to the starting position while keeping your elbows straight." }],
  },
  hangs: {
    title: "Active hangs", focus: "Grip, shoulders, and core",
    steps: [hang, { ...active, title: "Hold the active hang", cue: "Hold your shoulders slightly down. Keep your elbows straight and breathe steadily." }, { pose: "hang", title: "Finish the hold", cue: "Relax the shoulder position under control and step down onto your platform." }],
  },
  negatives: {
    title: "Slow negatives", focus: "Elbows, upper back, and the lowering phase",
    steps: [{ ...top, title: "Start at the top", cue: "Use a sturdy platform to get your chin above the bar. Take your weight through both hands." }, { ...rise, title: "Lower slowly", cue: "Gradually straighten your elbows as you descend. Keep your body steady." }, hang],
  },
  strict: { title: "Strict pull-ups", focus: "Grip, shoulders, elbows, and core", steps: strict },
  hollow: {
    title: "Hollow rocks", focus: "Abdominals and lower-back position",
    steps: [
      { pose: "hollowLeft", title: "Set a rounded shape", cue: "Lie on your back, tuck your ribs, and keep your lower back against the floor. Bend your knees if needed." },
      { pose: "hollowRight", title: "Rock toward your feet", cue: "Rock gently as one unit. Keep the shape through your torso and avoid kicking." },
      { pose: "hollowLeft", title: "Rock back smoothly", cue: "Roll back gently without arching your lower back. Keep your head and neck relaxed." },
    ],
  },
  paused: {
    title: "Paused pull-ups", focus: "Upper back, elbows, and the top position",
    steps: [hang, active, rise, { ...top, title: "Pause at the top", cue: "Hold briefly with your chin above the bar, then lower without swinging." }, lower, hang],
  },
  rows: {
    title: "Chest-to-bar rows", focus: "Upper back and elbows",
    steps: [
      { pose: "rowStart", title: "Set up under a low bar", cue: "Grip a securely supported low bar. Keep your feet planted and form a straight line from shoulders to heels." },
      { pose: "rowTop", title: "Pull your chest toward the bar", cue: "Drive your elbows back while keeping your hips in line with your shoulders and heels." },
      { pose: "rowStart", title: "Lower smoothly", cue: "Extend your arms under control while keeping your torso braced." },
    ],
  },
} satisfies Record<string, { title: string; focus: string; steps: Step[] }>;

export type Movement = keyof typeof movementGuides;

const phases = [
  { label: "Grip", start: 0 },
  { label: "Tension", start: 1 },
  { label: "Drive", start: 2 },
  { label: "Descent", start: 4 },
];

export function MovementGuide({ movement, featured = false, onPhaseChange }: {
  movement: Movement;
  featured?: boolean;
  onPhaseChange?: (phase: number) => void;
}) {
  const { steps, title, focus } = movementGuides[movement];
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const [showError, setShowError] = useState(false);
  const step = steps[index];
  const pose = poses[step.pose];
  const kicking = showError && (step.pose === "rising" || step.pose === "top");
  const kickPoses = {
    rising: "M108 49V87L95 113L74 134 M108 87L102 113L84 134 M108 52L86 62L84 26 M108 52L130 62L132 26",
    top: "M108 25V64L95 90L74 112 M108 64L102 90L84 112 M108 31L87 54L84 26 M108 31L129 54L132 26",
  };
  const body = showError && (step.pose === "rising" || step.pose === "top") ? kickPoses[step.pose] : pose.body;
  const currentPhase = phases.filter(({ start }) => start <= index).length - 1;
  const floor = movement === "hollow" || movement === "rows";
  const bar = movement !== "hollow";

  useEffect(() => {
    onPhaseChange?.(currentPhase);
  }, [currentPhase, onPhaseChange]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (index === steps.length - 1) setPlaying(false);
      else setIndex(index + 1);
    }, slow ? 4800 : 2400);
    return () => window.clearTimeout(timer);
  }, [playing, index, steps.length, slow]);

  function togglePlayback() {
    if (!playing && index === steps.length - 1) setIndex(0);
    setPlaying(!playing);
  }

  function moveTo(next: number) {
    setPlaying(false);
    setIndex(next);
  }

  const buttonClass = "rounded-lg border border-white/20 px-3 py-2 font-semibold hover:border-white/60 disabled:opacity-40";

  return (
    <div className="mt-3 grid gap-4 rounded-xl bg-black/30 p-3 sm:p-4">
      {featured && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Form comparison">
          <button type="button" className={buttonClass} aria-pressed={!showError} onClick={() => { setShowError(false); moveTo(0); }}>Correct form</button>
          <button type="button" className={buttonClass} aria-pressed={showError} onClick={() => { setShowError(true); moveTo(2); }}>Common error: leg kick</button>
        </div>
      )}
      <svg viewBox="0 0 216 174" role="img" aria-label={`${title}: ${step.title}`} className={`mx-auto w-full rounded-xl bg-black/35 ${featured ? "h-56 sm:h-80" : "h-44 max-w-64"}`}>
        {floor && <path d="M25 149H194" stroke="#777" strokeWidth="2" strokeDasharray="5 4" />}
        {bar && <path d={movement === "rows" ? "M65 35H128" : "M57 25H159"} stroke="#aaa" strokeWidth="4" strokeLinecap="round" />}
        <circle cx={kicking ? 85 : pose.focus[0]} cy={kicking ? 120 : pose.focus[1]} r="13" className={slow ? "motion-safe:transition-all motion-safe:duration-1000" : "motion-safe:transition-all motion-safe:duration-500"} fill={kicking ? "#ff835f" : "#c9ff4a"} fillOpacity=".24" stroke={kicking ? "#ff835f" : "#c9ff4a"} strokeWidth="1.5" />
        <path d={body} style={{ d: `path("${body}")` }} className={slow ? "motion-safe:transition-all motion-safe:duration-1000" : "motion-safe:transition-all motion-safe:duration-500"} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={pose.head[0]} cy={pose.head[1]} r="8" className={slow ? "motion-safe:transition-all motion-safe:duration-1000" : "motion-safe:transition-all motion-safe:duration-500"} fill="#f2f0e9" />
      </svg>
      {featured && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Pull-up phases">
          {phases.map(({ label, start }, phase) => (
            <button type="button" key={label} aria-current={phase === currentPhase ? "step" : undefined} onClick={() => moveTo(start)}
              className={`rounded-lg border px-3 py-2 text-sm font-semibold ${phase === currentPhase ? "border-[#c9ff4a] bg-[#c9ff4a] text-black" : "border-white/25 text-white hover:border-white/60"}`}>
              {label}
            </button>
          ))}
        </div>
      )}
      {featured && (
        <progress
          aria-label="Animation progress"
          aria-valuetext={`Step ${index + 1} of ${steps.length}`}
          value={index + 1}
          max={steps.length}
          className="h-1.5 w-full overflow-hidden rounded-full bg-white/15 accent-[#c9ff4a]"
        />
      )}
      <div aria-live={playing ? "off" : "polite"}>
        <p className="text-xs font-semibold text-[#c9ff4a]">Step {index + 1} of {steps.length} · {focus}</p>
        <p className="mt-1 font-bold">{kicking ? "Watch for a leg kick" : step.title}</p>
        <p className="mt-1 leading-relaxed text-white/75">{kicking ? "Kicking shifts the legs forward to create momentum. Keep your legs quiet and let your upper body do the work." : step.cue}</p>
      </div>
      <div className="flex flex-wrap gap-2" aria-label={`${title} animation controls`}>
        <button type="button" className={buttonClass} disabled={index === 0} onClick={() => moveTo(index - 1)}>Previous</button>
        <button type="button" className={`${buttonClass} bg-[#c9ff4a] text-black`} onClick={togglePlayback}>{playing ? "Pause" : "Play animation"}</button>
        <button type="button" className={buttonClass} disabled={index === steps.length - 1} onClick={() => moveTo(index + 1)}>Next</button>
        {featured && <button type="button" className={buttonClass} aria-pressed={slow} onClick={() => setSlow((current) => !current)}>{slow ? "0.5× speed" : "1× speed"}</button>}
      </div>
    </div>
  );
}
