import { freeLearningCopy, premiumExtrasCopy } from './accessComparison';
import { contentPacks } from '../../domain/contentAccess';

test('parents see the same starter limits used by in-activity pack selectors', () => {
  for (const activity of Object.values(contentPacks)) {
    expect(freeLearningCopy).toContain(activity.freeSummary);
    expect(premiumExtrasCopy).toContain(activity.premiumSummary);
  }
  expect(freeLearningCopy).toContain('3 stories, Daily Adventure and celebrations');
  expect(freeLearningCopy).toContain('Draw freely or color 3 animal friends');
  expect(premiumExtrasCopy).not.toContain('Story Quest');
});

test('visible activity and parent copy uses everyday words without internal learning terms', () => {
  const copy = [
    ...Object.values(contentPacks).flatMap(activity => Object.values(activity)),
    ...freeLearningCopy,
    ...premiumExtrasCopy,
  ];
  for (const text of copy) {
    expect(text).not.toMatch(/\b(?:starter|packs?|library|families|AAB|ABB)\b|\bAB patterns\b/i);
  }
  for (const text of freeLearningCopy) expect(text).not.toMatch(/\bPremium\b|\bunlock\b/i);
});
