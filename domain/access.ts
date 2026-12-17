import { miniGames } from './miniGames';
import { FREE_LETTER_COUNT, FREE_ANIMAL_COUNT } from './contentAccess';
export { FREE_LETTER_COUNT } from './contentAccess';
export function canAccessLetter(index: number, premium: boolean): boolean { return premium || index < FREE_LETTER_COUNT; }
export function canAccessAnimal(index: number, premium: boolean): boolean { return premium || index < FREE_ANIMAL_COUNT; }
export function canAccessMiniGame(index: number, _premium: boolean): boolean { const game = miniGames[index]; return Boolean(game); }
export function gridColumns(width: number): number { return width >= 800 ? 4 : width >= 600 ? 3 : 2; }
export function hasEarnedSticker(stickers: readonly string[], animal: string): boolean { return stickers.includes(animal); }
export function holdOpensParentGate(durationMs: number): boolean { return durationMs >= 3000; }
