export const grooveTemplates = [
  [true, false, true, false, true, false, true, false],
  [true, false, false, true, false, false, true, false],
  [false, true, false, true, false, true, false, true],
  [true, false, true, false, false, true, false, false],
  [true, false, false, false, true, false, false, true],
] as const;

export type AnimalGroove = Record<string, boolean[]>;

export function generateAnimalGroove(animals: readonly string[], random: () => number = Math.random): AnimalGroove {
  const groove: AnimalGroove = {};
  animals.forEach((animal, index) => {
    const templateIndex = (Math.floor(random() * grooveTemplates.length) + index) % grooveTemplates.length;
    const template = grooveTemplates[templateIndex];
    const rotateBy = Math.floor(random() * template.length);
    groove[animal] = template.map((_, step) => template[(step - rotateBy + template.length) % template.length]);
  });

  // Give every generated bar a clear downbeat, even when random rotations shift it.
  if (animals.length) groove[animals[0]][0] = true;
  return groove;
}
