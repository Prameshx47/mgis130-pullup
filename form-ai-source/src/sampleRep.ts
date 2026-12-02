export type Point = readonly [number, number];
export type Pose = { shoulder: Point; elbow: Point; wrist: Point; hip: Point };
export type Stage = "Waiting for hang" | "Dead hang" | "Ascending" | "Top hold" | "Descending" | "Rep complete";

// Hand-marked landmarks at quarter-second intervals, in the clip's 320 × 180 coordinate space.
const frames = [
  [149, 98, 160, 66, 145, 150], [151, 101, 162, 65, 147, 155],
  [151, 101, 163, 65, 147, 154], [148, 93, 169, 65, 145, 149],
  [150, 82, 172, 62, 147, 136], [145, 69, 175, 65, 147, 115],
  [144, 66, 174, 64, 146, 111], [145, 59, 172, 63, 147, 102],
  [147, 61, 174, 65, 148, 107], [148, 69, 174, 65, 147, 118],
  [150, 76, 174, 67, 148, 125], [152, 83, 174, 65, 148, 134],
  [150, 91, 171, 66, 146, 143], [149, 96, 166, 66, 146, 148],
  [149, 99, 162, 66, 145, 153], [149, 101, 161, 66, 145, 154],
];

export function poseAt(time: number): Pose {
  const frame = Math.min(Math.max(time * 4, 0), frames.length - 1);
  const index = Math.floor(frame);
  const next = frames[Math.min(index + 1, frames.length - 1)];
  const [sx, sy, ex, ey, hx, hy] = frames[index].map((value, i) => value + (next[i] - value) * (frame - index));
  return { shoulder: [sx, sy], elbow: [ex, ey], wrist: [168, 33], hip: [hx, hy] };
}

export function elbowAngle({ shoulder, elbow, wrist }: Pose): number {
  const upper = Math.atan2(shoulder[1] - elbow[1], shoulder[0] - elbow[0]);
  const lower = Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]);
  const angle = Math.abs(upper - lower) * 180 / Math.PI;
  return Math.min(angle, 360 - angle);
}

export function advanceRep(stage: Stage, pose: Pose): Stage {
  const height = pose.shoulder[1];
  const extension = elbowAngle(pose);
  const bottom = height >= 94 && extension >= 165;
  switch (stage) {
    case "Waiting for hang": return bottom ? "Dead hang" : stage;
    case "Dead hang": return height < 88 ? "Ascending" : stage;
    case "Ascending": return height <= 70 && extension <= 110 ? "Top hold" : bottom ? "Dead hang" : stage;
    case "Top hold": return height > 75 ? "Descending" : stage;
    case "Descending": return bottom ? "Rep complete" : stage;
    case "Rep complete": return height < 88 ? "Ascending" : stage;
  }
}

export function analyzeSample(time: number) {
  let stage: Stage = "Waiting for hang";
  let reps = 0;
  // Media playback can round a seek timestamp down to the previous microsecond.
  const lastFrame = Math.floor(Math.min(time + 0.000001, 4.05) * 30);
  for (let frame = 0; frame <= lastFrame; frame++) {
    const next = advanceRep(stage, poseAt(frame / 30));
    if (next === "Rep complete" && stage !== next) reps++;
    stage = next;
  }
  return { stage, reps, pose: poseAt(time) };
}

// Derive the phase markers using the same state transitions as playback.
export const sampleCheckpoints = (() => {
  const peak = frames.reduce((highest, frame, index) => frame[1] < frames[highest][1] ? index : highest, 0) / 4;
  const first = (stage: Stage) =>
    Array.from({ length: 123 }, (_, frame) => frame / 30)
      .find((time) => analyzeSample(time).stage === stage) ?? 0;
  return {
    start: first("Dead hang"),
    ascent: first("Ascending"),
    peak,
    descent: first("Descending"),
    lockout: first("Rep complete"),
  };
})();

export function elbowArc({ shoulder, elbow, wrist }: Pose) {
  const radius = 12;
  const start = Math.atan2(shoulder[1] - elbow[1], shoulder[0] - elbow[0]);
  const end = Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]);
  const sweep = (end - start + 2 * Math.PI) % (2 * Math.PI) <= Math.PI ? 1 : 0;
  const point = (angle: number) => [elbow[0] + radius * Math.cos(angle), elbow[1] + radius * Math.sin(angle)];
  return `M ${point(start).join(" ")} A ${radius} ${radius} 0 0 ${sweep} ${point(end).join(" ")}`;
}
