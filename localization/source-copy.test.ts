import { getColorShapeFact } from '../data/colorShapeFacts';
import { getStickerFact } from '../data/stickerFacts';
import { privacyPolicyContent } from '../data/privacyPolicy';
import { getSupportedLanguages, translateText, type AppLanguage } from '.';
import { messages } from './messages';
import dynamicCopy from './dynamic-copy.json';

// The scanner is also exercised against synthetic features, so missing source copy
// cannot silently disappear from the coverage check.
const { collectCopy, extractCopy } =
  require('../scripts/localization/source-copy.cjs') as {
    collectCopy: (root?: string) => SourceCopy[];
    extractCopy: (source: string, file?: string) => SourceCopy[];
  };
type SourceCopy = {
  file: string;
  line: number;
  value: string;
  template: boolean;
  segments?: string[];
  contentKey?: string;
  unlocalized?: boolean;
};
const locales = getSupportedLanguages().filter((language) => language !== 'en');
const nativeScript: Partial<Record<AppLanguage, RegExp>> = {
  ur: /[\u0600-\u06ff]/,
  ar: /[\u0600-\u06ff]/,
  ko: /[가-힣]/,
};
const fixtures: Record<string, string[]> = dynamicCopy;

// These two files are the English-only public marketing website, not the app UI.
const marketingFiles = new Set(['app/index.web.tsx']);
// Exact, reasoned exceptions only. Never baseline missing app translations here.
const unchangedCopy: Record<string, string> = {
  'ABC Friends': 'Product name',
  'ABC Friends ·': 'Product name followed by the localized version label',
  'Google Play': 'Store brand name',
  ABC: 'Alphabet learning target',
  abc: 'Lowercase alphabet learning target',
  'ABC Friends Privacy Request': 'Support email subject identifier',
  'M${start} ${y}h${x - start}v1h-${x - start}z':
    'SVG path geometry, not spoken or displayed copy',
};

const privacyUrdu = new Map<string, string>();
function collectPrivacyCopy(value: unknown) {
  if (!value || typeof value !== 'object') return;
  if (
    'en' in value &&
    'ur' in value &&
    typeof value.en === 'string' &&
    typeof value.ur === 'string'
  ) {
    privacyUrdu.set(value.en, value.ur);
  } else Object.values(value).forEach(collectPrivacyCopy);
}
collectPrivacyCopy(privacyPolicyContent);

function localize(entry: SourceCopy, source: string, language: AppLanguage) {
  if (entry.file === 'data/colorShapeFacts.ts' && entry.contentKey)
    return getColorShapeFact(entry.contentKey, language);
  if (entry.file === 'data/stickerFacts.ts' && entry.contentKey)
    return getStickerFact(entry.contentKey, language);
  if (entry.file === 'data/privacyPolicy.ts' && language === 'ur')
    return privacyUrdu.get(source) ?? translateText(source, language);
  return translateText(source, language);
}

function problems(entries: SourceCopy[]) {
  const errors: string[] = [];
  for (const entry of entries) {
    if (marketingFiles.has(entry.file) || unchangedCopy[entry.value]) continue;
    const samples = entry.template ? fixtures[entry.value] : [entry.value];
    if (!samples?.length) {
      errors.push(
        `${entry.file}:${entry.line}: Add dynamic-copy.json samples for ${entry.value}`,
      );
      continue;
    }
    if (entry.segments) {
      const pattern = new RegExp(
        '^' +
          entry.segments
            .map((segment) => segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
            .join('.+?') +
          '$',
      );
      for (const sample of samples) {
        if (!pattern.test(sample))
          errors.push(
            `${entry.file}:${entry.line}: Sample does not match source template: ${sample}`,
          );
      }
    }
    for (const sample of samples) {
      for (const language of locales) {
        const translated = localize(entry, sample, language);
        if (
          !translated?.trim() ||
          translated === sample ||
          !nativeScript[language]?.test(translated)
        ) {
          errors.push(
            `${entry.file}:${entry.line}: Missing ${language}: ${JSON.stringify(sample)}`,
          );
        }
      }
    }
  }
  return errors;
}

describe('source copy translation gate', () => {
  it('covers app UI, content, accessibility, service messages and dynamic templates in all locales', () => {
    const entries = collectCopy();
    expect(problems(entries)).toEqual([]);
    expect(
      entries.filter(
        (entry) => entry.unlocalized && !marketingFiles.has(entry.file),
      ),
    ).toEqual([]);
  });

  it('rejects new feature copy even when nobody adds a translation test for it', () => {
    const entries = extractCopy(`
      const cards = [{ title: 'Brand new feature', subtitle: 'Play something completely new' }];
      const feedback = 'Congratulations on your brand new adventure!';
      const button = <BigButton label="Try a brand new game" accessibilityLabel="Open the brand new game" />;
      const screen = <Text>A completely new instruction</Text>;
      translateText('A brand new alert', language);
    `);
    expect(new Set(entries.map((entry) => entry.value)).size).toBe(7);
    expect(problems(entries)).toHaveLength(7 * locales.length);
  });

  it('requires samples for new dynamic phrases and detects untranslated samples', () => {
    const entries = extractCopy(
      'const title = `A brand new mission for ${child}`;',
    );
    expect(problems(entries)).toEqual([
      expect.stringContaining('Add dynamic-copy.json samples'),
    ]);
    expect(problems(extractCopy('<Text>123</Text>'))).toEqual([]);
  });

  it('detects native text and accessibility paths that bypass translation even for known copy', () => {
    const raw = extractCopy(`
      import { Text as NativeText } from 'react-native';
      const label = <Pressable accessibilityLabel="Language" />;
      const input = <TextInput placeholder="Language" />;
      const text = <NativeText>Language</NativeText>;
    `);
    expect(raw.filter((entry) => entry.unlocalized)).toHaveLength(3);
    const localized = extractCopy(`
      const label = <Pressable accessibilityLabel={translateText('Language', language)} />;
      const mixed = <Pressable accessibilityLabel={locked ? translateText('Language', language) : name} />;
      const text = <Text>Language</Text>;
    `);
    expect(localized.some((entry) => entry.unlocalized)).toBe(false);
    expect(
      problems(extractCopy("const title = 'Lots of brand new fun';")),
    ).toHaveLength(locales.length);
  });

  it('requires complete, nonempty messages with the same placeholders in every locale', () => {
    const placeholders = (text: string) =>
      [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
    for (const [source, translations] of Object.entries(messages)) {
      for (const language of locales) {
        expect(
          translations[language as keyof typeof translations]?.trim(),
        ).toBeTruthy();
        expect(
          placeholders(translations[language as keyof typeof translations]),
        ).toEqual(placeholders(source));
      }
    }
  });
});
