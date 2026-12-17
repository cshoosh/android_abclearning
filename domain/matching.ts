import { animals } from '../data/content';
import { shuffled } from '../data/playActivities';
import { translateLearningWord, type AppLanguage } from '../localization';
import { contentPool, FREE_ANIMAL_COUNT } from './contentAccess';

export function createMatchingChoices(animalName: string, targetLetter: string, language: AppLanguage, fullContent: boolean) {
  const pool = contentPool(animals, fullContent, FREE_ANIMAL_COUNT);
  const answer = pool.find(animal => animal.name === animalName);
  if (!answer) return [];
  const labelFor = (name: string) => language === 'ur' ? translateLearningWord(name, language) : name;
  const distractors = shuffled(pool.filter(animal => animal.name !== animalName && labelFor(animal.name)[0] !== targetLetter)).slice(0, 3);
  return shuffled([answer, ...distractors]).map(animal => ({ id: animal.name, name: animal.name, label: labelFor(animal.name), emoji: animal.emoji }));
}
