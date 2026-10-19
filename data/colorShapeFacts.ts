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

const koreanColorShapeFacts: Record<string, string> = {
  Red: '빨간색은 주의를 끌기 위해 표지판이나 신호등에 자주 쓰여요.',
  Blue: '햇빛이 공기 중에 퍼지기 때문에 하늘이 파랗게 보일 수 있어요.',
  Yellow: '해바라기는 자라면서 밝은 꽃 얼굴을 해 쪽으로 돌려요.',
  Green: '엽록소는 많은 식물의 잎을 초록색으로 보이게 하고 햇빛으로 양분을 만들도록 도와줘요.',
  Orange: '많은 색상환에서 주황색은 빨간색과 노란색 사이에 있어요.',
  Purple: '빨간색 물감과 파란색 물감을 섞으면 보라색이 돼요.',
  Pink: '빨간색 물감에 흰색을 섞으면 더 연한 분홍색이 돼요.',
  Circle: '원에는 모서리가 없어요.',
  Square: '정사각형은 네 변의 길이가 같고 모서리가 네 개예요.',
  Triangle: '삼각형은 곧은 변이 세 개, 모서리가 세 개예요.',
  Star: '뾰족한 끝이 다섯 개인 별에는 꼭짓점이 다섯 개 있어요.',
  Rectangle: '직사각형은 모서리가 네 개이고 길이가 같은 변이 두 쌍 있어요.',
  Heart: '사람들은 사랑과 친절을 나타낼 때 하트 모양을 자주 사용해요.',
};

const arabicColorShapeFacts: Record<string, string> = {
  Red: 'يُستخدم اللون الأحمر كثيرًا في لافتات التوقف وإشارات المرور لجذب الانتباه.',
  Blue: 'قد تبدو السماء زرقاء لأن ضوء الشمس ينتشر في الهواء.',
  Yellow: 'تتجه أزهار دوّار الشمس الصغيرة نحو الشمس أثناء نموها.',
  Green: 'يساعد الكلوروفيل أوراق النباتات على اكتساب اللون الأخضر وصنع غذائها من ضوء الشمس.',
  Orange: 'يقع اللون البرتقالي بين الأحمر والأصفر في كثير من دوائر الألوان.',
  Purple: 'اخلط اللونين الأحمر والأزرق لتحصل على اللون البنفسجي.',
  Pink: 'أضف اللون الأبيض إلى الأحمر لتحصل على درجة وردية أفتح.',
  Circle: 'ليس للدائرة زوايا.', Square: 'للمربع أربعة أضلاع متساوية وأربع زوايا.',
  Triangle: 'للمثلث ثلاثة أضلاع مستقيمة وثلاث زوايا.', Star: 'للنجمة الخماسية خمسة رؤوس.',
  Rectangle: 'للمستطيل أربع زوايا وزوجان من الأضلاع المتساوية.', Heart: 'يستخدم الناس شكل القلب كثيرًا للتعبير عن الحب واللطف.',
};

export function getColorShapeFact(name: string, language: AppLanguage): string {
  const fact = colorShapeFacts[name];
  if (language === 'ar') return arabicColorShapeFacts[name] ?? fact?.en ?? '';
  if (language === 'ko') return koreanColorShapeFacts[name] ?? fact?.en ?? '';
  return fact ? (language === 'ur' ? fact.ur : fact.en) : '';
}
