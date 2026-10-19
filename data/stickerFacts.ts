import type { AppLanguage } from '../localization';

const stickerFacts: Record<string, { en: string; ur: string }> = {
  Alligator: { en: 'Alligators use their strong tails to swim.', ur: 'الیگیٹر اپنی مضبوط دم سے تیرتا ہے۔' },
  Bear: { en: 'Bears have a very good sense of smell.', ur: 'ریچھ کی سونگھنے کی حس بہت تیز ہوتی ہے۔' },
  Cat: { en: 'A happy cat may purr softly.', ur: 'خوش بلی آہستہ سے خرخراتی ہے۔' },
  Dog: { en: 'Dogs use their noses to explore the world.', ur: 'کتا اپنی ناک سے دنیا کو پہچانتا ہے۔' },
  Elephant: { en: 'An elephant uses its trunk to pick things up.', ur: 'ہاتھی اپنی سونڈ سے چیزیں اٹھاتا ہے۔' },
  Frog: { en: 'Many frogs begin life as tadpoles in water.', ur: 'بہت سے مینڈک اپنی زندگی پانی میں ٹیڈپول بن کر شروع کرتے ہیں۔' },
  Giraffe: { en: 'A giraffe uses its long neck to reach tall leaves.', ur: 'زرافہ اپنی لمبی گردن سے اونچے پتے کھاتا ہے۔' },
  Hippo: { en: 'Hippos spend lots of time in the water.', ur: 'دریائی گھوڑا کافی وقت پانی میں گزارتا ہے۔' },
  Iguana: { en: 'Iguanas like to warm up in the sunshine.', ur: 'آئیگوانا دھوپ میں اپنے جسم کو گرم کرنا پسند کرتا ہے۔' },
  Jaguar: { en: 'A jaguar’s spots help it blend into the forest.', ur: 'جیگوار کے دھبے اسے جنگل میں چھپنے میں مدد دیتے ہیں۔' },
  Koala: { en: 'Koalas eat eucalyptus leaves.', ur: 'کوآلا یوکلپٹس کے پتے کھاتا ہے۔' },
  Lion: { en: 'A lion’s big mane frames its face.', ur: 'شیر کی بڑی ایال اس کے چہرے کے گرد ہوتی ہے۔' },
  Monkey: { en: 'Many monkeys use their hands to climb trees.', ur: 'بہت سے بندر ہاتھوں سے درختوں پر چڑھتے ہیں۔' },
  Newt: { en: 'Newts are small animals that can live in water and on land.', ur: 'نیوٹ چھوٹا جانور ہے جو پانی اور خشکی دونوں پر رہ سکتا ہے۔' },
  Owl: { en: 'An owl can turn its head to look around.', ur: 'الو اردگرد دیکھنے کے لیے اپنا سر گھما سکتا ہے۔' },
  Panda: { en: 'Giant pandas love munching on bamboo.', ur: 'جائنٹ پانڈا بانس چبانا پسند کرتا ہے۔' },
  Quail: { en: 'Quails are small birds that make their nests on the ground.', ur: 'بٹیر چھوٹا پرندہ ہے جو زمین پر گھونسلا بناتا ہے۔' },
  Rabbit: { en: 'A rabbit’s long ears help it hear quiet sounds.', ur: 'خرگوش کے لمبے کان ہلکی آوازیں سننے میں مدد دیتے ہیں۔' },
  Snake: { en: 'Snakes move by slithering along the ground.', ur: 'سانپ زمین پر بل کھا کر چلتا ہے۔' },
  Turtle: { en: 'A turtle’s shell helps protect its body.', ur: 'کچھوے کا خول اس کے جسم کی حفاظت کرتا ہے۔' },
  Unicorn: { en: 'Unicorns are magical creatures from stories.', ur: 'یونیکورن کہانیوں کی ایک جادوئی مخلوق ہے۔' },
  Vulture: { en: 'Vultures help nature by cleaning up animal remains.', ur: 'گدھ جانوروں کی باقیات صاف کرکے قدرت کی مدد کرتا ہے۔' },
  Whale: { en: 'Whales breathe air and come to the surface for a breath.', ur: 'وہیل ہوا میں سانس لیتی ہے اور سانس لینے کے لیے پانی کی سطح پر آتی ہے۔' },
  'X-ray fish': { en: 'The X-ray tetra is a tiny fish with a see-through body.', ur: 'ایکس رے ٹیٹرا چھوٹی مچھلی ہے جس کا جسم شفاف ہوتا ہے۔' },
  Yak: { en: 'A yak’s thick coat keeps it warm in the mountains.', ur: 'یاک کی گھنی کھال اسے پہاڑوں میں گرم رکھتی ہے۔' },
  Zebra: { en: 'Every zebra has its own pattern of stripes.', ur: 'ہر زیبرا کی دھاریوں کا انداز الگ ہوتا ہے۔' },
};

const koreanStickerFacts: Record<string, string> = {
  Alligator: '앨리게이터는 튼튼한 꼬리로 헤엄쳐요.', Bear: '곰은 냄새를 아주 잘 맡아요.', Cat: '기분 좋은 고양이는 조용히 가르랑거릴 수 있어요.',
  Dog: '개는 코를 사용해 세상을 탐험해요.', Elephant: '코끼리는 코로 물건을 집어 올려요.', Frog: '많은 개구리는 물속의 올챙이로 태어나요.',
  Giraffe: '기린은 긴 목을 뻗어 높은 곳의 잎을 먹어요.', Hippo: '하마는 물속에서 많은 시간을 보내요.', Iguana: '이구아나는 햇볕을 쬐며 몸을 따뜻하게 해요.',
  Jaguar: '재규어의 점박이 무늬는 숲에서 몸을 숨기는 데 도움이 돼요.', Koala: '코알라는 유칼립투스 잎을 먹어요.', Lion: '사자의 커다란 갈기가 얼굴을 둘러싸고 있어요.',
  Monkey: '많은 원숭이는 손으로 나무를 타요.', Newt: '도롱뇽은 물과 땅에서 살 수 있는 작은 동물이에요.', Owl: '부엉이는 주변을 보려고 머리를 돌릴 수 있어요.',
  Panda: '자이언트판다는 대나무를 맛있게 먹어요.', Quail: '메추라기는 땅에 둥지를 만드는 작은 새예요.', Rabbit: '토끼의 긴 귀는 작은 소리도 듣도록 도와줘요.',
  Snake: '뱀은 땅을 미끄러지듯 움직여요.', Turtle: '거북이의 등껍질은 몸을 보호해 줘요.', Unicorn: '유니콘은 이야기 속에 나오는 마법의 동물이에요.',
  Vulture: '독수리는 동물의 사체를 치워 자연을 깨끗하게 해요.', Whale: '고래는 공기로 숨 쉬며 숨을 쉬려고 수면 위로 올라와요.',
  'X-ray fish': '엑스레이테트라는 몸이 비치는 아주 작은 물고기예요.', Yak: '야크의 두꺼운 털은 산에서 몸을 따뜻하게 해 줘요.', Zebra: '얼룩말은 저마다 다른 줄무늬를 가지고 있어요.',
};

const arabicStickerFacts: Record<string, string> = {
  Alligator: 'يستخدم التمساح ذيله القوي للسباحة.', Bear: 'تتمتع الدببة بحاسة شم قوية جدًا.', Cat: 'قد تخرخر القطة بهدوء عندما تكون سعيدة.',
  Dog: 'يستكشف الكلب العالم باستخدام أنفه.', Elephant: 'يستخدم الفيل خرطومه لالتقاط الأشياء.', Frog: 'تبدأ حياة كثير من الضفادع كشراغيف في الماء.',
  Giraffe: 'تستخدم الزرافة رقبتها الطويلة للوصول إلى الأوراق العالية.', Hippo: 'تقضي أفراس النهر وقتًا طويلًا في الماء.', Iguana: 'تحب الإغوانا تدفئة جسمها تحت أشعة الشمس.',
  Jaguar: 'تساعد البقع اليغور على الاختباء بين أشجار الغابة.', Koala: 'تأكل الكوالا أوراق الكافور.', Lion: 'يحيط عرف الأسد الكبير بوجهه.',
  Monkey: 'تستخدم قرود كثيرة أيديها لتتسلق الأشجار.', Newt: 'السمندل حيوان صغير يستطيع العيش في الماء وعلى اليابسة.', Owl: 'تدير البومة رأسها لتنظر حولها.',
  Panda: 'تحب الباندا العملاقة قضم الخيزران.', Quail: 'طائر السمان صغير ويبني عشه على الأرض.', Rabbit: 'تساعد أذنا الأرنب الطويلتان على سماع الأصوات الهادئة.',
  Snake: 'يتحرك الثعبان بالزحف على الأرض.', Turtle: 'تحمي صدفة السلحفاة جسمها.', Unicorn: 'وحيد القرن الخرافي مخلوق سحري من القصص.',
  Vulture: 'تساعد النسور الطبيعة بتنظيف بقايا الحيوانات.', Whale: 'تتنفس الحيتان الهواء وتصعد إلى سطح الماء لتأخذ نفسًا.',
  'X-ray fish': 'سمكة تترا الأشعة صغيرة جدًا وجسمها شبه شفاف.', Yak: 'يحمي الفراء الكثيف الياك من البرد في الجبال.', Zebra: 'لكل حمار وحشي نقوش خطوط تميّزه عن غيره.',
};

export function getStickerFact(animalName: string, language: AppLanguage): string {
  const fact = stickerFacts[animalName];
  if (language === 'ar') return arabicStickerFacts[animalName] ?? fact?.en ?? '';
  if (language === 'ko') return koreanStickerFacts[animalName] ?? fact?.en ?? '';
  return fact ? (language === 'ur' ? fact.ur : fact.en) : '';
}
