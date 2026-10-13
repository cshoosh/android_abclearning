import type { AppLanguage } from '../localization';

const colorShapeFacts: Record<string, { en: string; ur: string }> = {
  Red: {
    en: 'Red is often used on stop signs and traffic lights to catch our attention.',
    ur: 'سرخ رنگ اکثر اشاروں اور ٹریفک لائٹس پر توجہ دلانے کے لیے استعمال ہوتا ہے۔',
  },
  Blue: {
    en: 'The sky can look blue because sunlight spreads through the air.',
    ur: 'ہوا میں سورج کی روشنی پھیلنے کی وجہ سے آسمان نیلا دکھائی دے سکتا ہے۔',
  },
  Yellow: {
    en: 'Young sunflowers turn their bright faces toward the sun as they grow.',
    ur: 'چھوٹے سورج مکھی کے پھول بڑھتے ہوئے اپنا روشن رخ سورج کی طرف کرتے ہیں۔',
  },
  Green: {
    en: 'Chlorophyll helps many plant leaves look green and use sunlight to make food.',
    ur: 'کلوروفل پودوں کے پتوں کو سبز دکھاتا ہے اور انہیں دھوپ سے غذا بنانے میں مدد دیتا ہے۔',
  },
  Orange: {
    en: 'On many color wheels, orange sits between red and yellow.',
    ur: 'رنگوں کے کئی دائروں میں نارنجی، سرخ اور پیلے رنگ کے درمیان ہوتا ہے۔',
  },
  Purple: {
    en: 'Mix red and blue paint to make purple.',
    ur: 'سرخ اور نیلا رنگ ملانے سے جامنی رنگ بنتا ہے۔',
  },
  Pink: {
    en: 'Mix red paint with white to make a lighter pink.',
    ur: 'سرخ رنگ میں سفید ملانے سے ہلکا گلابی رنگ بنتا ہے۔',
  },
  Circle: {
    en: 'A circle has no corners.',
    ur: 'دائرے کا کوئی کونہ نہیں ہوتا۔',
  },
  Square: {
    en: 'A square has four equal sides and four corners.',
    ur: 'مربع کی چار برابر اطراف اور چار کونے ہوتے ہیں۔',
  },
  Triangle: {
    en: 'A triangle has three straight sides and three corners.',
    ur: 'تکون کی تین سیدھی اطراف اور تین کونے ہوتے ہیں۔',
  },
  Star: {
    en: 'A five-pointed star has five tips.',
    ur: 'پانچ نوکوں والے ستارے کی پانچ نوکیں ہوتی ہیں۔',
  },
  Rectangle: {
    en: 'A rectangle has four corners and two pairs of equal sides.',
    ur: 'مستطیل کے چار کونے اور دو جوڑے برابر اطراف ہوتے ہیں۔',
  },
  Heart: {
    en: 'People often use a heart shape to show love and kindness.',
    ur: 'لوگ محبت اور مہربانی دکھانے کے لیے دل کی شکل استعمال کرتے ہیں۔',
  },
};

export function getColorShapeFact(name: string, language: AppLanguage): string {
  return colorShapeFacts[name]?.[language] ?? '';
}
