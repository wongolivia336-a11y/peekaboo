// A cel number refers to a drawing. "at" is the first frame to expose it.
// Points on the transparent 448px sheets are registered against the 1448px set.
export type Point = readonly [number, number];
type Cue = readonly [at: number, cel: number, pin: Point, target: Point];
export type Exposure = { cel: number; x: number; y: number; scale: number; target: Point };

const curb: Point = [931, 960];
const grip: Point = [1130, 529];
const toe: Point = [1127, 743];
const branch: Point = [1156, 462];
const sandal: Point = [920, 828];
const farSandal: Point = [1149, 654];

// The child tests the branch, waits, loads one foot and pulls again.
// End on engagement. The missing swing over the branch occurs across the cut.
export const climb: Cue[] = [
  [0, 1, [146, 446], curb], [43, 2, [146, 446], curb],
  [51, 3, [145, 446], curb], [55, 4, [145, 446], curb],
  [60, 5, [140, 429], curb], [67, 6, [138, 446], curb],
  [82, 7, [141, 446], curb],
  [101, 9, [308, 100], grip], [104, 10, [308, 109], grip],
  [108, 11, [305, 117], grip], [113, 14, [301, 105], grip],
  [118, 15, [300, 108], grip], [124, 16, [298, 102], grip],
  [138, 19, [300, 93], grip], [142, 20, [295, 74], grip],
  [149, 25, [300, 295], toe], [157, 26, [289, 279], toe],
  [163, 27, [290, 270], toe], [170, 28, [292, 251], toe],
  [194, 29, [320, 38], branch], [201, 30, [317, 51], branch],
  [208, 31, [315, 77], branch], [215, 32, [317, 22], branch],
  [219, 33, [331, 87], branch], [225, 34, [341, 102], branch],
  [235, 35, [342, 155], branch],
];

// Use the foot (not the centre of the cel). The hand switches sides on #6.
// Keep this search on one side. Hold the gaze across the cut to SH05.
export const look: Cue[] = [
  [0, 1, [339, 446], sandal], [72, 2, [250, 446], sandal],
  [90, 3, [251, 446], sandal], [153, 4, [176, 446], sandal],
  [165, 5, [270, 446], sandal], [237, 4, [176, 446], sandal],
  [246, 3, [251, 446], sandal],
];
export const lookThrough: Cue[] = [
  [0, 3, [251, 446], farSandal], [268, 2, [250, 446], farSandal],
  [294, 1, [339, 446], farSandal],
];

export function expose(sheet: readonly Cue[], frame: number, scale: number): Exposure {
  let i = sheet.length - 1;
  while (i > 0 && sheet[i]![0] > frame) i--;
  const [, cel, pin, target] = sheet[i]!;
  return { cel, x: target[0] - pin[0] * scale, y: target[1] - pin[1] * scale, scale, target };
}
