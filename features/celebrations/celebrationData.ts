export const celebrationScenes = [
  {
    id: 'birthday',
    title: 'Birthday party!',
    subtitle: 'Make a wish and celebrate together!',
    emoji: '🎂',
    color: '#FFF0C5',
    animals: ['Lion', 'Panda', 'Monkey', 'Giraffe'],
    decorations: ['🎈', '🎁', '✨', '🎊'],
    cheer: 'Happy birthday! Make a wish!',
  },
  {
    id: 'friendship',
    title: 'Friends forever!',
    subtitle: 'Every day is better with friends.',
    emoji: '💛',
    color: '#DDF4E8',
    animals: ['Elephant', 'Rabbit', 'Cat', 'Koala'],
    decorations: ['💐', '💖', '⭐', '🎈'],
    cheer: 'Yay for wonderful friends!',
  },
  {
    id: 'great-job',
    title: 'You did amazing!',
    subtitle: 'Let’s cheer for our little star!',
    emoji: '🏆',
    color: '#DDF4FF',
    animals: ['Zebra', 'Frog', 'Bear', 'Owl'],
    decorations: ['🌟', '🎉', '🏅', '✨'],
    cheer: 'Hooray! You did it!',
  },
] as const;

export type CelebrationScene = (typeof celebrationScenes)[number];

export type ConfettiParticle = {
  dx: number;
  dy: number;
  rotate: number;
  color: string;
  width: number;
  height: number;
};

export function createConfettiBurst(): ConfettiParticle[] {
  const colors = ['#FF5C8A', '#FFD34F', '#62C5ED', '#6DCB8B', '#A98AEF', '#FF9956'];
  return Array.from({ length: 28 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 55 + Math.random() * 115;
    return {
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance,
      rotate: Math.round(Math.random() * 540 - 270),
      color: colors[Math.floor(Math.random() * colors.length)],
      width: 6 + Math.random() * 6,
      height: 9 + Math.random() * 8,
    };
  });
}
