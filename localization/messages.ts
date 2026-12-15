/** New UI copy belongs here. TypeScript requires every supported translation.
 * Use {named} placeholders for dynamic messages; preserve them in each locale. */
import type { AppLanguage } from '.';

export type MessageTranslations = Record<Exclude<AppLanguage, 'en'>, string>;
export const messages = {
  "Free to explore": {"ur": "مفت سرگرمیاں", "ko": "무료로 둘러보기", "ar": "استكشف مجانًا"},
  "Included without a purchase. Starter limits are listed below.": {"ur": "خریداری کے بغیر دستیاب۔ ابتدائی مواد کی حدیں نیچے دی گئی ہیں۔", "ko": "구매 없이 이용할 수 있어요. 무료 콘텐츠의 범위는 아래에서 확인하세요.", "ar": "متاح دون شراء. حدود المحتوى المجاني موضحة أدناه."},
  "Premium unlocks": {"ur": "پریمیم سے کیا کھلے گا", "ko": "프리미엄으로 열리는 콘텐츠", "ar": "ما تفتحه النسخة المميزة"},
  "Everything free, plus these activities and extra learning content.": {"ur": "تمام مفت مواد کے ساتھ یہ سرگرمیاں اور مزید تعلیمی مواد بھی۔", "ko": "모든 무료 콘텐츠에 아래 활동과 추가 학습 콘텐츠가 더해져요.", "ar": "كل المحتوى المجاني، بالإضافة إلى هذه الأنشطة والمزيد من المحتوى التعليمي."},
  "Premium activities and practice": {"ur": "پریمیم سرگرمیاں اور مشقیں", "ko": "프리미엄 활동과 연습", "ar": "أنشطة وتمارين النسخة المميزة"},
  "More learning content": {"ur": "مزید تعلیمی مواد", "ko": "더 많은 학습 콘텐츠", "ar": "المزيد من المحتوى التعليمي"},
  "First 6 letters and tracing": {"ur": "پہلے 6 حروف اور انہیں لکھنے کی مشق", "ko": "처음 6개 글자와 따라 쓰기", "ar": "أول 6 حروف والتدرّب على كتابتها"},
  "First 6 animal friends and their stickers": {"ur": "پہلے 6 جانور دوست اور ان کے اسٹیکرز", "ko": "처음 6마리 동물 친구와 스티커", "ar": "أول 6 أصدقاء من الحيوانات وملصقاتهم"},
  "Letter Hunt and Match the Friend": {"ur": "حرف ڈھونڈیں اور دوست ملائیں", "ko": "글자 찾기와 친구 짝 맞추기", "ar": "البحث عن الحروف ومطابقة الأصدقاء"},
  "Count & Feed and More, Less, Same": {"ur": "گنیں اور کھلائیں، اور زیادہ، کم، برابر", "ko": "세고 먹이 주기와 더 많게, 더 적게, 똑같이", "ar": "العد والإطعام، وأكثر، أقل، متساوٍ"},
  "Explore 4 colors and 4 shapes, plus Color Pop": {"ur": "4 رنگ اور 4 شکلیں دریافت کریں، ساتھ رنگ چننے کا کھیل", "ko": "색깔 4개와 모양 4개 둘러보기, 색깔 팡", "ar": "استكشف 4 ألوان و4 أشكال، والعب لعبة اختيار اللون"},
  "Daily Adventure, Story Quest and celebrations": {"ur": "روزانہ کی مہم، کہانی کی مہم اور جشن", "ko": "오늘의 모험, 이야기 탐험과 축하 놀이", "ar": "المغامرة اليومية ومغامرة القصة والاحتفالات"},
  "3 Teach the Lion lessons": {"ur": "شیر کو سکھانے کے 3 اسباق", "ko": "사자 가르치기 수업 3개", "ar": "3 دروس لتعليم الأسد"},
  "3 Animal Band sounds": {"ur": "جانوروں کے بینڈ کی 3 آوازیں", "ko": "동물 밴드 소리 3개", "ar": "3 أصوات من فرقة الحيوانات"},
  "Lion Grove and Whale Reef": {"ur": "شیر کا باغ اور وہیل کی چٹانیں", "ko": "사자 숲과 고래 산호초", "ar": "بستان الأسد وشعاب الحوت"},
  "Full letter and tracing library": {"ur": "تمام حروف اور انہیں لکھنے کی مکمل مشق", "ko": "모든 글자와 따라 쓰기 학습", "ar": "مكتبة الحروف الكاملة والتدرّب على كتابتها"},
  "All 26 animal friends and stickers": {"ur": "تمام 26 جانور دوست اور اسٹیکرز", "ko": "동물 친구 26마리와 모든 스티커", "ar": "جميع الأصدقاء الحيوانات الـ26 وملصقاتهم"},
  "All colors and shapes": {"ur": "تمام رنگ اور شکلیں", "ko": "모든 색깔과 모양", "ar": "جميع الألوان والأشكال"},
  "6 more Teach the Lion lessons": {"ur": "شیر کو سکھانے کے مزید 6 اسباق", "ko": "사자 가르치기 추가 수업 6개", "ar": "6 دروس إضافية لتعليم الأسد"},
  "All 6 Animal Band sounds": {"ur": "جانوروں کے بینڈ کی تمام 6 آوازیں", "ko": "동물 밴드 소리 6개 모두", "ar": "جميع أصوات فرقة الحيوانات الستة"},
  "Yak Mountain and Alligator Pond": {"ur": "یاک کا پہاڑ اور مگرمچھ کا تالاب", "ko": "야크 산과 악어 연못", "ar": "جبل الياك وبركة التمساح"},

  'Hear picture name: {name}': { ur: 'تصویر کا نام سنیں: {name}', ko: '그림 이름 듣기: {name}', ar: 'استمع إلى اسم الصورة: {name}' },
  '1 piece': { ur: '1 ٹکڑا', ko: '조각 1개', ar: 'قطعة واحدة' },
  "Sound Detective": {"ur": "آوازوں کا سراغ رساں", "ko": "소리 탐정", "ar": "محقق الأصوات"},
  "Listen for the same starting sound": {"ur": "ایک جیسی شروعاتی آواز سنیں", "ko": "같은 첫 음절을 들어 봐요", "ar": "استمع إلى الصوت الأول المتشابه"},
  "Sort & Pattern": {"ur": "چھانٹیں اور ترتیب بنائیں", "ko": "분류와 규칙", "ar": "التصنيف والأنماط"},
  "Sort pieces and finish patterns": {"ur": "ٹکڑے چھانٹیں اور ترتیب مکمل کریں", "ko": "조각을 분류하고 규칙을 완성해요", "ar": "صنّف القطع وأكمل الأنماط"},
  "More, Less, Same": {"ur": "زیادہ، کم، برابر", "ko": "더 많게, 더 적게, 똑같이", "ar": "أكثر، أقل، متساوٍ"},
  "Compare two plates of snacks": {"ur": "کھانے کی دو پلیٹوں کا موازنہ کریں", "ko": "간식 접시 두 개를 비교해요", "ar": "قارن بين طبقين من الوجبات الخفيفة"},
  "Find the same starting sound": {"ur": "ایک جیسی شروعاتی آواز ڈھونڈیں", "ko": "같은 첫 음절을 찾아요", "ar": "اعثر على الصوت الأول المتشابه"},
  "Hear the clue": {"ur": "اشارہ سنیں", "ko": "힌트 듣기", "ar": "استمع إلى التلميح"},
  "Listen to {name}. Find the same starting sound.": {"ur": "{name} سنیں۔ اسی شروعاتی آواز والی چیز ڈھونڈیں۔", "ko": "낱말을 들어 봐요: {name}. 같은 첫 음절로 시작하는 그림을 찾아요.", "ar": "استمع إلى {name}. اعثر على كلمة تبدأ بالصوت نفسه."},
  "{name} matches! Listen to the beginning again.": {"ur": "{name} درست ہے! شروعاتی آواز دوبارہ سنیں۔", "ko": "{name}, 맞아요! 첫 음절을 다시 들어 봐요.", "ar": "{name} هو الاختيار الصحيح! استمع إلى البداية مجددًا."},
  "You found the matching sound!": {"ur": "آپ نے ملتی ہوئی آواز ڈھونڈ لی!", "ko": "같은 첫 음절을 찾았어요!", "ar": "وجدت الصوت المطابق!"},
  "No sound? Ask a grown-up to say the picture names.": {"ur": "آواز نہیں آ رہی؟ کسی بڑے سے تصویروں کے نام بلوائیں۔", "ko": "소리가 안 들리나요? 어른에게 그림 이름을 말해 달라고 부탁해요.", "ar": "لا يوجد صوت؟ اطلب من شخص بالغ نطق أسماء الصور."},
  "Grown-up tip: find two things at home that start with the same sound.": {"ur": "بڑوں کے لیے: گھر میں ایک جیسی آواز سے شروع ہونے والی دو چیزیں ڈھونڈیں۔", "ko": "보호자 도움말: 집에서 같은 첫 음절로 시작하는 물건 두 개를 찾아보세요.", "ar": "نصيحة للكبار: ابحثوا في المنزل عن شيئين يبدأ اسماهما بالصوت نفسه."},
  "Sort": {"ur": "چھانٹیں", "ko": "분류하기", "ar": "صنّف"},
  "Patterns": {"ur": "ترتیبیں", "ko": "규칙 찾기", "ar": "الأنماط"},
  "Sort by color": {"ur": "رنگ کے مطابق چھانٹیں", "ko": "색깔별로 분류해요", "ar": "صنّف حسب اللون"},
  "Sort by shape": {"ur": "شکل کے مطابق چھانٹیں", "ko": "모양별로 분류해요", "ar": "صنّف حسب الشكل"},
  "Sort by color. Tap the basket for this piece.": {"ur": "رنگ کے مطابق چھانٹیں۔ اس ٹکڑے کی ٹوکری پر دبائیں۔", "ko": "색깔별로 분류해요. 이 조각에 맞는 바구니를 눌러요.", "ar": "صنّف حسب اللون. اضغط على السلة المناسبة لهذه القطعة."},
  "Sort by shape. Tap the basket for this piece.": {"ur": "شکل کے مطابق چھانٹیں۔ اس ٹکڑے کی ٹوکری پر دبائیں۔", "ko": "모양별로 분류해요. 이 조각에 맞는 바구니를 눌러요.", "ar": "صنّف حسب الشكل. اضغط على السلة المناسبة لهذه القطعة."},
  "Tap the basket for this piece.": {"ur": "اس ٹکڑے کی ٹوکری پر دبائیں۔", "ko": "이 조각에 맞는 바구니를 눌러요.", "ar": "اضغط على السلة المناسبة لهذه القطعة."},
  "Put the piece in {name}": {"ur": "ٹکڑا {name} والی ٹوکری میں رکھیں", "ko": "{name} 바구니에 조각을 넣어요", "ar": "ضع القطعة في سلة {name}"},
  "{count} of {total} sorted": {"ur": "{total} میں سے {count} چھانٹ لیے", "ko": "{total}개 중 {count}개 분류했어요", "ar": "صُنّفت {count} من أصل {total}"},
  "{count} pieces": {"ur": "{count} ٹکڑے", "ko": "조각 {count}개", "ar": "{count} قطع"},
  "Everything is in its place!": {"ur": "ہر چیز اپنی جگہ پر ہے!", "ko": "모두 알맞은 자리에 있어요!", "ar": "كل شيء في مكانه!"},
  "Grown-up tip: sort real toys by color or shape together.": {"ur": "بڑوں کے لیے: مل کر کھلونے رنگ یا شکل کے مطابق چھانٹیں۔", "ko": "보호자 도움말: 실제 장난감을 색깔이나 모양별로 함께 분류해 보세요.", "ar": "نصيحة للكبار: صنّفوا الألعاب الحقيقية معًا حسب اللون أو الشكل."},
  "What comes next in the pattern?": {"ur": "اس ترتیب میں آگے کیا آئے گا؟", "ko": "규칙에 따라 다음에는 무엇이 올까요?", "ar": "ما القطعة التالية في النمط؟"},
  "Next in the pattern": {"ur": "ترتیب کا اگلا ٹکڑا", "ko": "규칙의 다음 조각", "ar": "القطعة التالية في النمط"},
  "Pattern step {count}: {name}": {"ur": "ترتیب کا ٹکڑا {count}: {name}", "ko": "규칙의 {count}번째 조각: {name}", "ar": "القطعة {count} في النمط: {name}"},
  "Look at the repeating pieces. Choose the next one.": {"ur": "بار بار آنے والے ٹکڑے دیکھیں۔ اگلا ٹکڑا چنیں۔", "ko": "반복되는 조각을 보고 다음 조각을 골라요.", "ar": "انظر إلى القطع المتكررة واختر القطعة التالية."},
  "You found the pattern!": {"ur": "آپ نے ترتیب سمجھ لی!", "ko": "규칙을 찾았어요!", "ar": "اكتشفت النمط!"},
  "Grown-up tip: make a clap, tap, clap, tap pattern together.": {"ur": "بڑوں کے لیے: مل کر تالی، تھپکی، تالی، تھپکی کی ترتیب بنائیں۔", "ko": "보호자 도움말: 손뼉, 톡톡, 손뼉, 톡톡 규칙을 함께 만들어 보세요.", "ar": "نصيحة للكبار: اصنعوا معًا نمطًا من تصفيقة ثم نقرة، وكرّروه."},
  "Look at Lion’s plate. Compared with Rabbit, Lion has…": {"ur": "شیر کی پلیٹ دیکھیں۔ خرگوش کے مقابلے میں شیر کے پاس ہیں…", "ko": "사자의 접시를 봐요. 토끼와 비교하면 사자의 사과는…", "ar": "انظر إلى طبق الأسد. مقارنةً بالأرنب، لدى الأسد…"},
  "Tap a plate to count together.": {"ur": "مل کر گننے کے لیے پلیٹ پر دبائیں۔", "ko": "접시를 눌러 함께 세어 봐요.", "ar": "اضغط على طبق لنعُدّ معًا."},
  "{name} has {count} apples.": {"ur": "{name} کے پاس {count} سیب ہیں۔", "ko": "{name}의 사과는 {count}개예요.", "ar": "لدى {name} {count} تفاحات."},
  "{name} has one apple.": {"ur": "{name} کے پاس ایک سیب ہے۔", "ko": "{name}의 사과는 한 개예요.", "ar": "لدى {name} تفاحة واحدة."},
  "More": {"ur": "زیادہ", "ko": "더 많아요", "ar": "أكثر"},
  "Less": {"ur": "کم", "ko": "더 적어요", "ar": "أقل"},
  "Same": {"ur": "برابر", "ko": "똑같아요", "ar": "متساوٍ"},
  "You compared the plates!": {"ur": "آپ نے پلیٹوں کا موازنہ کر لیا!", "ko": "접시를 비교했어요!", "ar": "قارنت بين الطبقين!"},
  "Grown-up tip: give each toy one snack and compare the groups.": {"ur": "بڑوں کے لیے: ہر کھلونے کو ایک چیز دیں اور گروہوں کا موازنہ کریں۔", "ko": "보호자 도움말: 장난감마다 간식을 하나씩 주고 모둠을 비교해 보세요.", "ar": "نصيحة للكبار: أعطوا كل لعبة قطعة طعام واحدة وقارنوا المجموعات."},
  "You earned a star! Try another little adventure.": {"ur": "آپ نے ایک ستارہ حاصل کیا! ایک اور چھوٹی مہم کھیلیں۔", "ko": "별을 받았어요! 또 다른 작은 모험을 해 봐요.", "ar": "حصلت على نجمة! جرّب مغامرة صغيرة أخرى."},
  "Round {count} of {total}": {"ur": "دور {count} از {total}", "ko": "{total}번 중 {count}번째", "ar": "الجولة {count} من {total}"},
  "Sparrow": {"ur": "چڑیا", "ko": "참새", "ar": "عصفور"},
  "Book": {"ur": "کتاب", "ko": "책", "ar": "كتاب"},
  "Banana": {"ur": "کیلا", "ko": "바나나", "ar": "موزة"},
  "Red Circle": {"ur": "لال دائرہ", "ko": "빨간 원", "ar": "دائرة حمراء"},
  "Red Square": {"ur": "لال مربع", "ko": "빨간 정사각형", "ar": "مربع أحمر"},
  "Red Triangle": {"ur": "لال مثلث", "ko": "빨간 삼각형", "ar": "مثلث أحمر"},
  "Blue Circle": {"ur": "نیلا دائرہ", "ko": "파란 원", "ar": "دائرة زرقاء"},
  "Blue Square": {"ur": "نیلا مربع", "ko": "파란 정사각형", "ar": "مربع أزرق"},
  "Blue Triangle": {"ur": "نیلا مثلث", "ko": "파란 삼각형", "ar": "مثلث أزرق"},
  "Yellow Circle": {"ur": "پیلا دائرہ", "ko": "노란 원", "ar": "دائرة صفراء"},
  "Yellow Square": {"ur": "پیلا مربع", "ko": "노란 정사각형", "ar": "مربع أصفر"},
  "Yellow Triangle": {"ur": "پیلا مثلث", "ko": "노란 삼각형", "ar": "مثلث أصفر"},
  'Letter {letter}': { ur: 'حرف {letter}', ko: '글자 {letter}', ar: 'الحرف {letter}' },
  "Letters & Sounds": {"ur": "حروف اور آوازیں", "ko": "글자와 소리", "ar": "الحروف والأصوات"},
  "Meet, find and match letters": {"ur": "حروف سیکھیں، ڈھونڈیں اور ملائیں", "ko": "글자를 배우고 찾고 짝지어요", "ar": "تعرّف على الحروف واعثر عليها وطابقها"},
  "Draw & Trace": {"ur": "لکھیں اور نشان پر چلیں", "ko": "그리기와 따라 쓰기", "ar": "الرسم والتتبّع"},
  "Draw letters with your finger": {"ur": "اپنی انگلی سے حروف لکھیں", "ko": "손가락으로 글자를 그려요", "ar": "ارسم الحروف بإصبعك"},
  "Numbers & Thinking": {"ur": "گنتی اور سوچ بچار", "ko": "숫자와 생각 놀이", "ar": "الأعداد والتفكير"},
  "Count, match and explore shapes": {"ur": "گنیں، جوڑیاں ملائیں اور شکلیں سیکھیں", "ko": "수를 세고 짝을 맞추며 모양을 탐색해요", "ar": "عُدّ وطابق واستكشف الأشكال"},
  "Animal World": {"ur": "جانوروں کی دنیا", "ko": "동물 세상", "ar": "عالم الحيوانات"},
  "Stories & Feelings": {"ur": "کہانیاں اور احساسات", "ko": "이야기와 감정", "ar": "القصص والمشاعر"},
  "Go on a story adventure together": {"ur": "مل کر کہانی کی مہم پر چلیں", "ko": "함께 이야기 모험을 떠나요", "ar": "انطلقوا معًا في مغامرة قصصية"},
  "Music & Playground": {"ur": "موسیقی اور کھیل", "ko": "음악과 놀이터", "ar": "الموسيقى وساحة اللعب"},
  "Make music, explore and celebrate": {"ur": "دھن بنائیں، دریافت کریں اور خوشی منائیں", "ko": "음악을 만들고 탐색하고 축하해요", "ar": "اصنع الموسيقى واستكشف واحتفل"},
  "Letter Hunt": {"ur": "حرف ڈھونڈیں", "ko": "글자 찾기", "ar": "البحث عن الحروف"},
  "Find letters or pop balloons": {"ur": "حروف ڈھونڈیں یا غبارے پھوڑیں", "ko": "글자를 찾거나 풍선을 터뜨려요", "ar": "اعثر على الحروف أو فرقع البالونات"},
  "Explore and find colors and shapes": {"ur": "رنگوں اور شکلوں کو جانیں اور ڈھونڈیں", "ko": "색깔과 모양을 탐색하고 찾아요", "ar": "استكشف الألوان والأشكال واعثر عليها"},
  "Numbers": {"ur": "گنتی", "ko": "숫자", "ar": "الأعداد"},
  "Feed friends and count stars": {"ur": "دوستوں کو کھلائیں اور ستارے گنیں", "ko": "친구에게 먹이를 주고 별을 세어요", "ar": "أطعم الأصدقاء وعُدّ النجوم"},
  "Help Lion and practise first letters": {"ur": "شیر کی مدد کریں اور پہلے حروف کی مشق کریں", "ko": "사자를 도우며 첫 글자를 연습해요", "ar": "ساعد الأسد وتدرّب على الحروف الأولى"},
  "Choose a story with your friends": {"ur": "اپنے دوستوں کے ساتھ کہانی چنیں", "ko": "친구들과 이야기를 골라요", "ar": "اختر قصة مع أصدقائك"},
  "Find the matching letter": {"ur": "ملتا ہوا حرف ڈھونڈیں", "ko": "짝이 맞는 글자를 찾아요", "ar": "اعثر على الحرف المطابق"},
  "Find the Animal": {"ur": "جانور ڈھونڈیں", "ko": "동물 찾기", "ar": "اعثر على الحيوان"},
  "Listen and find an animal friend": {"ur": "سنیں اور جانور دوست کو ڈھونڈیں", "ko": "듣고 동물 친구를 찾아요", "ar": "استمع واعثر على صديق من الحيوانات"},
  "Explore with your animal friends": {"ur": "اپنے جانور دوستوں کے ساتھ دریافت کریں", "ko": "동물 친구들과 탐색해요", "ar": "استكشف مع أصدقائك الحيوانات"},
  "Letters": {"ur": "حروف", "ko": "글자", "ar": "الحروف"},
  "Explore": {"ur": "دریافت کریں", "ko": "탐색하기", "ar": "استكشف"},
  "Explore activities": {"ur": "سرگرمیاں دریافت کریں", "ko": "활동 둘러보기", "ar": "استكشف الأنشطة"},
  "Let’s find the first letter in the word!": {"ur": "آؤ لفظ کا پہلا حرف ڈھونڈیں!", "ko": "단어의 첫 글자를 찾아봐요!", "ar": "هيا نبحث عن الحرف الأول في الكلمة!"},
  "Listen and find the animal friend!": {"ur": "سنیں اور جانور دوست کو ڈھونڈیں!", "ko": "듣고 동물 친구를 찾아요!", "ar": "استمع واعثر على صديقك الحيوان!"},
  "Premium activity. Ask a grown-up to unlock.": {"ur": "پریمیم سرگرمی۔ کسی بڑے سے کھلوانے کو کہیں۔", "ko": "프리미엄 활동이에요. 어른에게 잠금 해제를 부탁해요.", "ar": "نشاط مميز. اطلب من شخص بالغ فتحه."},
  "{letter}! You found it!": {"ur": "{letter}! آپ نے ڈھونڈ لیا!", "ko": "{letter}! 찾았어요!", "ar": "{letter}! لقد وجدته!"},
  "{letter}. Try another letter!": {"ur": "{letter}۔ کوئی اور حرف آزمائیں!", "ko": "{letter}. 다른 글자를 찾아봐요!", "ar": "{letter}. جرّب حرفًا آخر!"},
  "Google Analytics · opt-in only": {"ur": "Google Analytics · صرف اجازت کے ساتھ", "ko": "Google Analytics · 동의한 경우만", "ar": "Google Analytics · بموافقة فقط"},
  "Basic operational counts": {"ur": "بنیادی عملی شمار", "ko": "기본 운영 집계", "ar": "الأعداد التشغيلية الأساسية"},
  "Connect Google Analytics": {"ur": "Google Analytics سے منسلک کریں", "ko": "Google Analytics 연결", "ar": "ربط Google Analytics"},
  "Connecting Google Analytics…": {"ur": "Google Analytics سے منسلک ہو رہا ہے…", "ko": "Google Analytics에 연결 중…", "ar": "جارٍ ربط Google Analytics…"},
  "Allow read-only Google Analytics access to view the opted-in Android app reports.": {"ur": "اجازت دینے والے اینڈرائیڈ صارفین کی رپورٹس دیکھنے کے لیے Google Analytics کی صرف پڑھنے کی رسائی دیں۔", "ko": "동의한 Android 앱 사용 보고서를 보려면 Google Analytics 읽기 전용 접근을 허용해 주세요.", "ar": "اسمح بالوصول للقراءة فقط إلى Google Analytics لعرض تقارير تطبيق Android للمستخدمين الموافقين."},
  "Loading Google Analytics…": {"ur": "Google Analytics لوڈ ہو رہا ہے…", "ko": "Google Analytics 불러오는 중…", "ar": "جارٍ تحميل Google Analytics…"},
  "Unable to load Google Analytics. Please try again.": {"ur": "Google Analytics لوڈ نہیں ہو سکا۔ دوبارہ کوشش کریں۔", "ko": "Google Analytics를 불러올 수 없습니다. 다시 시도해 주세요.", "ar": "تعذّر تحميل Google Analytics. حاول مجددًا."},
  "Google Analytics access is unavailable. Check property access and the Analytics Data API.": {"ur": "Google Analytics کی رسائی دستیاب نہیں۔ پراپرٹی کی اجازت اور Analytics Data API چیک کریں۔", "ko": "Google Analytics에 접근할 수 없습니다. 속성 접근 권한과 Analytics Data API를 확인해 주세요.", "ar": "الوصول إلى Google Analytics غير متاح. تحقّق من صلاحية الوصول إلى الموقع وواجهة Analytics Data API."},
  "Reconnect Google Analytics to refresh read-only access.": {"ur": "صرف پڑھنے کی رسائی تازہ کرنے کے لیے Google Analytics سے دوبارہ منسلک ہوں۔", "ko": "읽기 전용 접근을 갱신하려면 Google Analytics에 다시 연결해 주세요.", "ar": "أعد ربط Google Analytics لتجديد الوصول للقراءة فقط."},
  "Active users": {"ur": "فعال صارفین", "ko": "활성 사용자", "ar": "المستخدمون النشطون"},
  "New users": {"ur": "نئے صارفین", "ko": "신규 사용자", "ar": "المستخدمون الجدد"},
  "Sessions": {"ur": "سیشن", "ko": "세션", "ar": "الجلسات"},
  "Events": {"ur": "ایونٹس", "ko": "이벤트", "ar": "الأحداث"},
  "Engagement (minutes)": {"ur": "فعال استعمال (منٹ)", "ko": "참여 시간(분)", "ar": "التفاعل (دقائق)"},
  "Top events": {"ur": "اہم ایونٹس", "ko": "주요 이벤트", "ar": "أبرز الأحداث"},
  "Event name": {"ur": "ایونٹ کا نام", "ko": "이벤트 이름", "ar": "اسم الحدث"},
  "Google Analytics daily trend": {"ur": "Google Analytics کا روزانہ رجحان", "ko": "Google Analytics 일별 추이", "ar": "الاتجاه اليومي في Google Analytics"},
  "GA property time zone": {"ur": "جی اے پراپرٹی کا ٹائم زون", "ko": "GA 속성 시간대", "ar": "المنطقة الزمنية لموقع GA"},
  "No processed Google Analytics data for this period.": {"ur": "اس مدت کے لیے Google Analytics کا تیار شدہ ڈیٹا نہیں ہے۔", "ko": "이 기간에 처리된 Google Analytics 데이터가 없습니다.", "ar": "لا توجد بيانات Google Analytics معالجة لهذه الفترة."},
  "Google reports may be delayed. These figures cover opted-in app installations, not all children, and are separate from basic counts.": {"ur": "Google کی رپورٹس تاخیر سے آ سکتی ہیں۔ یہ اعداد صرف اجازت دینے والی ایپ انسٹالیشنز کے ہیں، تمام بچوں کے نہیں، اور بنیادی شمار سے الگ ہیں۔", "ko": "Google 보고서는 지연될 수 있습니다. 이 수치는 동의한 앱 설치에 대한 것으로 모든 아동을 나타내지 않으며 기본 집계와 별개입니다.", "ar": "قد تتأخر تقارير Google. تمثل هذه الأرقام عمليات تثبيت التطبيق التي وافقت على المشاركة، وليس جميع الأطفال، وهي منفصلة عن الأعداد الأساسية."},
  "Google reporting limits or thresholds apply to this result.": {"ur": "اس نتیجے پر Google کی رپورٹنگ حدود لاگو ہیں۔", "ko": "이 결과에는 Google 보고 제한 또는 기준이 적용됩니다.", "ar": "تنطبق حدود أو معايير إعداد التقارير في Google على هذه النتيجة."},
  "Open Google Analytics": {"ur": "Google Analytics کھولیں", "ko": "Google Analytics 열기", "ar": "فتح Google Analytics"},

  "Mute jungle sounds": {ur: "جنگل کی آوازیں بند کریں", ko: "숲 소리 끄기", ar: "اكتم أصوات الغابة"},
  "Turn on jungle sounds": {ur: "جنگل کی آوازیں چلائیں", ko: "숲 소리 켜기", ar: "شغّل أصوات الغابة"},
  "Friends Playground": {"ur": "دوستوں کا کھیل کا میدان", "ko": "친구들의 놀이터", "ar": "ملعب الأصدقاء"},
  "Whale Reef": {"ur": "وہیل کی مرجانی چٹان", "ko": "고래의 산호초", "ar": "شعاب الحوت المرجانية"},
  "Yak Mountain": {"ur": "یاک کا پہاڑ", "ko": "야크의 산", "ar": "جبل الياك"},
  "Alligator Pond": {"ur": "مگرمچھ کا تالاب", "ko": "악어의 연못", "ar": "بركة التمساح"},
  "Drag to move. Swipe to look around.": {"ur": "چلنے کے لیے کنٹرول کھینچیں۔ آس پاس دیکھنے کے لیے سوائپ کریں۔", "ko": "이동하려면 조작판을 끌고, 둘러보려면 화면을 미세요.", "ar": "اسحب أداة التحكّم للتحرك، ومرّر الشاشة لتنظر حولك."},
  "Arrow keys to move · Drag to look around": {"ur": "چلنے کے لیے تیر والی کلیدیں دبائیں · آس پاس دیکھنے کے لیے کھینچیں", "ko": "방향키로 이동 · 드래그하여 둘러보기", "ar": "مفاتيح الأسهم للتحرك · اسحب لتنظر حولك"},
  "Move your friend": {"ur": "اپنے دوست کو حرکت دیں", "ko": "친구 움직이기", "ar": "حرّك صديقك"},
  "Mute habitat sounds": {"ur": "ماحول کی آوازیں بند کریں", "ko": "자연의 소리 끄기", "ar": "اكتم أصوات المكان"},
  "Turn on habitat sounds": {"ur": "ماحول کی آوازیں چلائیں", "ko": "자연의 소리 켜기", "ar": "شغّل أصوات المكان"},
  "Opening the habitat…": {"ur": "مسکن کھل رہا ہے…", "ko": "서식지를 여는 중…", "ar": "جارٍ فتح الموطن…"},
  "The habitat could not open on this device.": {"ur": "اس آلے پر مسکن نہیں کھل سکا۔", "ko": "이 기기에서 서식지를 열 수 없어요.", "ar": "تعذّر فتح الموطن على هذا الجهاز."},
  "Downloading Friends Playground…": {"ur": "دوستوں کا کھیل کا میدان ڈاؤن لوڈ ہو رہا ہے…", "ko": "친구들의 놀이터 다운로드 중…", "ar": "جارٍ تنزيل ملعب الأصدقاء…"},
  "The download didn’t finish. Check your connection and try again.": {"ur": "ڈاؤن لوڈ مکمل نہیں ہوا۔ اپنا انٹرنیٹ کنکشن جانچیں اور دوبارہ کوشش کریں۔", "ko": "다운로드가 완료되지 않았어요. 인터넷 연결을 확인하고 다시 시도해 주세요.", "ar": "لم يكتمل التنزيل. تحقق من اتصالك ثم حاول مجددًا."},
  "Downloading Lion Grove…": {ur: "شیر کا جنگل ڈاؤن لوڈ ہو رہا ہے…", ko: "사자의 숲을 다운로드하는 중…", ar: "جارٍ تنزيل غابة الأسد…"},
  "The jungle download didn’t finish. Check your connection and try again.": {ur: "جنگل کا ڈاؤن لوڈ مکمل نہیں ہوا۔ اپنا انٹرنیٹ کنکشن چیک کریں اور دوبارہ کوشش کریں۔", ko: "숲 다운로드가 완료되지 않았어요. 인터넷 연결을 확인하고 다시 시도해 주세요.", ar: "لم يكتمل تنزيل الغابة. تحقق من اتصالك بالإنترنت وحاول مجددًا."},
  "Lion Grove": {ur: "شیر کا جنگل", ko: "사자의 숲", ar: "غابة الأسد"},
  "Drag the paw to walk. Swipe to look around.": {ur: "چلنے کے لیے پنجہ کھینچیں۔ آس پاس دیکھنے کے لیے اسکرین پر انگلی پھیریں۔", ko: "발바닥을 끌어 걸어요. 화면을 밀어 주위를 둘러봐요.", ar: "اسحب الكف للمشي. مرّر إصبعك لتنظر حولك."},
  "Arrow keys to walk · Drag to look around": {ur: "چلنے کے لیے تیر والے بٹن دبائیں · آس پاس دیکھنے کے لیے گھسیٹیں", ko: "방향키로 걷기 · 드래그하여 둘러보기", ar: "مفاتيح الأسهم للمشي · اسحب لتنظر حولك"},
  "Move the lion": {ur: "شیر کو چلائیں", ko: "사자 움직이기", ar: "حرّك الأسد"},
  "Center camera": {ur: "کیمرہ سیدھا کریں", ko: "카메라 중앙으로 맞추기", ar: "وسّط الكاميرا"},
  "Opening the jungle…": {ur: "جنگل کھل رہا ہے…", ko: "숲을 여는 중…", ar: "جارٍ فتح الغابة…"},
  "The jungle could not open on this device.": {ur: "اس آلے پر جنگل نہیں کھل سکا۔", ko: "이 기기에서 숲을 열 수 없어요.", ar: "تعذّر فتح الغابة على هذا الجهاز."},
  "Animals": {"ur": "جانور", "ko": "동물", "ar": "الحيوانات"},
  "Colors & Shapes": {"ur": "رنگ اور شکلیں", "ko": "색과 모양", "ar": "الألوان والأشكال"},
  "Mini Games": {"ur": "چھوٹے کھیل", "ko": "미니 게임", "ar": "ألعاب صغيرة"},
  "Stickers": {"ur": "اسٹیکرز", "ko": "스티커", "ar": "الملصقات"},
  "Animal Homes": {"ur": "جانوروں کے گھر", "ko": "동물의 집", "ar": "بيوت الحيوانات"},
  "Daily Adventure": {"ur": "روز کی مہم", "ko": "오늘의 모험", "ar": "مغامرة يومية"},
  "Story Quest": {"ur": "کہانی کی مہم", "ko": "이야기 탐험", "ar": "مغامرة القصة"},
  "Story Maker": {"ur": "کہانی بنائیں", "ko": "이야기 만들기", "ar": "صانع القصص"},
  "Trace Letters": {"ur": "حروف لکھیں", "ko": "글자 따라 쓰기", "ar": "تتبّع الحروف"},
  "Animal Match": {"ur": "جانور ملائیں", "ko": "동물 짝 맞추기", "ar": "مطابقة الحيوانات"},

  "Usage dashboard": {"ur": "استعمال کا ڈیش بورڈ", "ko": "사용 현황 대시보드", "ar": "لوحة الاستخدام"},
  "Aggregate activity and app health counts.": {"ur": "سرگرمیوں اور ایپ کی کارکردگی کے مجموعی شمار۔", "ko": "활동과 앱 상태의 집계입니다.", "ar": "أعداد إجمالية للأنشطة وسلامة التطبيق."},
  "Private admin dashboard": {"ur": "نجی ایڈمن ڈیش بورڈ", "ko": "관리자 전용 대시보드", "ar": "لوحة خاصة للمشرف"},
  "Sign in to view counts": {"ur": "شمار دیکھنے کے لیے سائن اِن کریں", "ko": "로그인하여 집계 보기", "ar": "سجّل الدخول لعرض الأعداد"},
  "Access is limited to the approved administrator.": {"ur": "رسائی صرف منظور شدہ ایڈمن کے لیے ہے۔", "ko": "승인된 관리자만 접근할 수 있습니다.", "ar": "الوصول متاح للمشرف المعتمد فقط."},
  "Continue with Google": {"ur": "Google کے ساتھ جاری رکھیں", "ko": "Google로 계속하기", "ar": "المتابعة باستخدام Google"},
  "Sign out": {"ur": "سائن آؤٹ", "ko": "로그아웃", "ar": "تسجيل الخروج"},
  "Loading counts…": {"ur": "شمار لوڈ ہو رہے ہیں…", "ko": "집계를 불러오는 중…", "ar": "جارٍ تحميل الأعداد…"},
  "Unable to load counts. Check your connection and try again.": {"ur": "شمار لوڈ نہیں ہو سکے۔ کنکشن چیک کر کے دوبارہ کوشش کریں۔", "ko": "집계를 불러올 수 없습니다. 연결을 확인하고 다시 시도해 주세요.", "ar": "تعذّر تحميل الأعداد. تحقّق من اتصالك وحاول مجددًا."},
  "This account does not have dashboard access.": {"ur": "اس اکاؤنٹ کو ڈیش بورڈ کی رسائی نہیں ہے۔", "ko": "이 계정에는 대시보드 접근 권한이 없습니다.", "ar": "هذا الحساب لا يملك صلاحية الوصول إلى اللوحة."},
  "Sign-in could not finish. Please try again.": {"ur": "سائن اِن مکمل نہیں ہو سکا۔ دوبارہ کوشش کریں۔", "ko": "로그인을 완료하지 못했습니다. 다시 시도해 주세요.", "ar": "تعذّر إكمال تسجيل الدخول. حاول مجددًا."},
  "Dashboard setup is unavailable. Please contact the administrator.": {"ur": "ڈیش بورڈ دستیاب نہیں۔ ایڈمن سے رابطہ کریں۔", "ko": "대시보드를 사용할 수 없습니다. 관리자에게 문의해 주세요.", "ar": "إعداد اللوحة غير متاح. تواصل مع المشرف."},
  "Signing in…": {"ur": "سائن اِن ہو رہا ہے…", "ko": "로그인 중…", "ar": "جارٍ تسجيل الدخول…"},
  "Refresh counts": {"ur": "شمار تازہ کریں", "ko": "집계 새로고침", "ar": "تحديث الأعداد"},
  "Date range": {"ur": "تاریخ کی حد", "ko": "기간", "ar": "الفترة الزمنية"},
  "Today": {"ur": "آج", "ko": "오늘", "ar": "اليوم"},
  "Last 7 days": {"ur": "گزشتہ 7 دن", "ko": "최근 7일", "ar": "آخر 7 أيام"},
  "Last 30 days": {"ur": "گزشتہ 30 دن", "ko": "최근 30일", "ar": "آخر 30 يومًا"},
  "Last 90 days": {"ur": "گزشتہ 90 دن", "ko": "최근 90일", "ar": "آخر 90 يومًا"},
  "UTC dates": {"ur": "یو ٹی سی تاریخیں", "ko": "UTC 날짜", "ar": "تواريخ UTC"},
  "App opens": {"ur": "ایپ کھلنے کی تعداد", "ko": "앱 실행 수", "ar": "مرات فتح التطبيق"},
  "Activity opens": {"ur": "سرگرمی کھلنے کی تعداد", "ko": "활동 열기 수", "ar": "مرات فتح الأنشطة"},
  "Activity completions": {"ur": "مکمل سرگرمیوں کی تعداد", "ko": "활동 완료 수", "ar": "إكمال الأنشطة"},
  "Error reports": {"ur": "خرابیوں کے شمار", "ko": "오류 집계", "ar": "أعداد الأخطاء"},
  "Activity usage": {"ur": "سرگرمیوں کا استعمال", "ko": "활동 사용량", "ar": "استخدام الأنشطة"},
  "Activity": {"ur": "سرگرمی", "ko": "활동", "ar": "النشاط"},
  "Opens": {"ur": "کھلنے کی تعداد", "ko": "열기 수", "ar": "مرات الفتح"},
  "Completions": {"ur": "مکمل ہونے کی تعداد", "ko": "완료 수", "ar": "مرات الإكمال"},
  "Crash and error breakdown": {"ur": "کریش اور خرابیوں کی تفصیل", "ko": "충돌 및 오류 상세", "ar": "تفصيل الأعطال والأخطاء"},
  "Daily trend": {"ur": "روزانہ کا رجحان", "ko": "일별 추이", "ar": "الاتجاه اليومي"},
  "Date": {"ur": "تاریخ", "ko": "날짜", "ar": "التاريخ"},
  "Errors": {"ur": "خرابیاں", "ko": "오류", "ar": "الأخطاء"},
  "Updated": {"ur": "تازہ کاری", "ko": "업데이트", "ar": "آخر تحديث"},
  "No production counts yet.": {"ur": "ابھی پروڈکشن کے شمار نہیں آئے۔", "ko": "아직 정식 버전 집계가 없습니다.", "ar": "لا توجد أعداد إنتاجية بعد."},
  "Counts will appear after families use a production build with basic metrics enabled.": {"ur": "بنیادی میٹرکس والا پروڈکشن ورژن استعمال ہونے پر شمار یہاں نظر آئیں گے۔", "ko": "기본 지표가 활성화된 정식 버전을 사용하면 집계가 표시됩니다.", "ar": "ستظهر الأعداد بعد استخدام العائلات لإصدار إنتاجي يدعم المقاييس الأساسية."},
  "These are approximate event totals, not unique children or installations. Firebase opt-in analytics are separate.": {"ur": "یہ سرگرمیوں کے تخمینی مجموعے ہیں، الگ بچوں یا انسٹالیشن کی تعداد نہیں۔ اختیاری Firebase اینالیٹکس الگ ہیں۔", "ko": "이는 근사 이벤트 합계이며 개별 아동이나 설치 수가 아닙니다. 선택 사항인 Firebase 분석은 별개입니다.", "ar": "هذه إجماليات تقريبية للأحداث وليست أعداد الأطفال أو عمليات التثبيت الفردية. تحليلات Firebase الاختيارية منفصلة."},
  "JS fatal and process-crash counts may overlap. Native crash and ANR counts arrive after the next launch on Android 11+.": {"ur": "جے ایس کی سنگین خرابی اور پروسیس کریش کے شمار ایک ہی خرابی کے ہو سکتے ہیں۔ اینڈرائیڈ 11 یا بعد میں مقامی کریش اور جواب نہ دینے کے شمار اگلی بار ایپ کھلنے پر آتے ہیں۔", "ko": "JS 치명적 오류와 프로세스 충돌 집계는 겹칠 수 있습니다. Android 11 이상에서 네이티브 충돌과 ANR 집계는 다음 실행 후 도착합니다.", "ar": "قد تتداخل أعداد أخطاء JS القاتلة وأعطال العملية. تصل أعداد الأعطال الأصلية وعدم الاستجابة بعد التشغيل التالي على Android 11 وما بعده."},
  "Fatal JavaScript errors": {"ur": "جاوا اسکرپٹ کی سنگین خرابیاں", "ko": "치명적 JavaScript 오류", "ar": "أخطاء JavaScript القاتلة"},
  "Other JavaScript errors": {"ur": "جاوا اسکرپٹ کی دوسری خرابیاں", "ko": "기타 JavaScript 오류", "ar": "أخطاء JavaScript الأخرى"},
  "Process crashes": {"ur": "پروسیس کریش", "ko": "프로세스 충돌", "ar": "أعطال العملية"},
  "App not responding": {"ur": "ایپ جواب نہیں دے رہی", "ko": "앱 응답 없음", "ar": "التطبيق لا يستجيب"},
  "Storage errors": {"ur": "اسٹوریج کی خرابیاں", "ko": "저장소 오류", "ar": "أخطاء التخزين"},
  "Story request errors": {"ur": "کہانی کی درخواست کی خرابیاں", "ko": "스토리 요청 오류", "ar": "أخطاء طلبات القصص"},
  "Home screen": {"ur": "مرکزی اسکرین", "ko": "홈 화면", "ar": "الشاشة الرئيسية"},
  "Play screen": {"ur": "کھیل کی اسکرین", "ko": "놀이 화면", "ar": "شاشة اللعب"},
  "Celebration screen": {"ur": "خوشی کی اسکرین", "ko": "축하 화면", "ar": "شاشة الاحتفال"},
  "Language": {"ur": "زبان", "ko": "언어", "ar": "اللغة"},
  "Filter activities": {"ur": "سرگرمیاں تلاش کریں", "ko": "활동 검색", "ar": "تصفية الأنشطة"},
  "No matching activities.": {"ur": "کوئی متعلقہ سرگرمی نہیں ملی۔", "ko": "일치하는 활동이 없습니다.", "ar": "لا توجد أنشطة مطابقة."},

  "A little help from grown-ups?": {"ur": "بڑوں کی تھوڑی سی مدد؟", "ko": "보호자님, 잠깐 도와주시겠어요?", "ar": "هل يمكن للكبار مساعدتنا قليلًا؟"},
  "Help us make ABC Friends better by sharing optional activity details. A grown-up can review what is shared. Play works either way.": {"ur": "اختیاری سرگرمی کی تفصیلات شیئر کر کے ABC Friends کو بہتر بنانے میں مدد دیں۔ کوئی بڑا دیکھ سکتا ہے کہ کیا شیئر ہوگا۔ دونوں صورتوں میں کھیل جاری رہے گا۔", "ko": "선택 사항인 활동 정보를 공유해 ABC Friends 개선을 도와주세요. 보호자가 공유 내용을 확인할 수 있어요. 공유하지 않아도 놀이를 즐길 수 있어요.", "ar": "ساعدنا في تحسين ABC Friends بمشاركة تفاصيل الأنشطة اختياريًا. يمكن لأحد الكبار مراجعة ما تتم مشاركته. اللعب متاح في كلتا الحالتين."},
  "Review sharing": {"ur": "شیئرنگ کا جائزہ لیں", "ko": "공유 내용 확인", "ar": "مراجعة المشاركة"},
  "Not now": {"ur": "ابھی نہیں", "ko": "나중에", "ar": "ليس الآن"},
  "Help improve ABC Friends": {"ur": "ABC Friends کو بہتر بنانے میں مدد دیں", "ko": "ABC Friends 개선 돕기", "ar": "ساعد في تحسين ABC Friends"},
  "Your choice, for better play": {"ur": "بہتر کھیل کے لیے، آپ کا انتخاب", "ko": "더 나은 놀이를 위한 선택", "ar": "اختيارك من أجل لعب أفضل"},
  "See which activities families enjoy and where they get stuck. Detailed sharing is off until you choose to allow it.": {"ur": "جانیں کہ خاندان کون سی سرگرمیاں پسند کرتے ہیں اور کہاں مشکل ہوتی ہے۔ تفصیلی شیئرنگ آپ کی اجازت تک بند رہتی ہے۔", "ko": "가족들이 좋아하는 활동과 어려움을 겪는 부분을 파악하는 데 도움이 돼요. 상세 정보 공유는 허용하기 전까지 꺼져 있어요.", "ar": "ساعدنا في معرفة الأنشطة التي تستمتع بها العائلات وأين تواجه صعوبة. تبقى المشاركة التفصيلية متوقفة حتى تسمح بها."},
  "You can change this anytime in Privacy & help. Saying no keeps all learning activities available.": {"ur": "آپ رازداری اور مدد میں کسی بھی وقت یہ بدل سکتے ہیں۔ انکار کرنے سے سیکھنے کی کوئی سرگرمی بند نہیں ہوتی۔", "ko": "개인정보 및 도움말에서 언제든 변경할 수 있어요. 거절해도 모든 학습 활동을 이용할 수 있어요.", "ar": "يمكنك تغيير هذا في أي وقت من الخصوصية والمساعدة. الرفض لا يغيّر إتاحة أنشطة التعلم."},
  "Basic app health counts": {"ur": "ایپ کی کارکردگی کے بنیادی شمار", "ko": "기본 앱 상태 집계", "ar": "أعداد أساسية لسلامة التطبيق"},
  "Separately, the Android app sends basic usage and error totals without an installation ID, child profile, answers or error messages. These counts help keep the app working and are independent of this choice.": {"ur": "اس سے الگ، اینڈرائیڈ ایپ استعمال اور خرابیوں کے بنیادی مجموعی شمار بھیجتی ہے، بغیر انسٹالیشن شناخت، بچے کے پروفائل، جوابات یا خرابی کے پیغامات کے۔ یہ شمار ایپ کو درست چلانے کے لیے ہیں اور اس انتخاب سے الگ ہیں۔", "ko": "별도로 Android 앱은 설치 ID, 아동 프로필, 답변, 오류 메시지 없이 기본 사용량과 오류 합계를 전송해요. 이 집계는 앱 운영을 돕고 이 선택과 별개예요.", "ar": "يرسل تطبيق Android بشكل منفصل إجماليات أساسية للاستخدام والأخطاء دون معرّف تثبيت أو ملف طفل أو إجابات أو رسائل أخطاء. تساعد هذه الأعداد في تشغيل التطبيق وهي مستقلة عن هذا الاختيار."},
  "Allow detailed analytics": {"ur": "تفصیلی اینالیٹکس کی اجازت دیں", "ko": "상세 분석 허용", "ar": "السماح بالتحليلات التفصيلية"},
  "Basic operational metrics": {"ur": "کارکردگی کے بنیادی اعداد و شمار", "ko": "기본 운영 지표", "ar": "مقاييس التشغيل الأساسية"},
  "In Android production builds, ABC Friends automatically sends small batches of app-open, activity-open, activity-completion and coarse error or crash counts to our Cloudflare service. We store only daily totals for up to 90 days, not individual event histories. We do not send installation identifiers, child profiles, answers, precise event times, error messages or crash traces. Cloudflare processes network information such as IP addresses to deliver requests and apply short-lived abuse limits; our metrics database does not store it, and Worker request logging is disabled. Pending counts expire on the device after seven days. Counts are approximate and cannot identify unique children or installations. Native crash and app-not-responding counts are available on Android 11 and later, after the next launch. These basic operational counts are separate from optional Firebase Analytics.": {"ur": "اینڈرائیڈ کے پروڈکشن ورژن میں ABC Friends ایپ کھلنے، سرگرمی کھلنے، سرگرمی مکمل ہونے اور خرابی یا کریش کے مختصر شمار چھوٹے گروپوں میں ہماری Cloudflare سروس کو خود بھیجتی ہے۔ ہم صرف روزانہ کے مجموعے زیادہ سے زیادہ 90 دن رکھتے ہیں، انفرادی سرگرمیوں کی تاریخ نہیں۔ ہم انسٹالیشن شناخت، بچے کا پروفائل، جوابات، سرگرمی کا درست وقت، خرابی کے پیغامات یا کریش کی تفصیلات نہیں بھیجتے۔ Cloudflare درخواست پہنچانے اور عارضی غلط استعمال کی حد لگانے کے لیے آئی پی پتے جیسی نیٹ ورک معلومات استعمال کرتا ہے؛ ہمارا میٹرکس ڈیٹابیس انہیں محفوظ نہیں کرتا اور Worker کی درخواست لاگنگ بند ہے۔ نہ بھیجے گئے شمار ڈیوائس پر سات دن بعد ختم ہو جاتے ہیں۔ شمار تخمینی ہیں اور ان سے الگ بچوں یا انسٹالیشن کی شناخت نہیں ہوتی۔ مقامی کریش اور ایپ جواب نہ دینے کے شمار اینڈرائیڈ 11 اور بعد کے ورژن میں اگلی بار ایپ کھلنے پر ملتے ہیں۔ یہ بنیادی شمار اختیاری Firebase Analytics سے الگ ہیں۔", "ko": "Android 정식 버전에서 ABC Friends는 앱 실행, 활동 열기, 활동 완료 및 대략적인 오류나 충돌 횟수를 소량씩 Cloudflare 서비스로 자동 전송합니다. 개별 이벤트 기록이 아닌 일별 합계만 최대 90일 보관합니다. 설치 식별자, 아동 프로필, 답변, 정확한 이벤트 시각, 오류 메시지, 충돌 추적 정보는 전송하지 않습니다. Cloudflare는 요청 전달과 단기 남용 제한을 위해 IP 주소 등의 네트워크 정보를 처리하지만 지표 데이터베이스에는 저장하지 않으며 Worker 요청 로그는 비활성화되어 있습니다. 전송 대기 집계는 기기에서 7일 후 만료됩니다. 집계는 근사치이며 개별 아동이나 설치 수를 식별할 수 없습니다. Android 11 이상에서는 다음 실행 시 네이티브 충돌과 응답 없음 횟수를 확인할 수 있습니다. 이 기본 운영 집계는 선택 사항인 Firebase Analytics와 별개입니다.", "ar": "في إصدارات Android الإنتاجية، يرسل ABC Friends تلقائيًا دفعات صغيرة من أعداد فتح التطبيق والأنشطة وإكمالها والأخطاء أو الأعطال العامة إلى خدمتنا على Cloudflare. نخزّن إجماليات يومية فقط لمدة تصل إلى 90 يومًا، دون سجل أحداث فردي. لا نرسل معرّفات التثبيت أو ملفات الأطفال أو الإجابات أو أوقات الأحداث الدقيقة أو رسائل الأخطاء أو آثار الأعطال. تعالج Cloudflare معلومات الشبكة مثل عناوين IP لتوصيل الطلبات وتطبيق حدود مؤقتة لمنع الإساءة؛ لا تخزّن قاعدة بيانات المقاييس هذه المعلومات، وتسجيل طلبات Worker معطّل. تنتهي الأعداد المعلّقة على الجهاز بعد سبعة أيام. الأعداد تقريبية ولا تحدد الأطفال أو عمليات التثبيت الفردية. تتوفر أعداد الأعطال الأصلية وعدم الاستجابة على Android 11 والإصدارات الأحدث بعد التشغيل التالي. هذه الأعداد التشغيلية الأساسية منفصلة عن Firebase Analytics الاختياري."},
  "Last updated: December 11, 2026": {"ur": "آخری بار اپ ڈیٹ: 11 دسمبر 2026", "ko": "최종 업데이트: 2026년 12월 11일", "ar": "آخر تحديث: 11 ديسمبر 2026"},

  'Help {animal} find a home!': {
    ur: '{animal} کو گھر ڈھونڈنے میں مدد دیں!',
    ko: '{animal}의 집을 찾아 줘요!',
    ar: 'ساعد {animal} في العثور على بيت!',
  },
  'Hooray! {animal} is home!': {
    ur: 'واہ! {animal} گھر پہنچ گیا!',
    ko: '야호! {animal}이 집에 도착했어요!',
    ar: 'مرحى! وصل {animal} إلى بيته!',
  },
  'Look! A little clue. Try this home.': {
    ur: 'دیکھو! ایک چھوٹا سا اشارہ۔ یہ گھر آزما کر دیکھو۔',
    ko: '여기 작은 힌트가 있어요! 이 집을 눌러 봐요.',
    ar: 'انظر! إليك تلميحًا صغيرًا. جرّب هذا البيت.',
  },
  Kick: {
    ur: 'کِک',
    ko: '킥',
    ar: 'كيك',
  },
  Snare: {
    ur: 'اسنیئر',
    ko: '스네어',
    ar: 'سنير',
  },
  Hat: {
    ur: 'ہائی ہیٹ',
    ko: '하이햇',
    ar: 'هاي هات',
  },
  'Getting the sounds ready…': {
    ur: 'آوازیں تیار ہو رہی ہیں…',
    ko: '소리를 준비하고 있어요…',
    ar: 'نجهّز الأصوات…',
  },
  'All friends found a home!': {
    ur: 'سب دوستوں کو گھر مل گیا!',
    ko: '모든 친구가 집을 찾았어요!',
    ar: 'وجد كل الأصدقاء بيوتهم!',
  },
  'Premium animal. Ask a grown-up to unlock.': {
    ur: 'یہ جانور پریمیم میں شامل ہے۔ اسے کھولنے کے لیے کسی بڑے سے کہیں۔',
    ko: '프리미엄 동물이에요. 잠금을 풀려면 보호자에게 부탁해요.',
    ar: 'هذا الحيوان ضمن بريميوم. اطلب من شخص كبير فتحه.',
  },
  'Premium animal': {
    ur: 'پریمیم جانور',
    ko: '프리미엄 동물',
    ar: 'حيوان بريميوم',
  },
  'More friends': {
    ur: 'مزید دوست',
    ko: '더 많은 친구들',
    ar: 'المزيد من الأصدقاء',
  },
  'More to explore, locked': {
    ur: 'مزید دریافت کریں، ابھی بند ہے',
    ko: '더 많은 탐험, 잠겨 있어요',
    ar: 'المزيد للاستكشاف، مقفل',
  },
  'More to explore': {
    ur: 'مزید دریافت کریں',
    ko: '더 많이 탐험해요',
    ar: 'المزيد للاستكشاف',
  },
  'Yum yum!': {
    ur: 'مزے دار!',
    ko: '냠냠!',
    ar: 'لذيذ!',
  },
  'Let’s pop a balloon! Listen for the letter and find it.': {
    ur: 'آئیں غبارہ پھوڑیں! حرف سنیں اور اسے ڈھونڈیں۔',
    ko: '풍선을 터뜨려요! 글자를 듣고 찾아봐요.',
    ar: 'لنفرقع بالونًا! استمع إلى الحرف واعثر عليه.',
  },
  'Let’s match animals to their starting letters! Listen and choose.': {
    ur: 'جانوروں کو ان کے پہلے حروف سے ملائیں! سنیں اور چنیں۔',
    ko: '동물과 첫 글자를 짝지어요! 듣고 골라요.',
    ar: 'لنصل الحيوانات بالحروف التي تبدأ بها أسماؤها! استمع واختر.',
  },
  'Let’s find the first letter in each animal’s name!': {
    ur: 'ہر جانور کے نام کا پہلا حرف ڈھونڈیں!',
    ko: '동물 이름의 첫 글자를 찾아요!',
    ar: 'لنجد أول حرف في اسم كل حيوان!',
  },
  'Let’s play with colors! Listen and find the right color.': {
    ur: 'رنگوں سے کھیلیں! سنیں اور صحیح رنگ ڈھونڈیں۔',
    ko: '색깔 놀이를 해요! 듣고 알맞은 색을 찾아요.',
    ar: 'لنلعب بالألوان! استمع واعثر على اللون الصحيح.',
  },
  'Let’s hunt for shapes! Listen and find the right shape.': {
    ur: 'شکلیں ڈھونڈیں! سنیں اور صحیح شکل تلاش کریں۔',
    ko: '모양을 찾아봐요! 듣고 알맞은 모양을 찾아요.',
    ar: 'لنبحث عن الأشكال! استمع واعثر على الشكل الصحيح.',
  },
  'Let’s count the stars together! Listen and choose the number.': {
    ur: 'مل کر ستارے گنیں! سنیں اور عدد چنیں۔',
    ko: '함께 별을 세어요! 듣고 숫자를 골라요.',
    ar: 'لنعدّ النجوم معًا! استمع واختر العدد.',
  },
  'Let’s solve an animal puzzle! Listen and find the animal.': {
    ur: 'جانور کی پہیلی حل کریں! سنیں اور جانور ڈھونڈیں۔',
    ko: '동물 퍼즐을 풀어요! 듣고 동물을 찾아요.',
    ar: 'لنحل لغز الحيوان! استمع واعثر على الحيوان.',
  },
  'Let’s pop letter bubbles! Listen and find the matching letter.': {
    ur: 'حروف والے بلبلے پھوڑیں! سنیں اور ملتا ہوا حرف ڈھونڈیں۔',
    ko: '글자 비눗방울을 터뜨려요! 듣고 같은 글자를 찾아요.',
    ar: 'لنفرقع فقاعات الحروف! استمع واعثر على الحرف المطابق.',
  },
  'Turn over animal card': {
    ur: 'جانور کا کارڈ پلٹیں',
    ko: '동물 카드를 뒤집어요',
    ar: 'اقلب بطاقة الحيوان',
  },
  'Premium unlocked': {
    ur: 'پریمیم کھل گیا',
    ko: '프리미엄이 열렸어요',
    ar: 'تم فتح بريميوم',
  },
  'Not completed': {
    ur: 'مکمل نہیں ہوا',
    ko: '완료되지 않았어요',
    ar: 'لم تكتمل العملية',
  },
  'Purchase restored': {
    ur: 'خریداری بحال ہو گئی',
    ko: '구매가 복원됐어요',
    ar: 'تمت استعادة الشراء',
  },
  'No purchase found': {
    ur: 'کوئی خریداری نہیں ملی',
    ko: '구매 내역이 없어요',
    ar: 'لم يُعثر على عملية شراء',
  },
  'All Animal Band sounds': {
    ur: 'اینیمل بینڈ کی تمام آوازیں',
    ko: '동물 밴드의 모든 소리',
    ar: 'كل أصوات فرقة الحيوانات',
  },
  'Bonus Teach the Lion lessons': {
    ur: 'شیر کو سکھانے کے اضافی اسباق',
    ko: '사자 가르치기 추가 수업',
    ar: 'دروس إضافية لتعليم الأسد',
  },
  'Premium is unlocked': {
    ur: 'پریمیم کھلا ہے',
    ko: '프리미엄이 열려 있어요',
    ar: 'بريميوم متاح',
  },
  'Reviewer access is verified for this device.': {
    ur: 'اس ڈیوائس کے لیے جائزہ لینے والے کی رسائی کی تصدیق ہو گئی ہے۔',
    ko: '이 기기의 검토자 접근 권한이 확인됐어요.',
    ar: 'تم التحقق من صلاحية وصول المراجع لهذا الجهاز.',
  },
  'Your free 3-day Premium preview is active': {
    ur: 'آپ کا مفت تین دن کا پریمیم پیش نظارہ فعال ہے',
    ko: '무료 3일 프리미엄 체험이 활성화됐어요',
    ar: 'معاينة بريميوم المجانية لمدة 3 أيام مفعّلة',
  },
  'Keep holding…': {
    ur: 'دبا کر رکھیں…',
    ko: '계속 누르고 계세요…',
    ar: 'استمر بالضغط…',
  },
  'Checking code…': {
    ur: 'کوڈ چیک ہو رہا ہے…',
    ko: '코드를 확인하고 있어요…',
    ar: 'جارٍ التحقق من الرمز…',
  },
  'Verify reviewer code': {
    ur: 'جائزہ لینے والے کے کوڈ کی تصدیق کریں',
    ko: '검토자 코드 확인',
    ar: 'تحقق من رمز المراجع',
  },
  'Premium active': {
    ur: 'پریمیم فعال ہے',
    ko: '프리미엄 이용 중',
    ar: 'بريميوم مفعّل',
  },
  'stars ·': {
    ur: 'ستارے ·',
    ko: '별 ·',
    ar: 'نجوم ·',
  },
  Butterfly: {
    ur: 'تتلی',
    ko: '나비',
    ar: 'فراشة',
  },
  Dolphin: {
    ur: 'ڈالفن',
    ko: '돌고래',
    ar: 'دلفين',
  },
  'Mute intro': {
    ur: 'تعارف کی آواز بند کریں',
    ko: '소개 소리 끄기',
    ar: 'كتم صوت المقدمة',
  },
  'Play intro with sound': {
    ur: 'تعارف آواز کے ساتھ چلائیں',
    ko: '소개를 소리와 함께 재생',
    ar: 'تشغيل المقدمة بالصوت',
  },
  'ABC Friends is getting ready': {
    ur: 'ABC Friends تیار ہو رہا ہے',
    ko: 'ABC Friends를 준비하고 있어요',
    ar: 'نجهّز ABC Friends',
  },
  'A little world of big discoveries': {
    ur: 'ننھی دنیا، بڑی دریافتیں',
    ko: '큰 발견이 가득한 작은 세상',
    ar: 'عالم صغير مليء بالاكتشافات الكبيرة',
  },
  'Returns to the previous screen': {
    ur: 'پچھلی اسکرین پر واپس جائیں',
    ko: '이전 화면으로 돌아가요',
    ar: 'العودة إلى الشاشة السابقة',
  },
  'Returns to the home screen': {
    ur: 'ہوم اسکرین پر واپس جائیں',
    ko: '홈 화면으로 돌아가요',
    ar: 'العودة إلى الشاشة الرئيسية',
  },
  stars: {
    ur: 'ستارے',
    ko: '별',
    ar: 'نجوم',
  },
  'Tap me to hear a hello!': {
    ur: 'سلام سننے کے لیے مجھے دبائیں!',
    ko: '나를 누르면 인사해요!',
    ar: 'المسني لتسمع التحية!',
  },
  'Balloon Pop': {
    ur: 'غبارے پھوڑیں',
    ko: '풍선 터뜨리기',
    ar: 'فرقعة البالونات',
  },
  'Color Pop': {
    ur: 'رنگ چنیں',
    ko: '색깔 팡팡',
    ar: 'فرقعة الألوان',
  },
  'Shape Hunt': {
    ur: 'شکلیں ڈھونڈیں',
    ko: '모양 찾기',
    ar: 'البحث عن الأشكال',
  },
  'Count the Stars': {
    ur: 'ستارے گنیں',
    ko: '별 세기',
    ar: 'عدّ النجوم',
  },
  'Animal Puzzle': {
    ur: 'جانور کی پہیلی',
    ko: '동물 퍼즐',
    ar: 'لغز الحيوانات',
  },
  'Letter Bubbles': {
    ur: 'حروف کے بلبلے',
    ko: '글자 비눗방울',
    ar: 'فقاعات الحروف',
  },
  'Hello! Let’s learn together.': {
    ur: 'سلام! آئیں مل کر سیکھیں۔',
    ko: '안녕! 함께 배워요.',
    ar: 'مرحبًا! لنتعلّم معًا.',
  },
  'The one-time purchase is not available in this build yet.': {
    ur: 'اس ورژن میں ایک بار کی خریداری ابھی دستیاب نہیں ہے۔',
    ko: '이 빌드에서는 아직 일회성 구매를 할 수 없어요.',
    ar: 'الشراء لمرة واحدة غير متاح في هذا الإصدار بعد.',
  },
  'Premium is unlocked for your Google Play account. Enjoy the full learning library!':
    {
      ur: 'آپ کے Google Play اکاؤنٹ کے لیے پریمیم کھل گیا ہے۔ تمام تعلیمی سرگرمیوں سے لطف اٹھائیں!',
      ko: 'Google Play 계정의 프리미엄이 열렸어요. 모든 학습 활동을 즐겨요!',
      ar: 'تم فتح بريميوم لحسابك في Google Play. استمتع بكل الأنشطة التعليمية!',
    },
  'The store did not confirm the purchase yet.': {
    ur: 'اسٹور نے ابھی خریداری کی تصدیق نہیں کی۔',
    ko: '스토어에서 아직 구매를 확인하지 않았어요.',
    ar: 'لم يؤكد المتجر عملية الشراء بعد.',
  },
  'Purchase canceled.': {
    ur: 'خریداری منسوخ ہو گئی۔',
    ko: '구매가 취소됐어요.',
    ar: 'أُلغي الشراء.',
  },
  'Purchases are not available in this build yet.': {
    ur: 'اس ورژن میں خریداری ابھی دستیاب نہیں ہے۔',
    ko: '이 빌드에서는 아직 구매할 수 없어요.',
    ar: 'عمليات الشراء غير متاحة في هذا الإصدار بعد.',
  },
  'Your ABC Friends purchase has been restored.': {
    ur: 'آپ کی ABC Friends کی خریداری بحال ہو گئی ہے۔',
    ko: 'ABC Friends 구매가 복원됐어요.',
    ar: 'تمت استعادة مشترياتك في ABC Friends.',
  },
  'No ABC Friends purchase was found for this Google Play account.': {
    ur: 'اس Google Play اکاؤنٹ کے لیے ABC Friends کی کوئی خریداری نہیں ملی۔',
    ko: '이 Google Play 계정에서 ABC Friends 구매 내역을 찾지 못했어요.',
    ar: 'لم يُعثر على مشتريات ABC Friends لهذا الحساب في Google Play.',
  },
  'Invite a friend to ABC Friends': {
    ur: 'دوست کو ABC Friends کی دعوت دیں',
    ko: '친구를 ABC Friends에 초대해요',
    ar: 'ادعُ صديقًا إلى ABC Friends',
  },
  'ABC Friends celebration': {
    ur: 'ABC Friends کا جشن',
    ko: 'ABC Friends 축하',
    ar: 'احتفال ABC Friends',
  },
  '{animal}, Premium animal sound. Ask a grown-up to unlock.': {
    ur: '{animal}، پریمیم جانور کی آواز۔ کھولنے کے لیے کسی بڑے سے کہیں۔',
    ko: '{animal}, 프리미엄 동물 소리예요. 보호자에게 열어 달라고 하세요.',
    ar: '{animal}، صوت حيوان بريميوم. اطلب من شخص بالغ فتحه.',
  },
  'Add {animal} to your groove': {
    ur: 'اپنی دھن میں {animal} شامل کریں',
    ko: '리듬에 {animal} 추가',
    ar: 'أضف {animal} إلى إيقاعك',
  },
  'Remove {animal} to your groove': {
    ur: 'اپنی دھن سے {animal} ہٹائیں',
    ko: '리듬에서 {animal} 빼기',
    ar: 'أزل {animal} من إيقاعك',
  },
  '{name}, beat {beat}, {state}': {
    ur: '{name}، تھاپ {beat}، {state}',
    ko: '{name}, {beat}번째 박자, {state}',
    ar: '{name}، النبضة {beat}، {state}',
  },
  on: {
    ur: 'چالو',
    ko: '켜짐',
    ar: 'مفعّل',
  },
  off: {
    ur: 'بند',
    ko: '꺼짐',
    ar: 'متوقف',
  },
  'Unlock letter {letter}': {
    ur: 'حرف {letter} کھولیں',
    ko: '{letter} 글자 열기',
    ar: 'افتح الحرف {letter}',
  },
  'Hear letter {letter}': {
    ur: 'حرف {letter} سنیں',
    ko: '{letter} 글자 듣기',
    ar: 'استمع إلى الحرف {letter}',
  },
  'Press and hold to continue to Google Play · {price}': {
    ur: 'Google Play پر جانے کے لیے دبا کر رکھیں · {price}',
    ko: 'Google Play로 이동하려면 길게 누르세요 · {price}',
    ar: 'اضغط باستمرار للمتابعة إلى Google Play · {price}',
  },
  'Hold to continue · {price}': {
    ur: 'آگے بڑھنے کے لیے دبا کر رکھیں · {price}',
    ko: '계속하려면 길게 누르세요 · {price}',
    ar: 'اضغط باستمرار للمتابعة · {price}',
  },
  'Find the first letter in {word}.': {
    ur: '{word} کا پہلا حرف تلاش کریں۔',
    ko: '{word}의 첫 글자를 찾아요.',
    ar: 'اعثر على الحرف الأول في {word}.',
  },
  "Let's trace the big letter {letter} with your finger.": {
    ur: 'آئیں اپنی انگلی سے بڑا حرف {letter} لکھیں۔',
    ko: '손가락으로 큰 글자 {letter}을 따라 써 봐요.',
    ar: 'لنتتبّع الحرف الكبير {letter} بإصبعك.',
  },
  "Let's trace the small letter {letter} with your finger.": {
    ur: 'آئیں اپنی انگلی سے چھوٹا حرف {letter} لکھیں۔',
    ko: '손가락으로 작은 글자 {letter}을 따라 써 봐요.',
    ar: 'لنتتبّع الحرف الصغير {letter} بإصبعك.',
  },
  'Trace the big letter with your finger to earn a star!': {
    ur: 'ستارہ جیتنے کے لیے اپنی انگلی سے بڑا حرف لکھیں!',
    ko: '손가락으로 큰 글자를 따라 쓰고 별을 받아요!',
    ar: 'تتبّع الحرف الكبير بإصبعك لتحصل على نجمة!',
  },
  'Trace the small letter with your finger to earn a star!': {
    ur: 'ستارہ جیتنے کے لیے اپنی انگلی سے چھوٹا حرف لکھیں!',
    ko: '손가락으로 작은 글자를 따라 쓰고 별을 받아요!',
    ar: 'تتبّع الحرف الصغير بإصبعك لتحصل على نجمة!',
  },
  'Show activity {index} of {total}: {title}': {
    ur: 'سرگرمی {index} از {total} دکھائیں: {title}',
    ko: '활동 {index} / {total} 보기: {title}',
    ar: 'اعرض النشاط {index} من {total}: {title}',
  },
  'Try ABC Friends, a playful app for learning letters and animals! Find it on Google Play: {url}':
    {
      ur: 'ABC Friends آزمائیں، حروف اور جانور سیکھنے کی مزے دار ایپ! Google Play پر حاصل کریں: {url}',
      ko: '글자와 동물을 즐겁게 배우는 ABC Friends를 만나 보세요! Google Play에서 받으세요: {url}',
      ar: 'جرّب ABC Friends، تطبيقًا ممتعًا لتعلّم الحروف والحيوانات! احصل عليه من Google Play: {url}',
    },
  'We earned {stars} stars in ABC Friends! 🎉 Come celebrate and learn with us: {url}':
    {
      ur: 'ہم نے ABC Friends میں {stars} ستارے جیتے! 🎉 ہمارے ساتھ جشن منائیں اور سیکھیں: {url}',
      ko: 'ABC Friends에서 별 {stars}개를 받았어요! 🎉 함께 축하하고 배워요: {url}',
      ar: 'حصلنا على {stars} نجوم في ABC Friends! 🎉 تعال احتفل وتعلّم معنا: {url}',
    },
  'GET IT ON': {
    ur: 'حاصل کریں',
    ko: '다운로드하기',
    ar: 'احصل عليه من',
  },
  'A grown-up must hold to open Google Play checkout. Google Play asks you to confirm the purchase before charging.':
    {
      ur: 'Google Play پر خریداری کھولنے کے لیے کسی بڑے کو دبا کر رکھنا ہوگا۔ رقم لینے سے پہلے Google Play خریداری کی تصدیق مانگتا ہے۔',
      ko: 'Google Play 결제를 열려면 보호자가 길게 눌러야 해요. 금액이 청구되기 전에 Google Play에서 구매 확인을 요청해요.',
      ar: 'يجب أن يضغط شخص بالغ باستمرار لفتح الدفع في Google Play. يطلب Google Play تأكيد الشراء قبل خصم المبلغ.',
    },
  'Where does {animal} live?': {
    ur: '{animal} کہاں رہتا ہے؟',
    ko: '{animal}은(는) 어디에 살까요?',
    ar: 'أين يعيش {animal}؟',
  },
  '{animal} home': {
    ur: '{animal} کا گھر',
    ko: '{animal}의 집',
    ar: 'بيت {animal}',
  },
  'Meet {animal}': {
    ur: '{animal} سے ملیں',
    ko: '{animal}을(를) 만나요',
    ar: 'تعرّف على {animal}',
  },
  '{animal} is hungry': {
    ur: '{animal} بھوکا ہے',
    ko: '{animal} 배고파요',
    ar: '{animal} جائع',
  },
  'Feed {animal} {food}': {
    ur: '{animal} کو {food} کھلائیں',
    ko: '{animal}에게 {food} 주기',
    ar: 'أطعم {animal} {food}',
  },
  '{count} of {total}': {
    ur: '{total} میں سے {count}',
    ko: '총 {total}개 중 {count}개',
    ar: '{count} من {total}',
  },
  'Can you find the letter {letter}?': {
    ur: 'کیا آپ حرف {letter} ڈھونڈ سکتے ہیں؟',
    ko: '{letter} 글자를 찾을 수 있을까요?',
    ar: 'هل يمكنك العثور على الحرف {letter}؟',
  },
  'Can you guess which animal starts with {letter}?': {
    ur: 'کیا آپ بتا سکتے ہیں کہ کس جانور کا نام {letter} سے شروع ہوتا ہے؟',
    ko: '{letter} 글자로 시작하는 동물을 맞혀 볼까요?',
    ar: 'هل يمكنك تخمين الحيوان الذي يبدأ اسمه بالحرف {letter}؟',
  },
  'You found the {animal} twins!': {
    ur: 'آپ نے {animal} کی جوڑی ڈھونڈ لی!',
    ko: '{animal} 짝을 찾았어요!',
    ar: 'وجدت زوج {animal}!',
  },
  'Find {letter} in Find the Letter. Tap it to earn the {animal} sticker.': {
    ur: 'حرف ڈھونڈنے کے کھیل میں {letter} تلاش کریں۔ {animal} کا اسٹیکر جیتنے کے لیے اسے دبائیں۔',
    ko: '글자 찾기에서 {letter}을 찾아 눌러요. {animal} 스티커를 받을 수 있어요.',
    ar: 'اعثر على {letter} في لعبة البحث عن الحروف. المسه لتحصل على ملصق {animal}.',
  },
  'Play Count & Feed for a star and a surprise sticker. Keep playing to collect {animal}.':
    {
      ur: 'ستارہ اور سرپرائز اسٹیکر جیتنے کے لیے گنتی اور کھلانے والا کھیل کھیلیں۔ {animal} جمع کرنے کے لیے کھیلتے رہیں۔',
      ko: '세고 먹이 주기를 하면 별과 깜짝 스티커를 받아요. 계속 놀며 {animal} 스티커를 모아요.',
      ar: 'العب العدّ والإطعام لتحصل على نجمة وملصق مفاجأة. واصل اللعب لجمع {animal}.',
    },
  'Collect the {animal} sticker to unlock facts': {
    ur: 'معلومات کھولنے کے لیے {animal} کا اسٹیکر جمع کریں',
    ko: '{animal} 스티커를 모으면 재미있는 사실이 열려요',
    ar: 'اجمع ملصق {animal} لفتح المعلومات',
  },
  'Make a confetti burst for {animal}': {
    ur: '{animal} کے لیے رنگین کاغذ اڑائیں',
    ko: '{animal}을(를) 위해 꽃가루를 터뜨려요',
    ar: 'انثر القصاصات الملوّنة من أجل {animal}',
  },
  'Hello {child}! Let’s learn and play together.': {
    ur: 'سلام {child}! آئیں مل کر سیکھیں اور کھیلیں۔',
    ko: '안녕, {child}! 함께 배우고 놀아요.',
    ar: 'مرحبًا {child}! لنتعلّم ونلعب معًا.',
  },
  'Hi, {child}!': {
    ur: 'سلام، {child}!',
    ko: '안녕, {child}!',
    ar: 'أهلًا، {child}!',
  },
  'Tap the lowercase letter for {letter}': {
    ur: 'حرف {letter} کا چھوٹا حرف چنیں',
    ko: '{letter} 글자의 소문자를 눌러요',
    ar: 'المس الحرف الصغير المقابل للحرف {letter}',
  },
  Goat: {
    ur: 'بکری',
    ko: '염소',
    ar: 'ماعز',
  },
  Bird: {
    ur: 'پرندہ',
    ko: '새',
    ar: 'طائر',
  },
  Parrot: {
    ur: 'طوطا',
    ko: '앵무새',
    ar: 'ببغاء',
  },
  Fish: {
    ur: 'مچھلی',
    ko: '물고기',
    ar: 'سمكة',
  },
  Horse: {
    ur: 'گھوڑا',
    ko: '말',
    ar: 'حصان',
  },
  'View daily counts': {
    ur: 'روزانہ کے شمار دیکھیں',
    ko: '일별 집계 보기',
    ar: 'عرض الأعداد اليومية',
  },
  'No activity opens for this period.': {
    ur: 'اس مدت میں کوئی سرگرمی نہیں کھولی گئی۔',
    ko: '이 기간에 실행된 활동이 없습니다.',
    ar: 'لم تُفتح أي أنشطة خلال هذه الفترة.',
  },
  'No events recorded for this period.': {
    ur: 'اس مدت میں کوئی ایونٹ ریکارڈ نہیں ہوا۔',
    ko: '이 기간에 기록된 이벤트가 없습니다.',
    ar: 'لم تُسجَّل أي أحداث خلال هذه الفترة.',
  },
} satisfies Record<string, MessageTranslations>;

const patterns = Object.entries(messages)
  .filter(([source]) => /\{\w+\}/.test(source))
  .map(([source, translations]) => {
    const names: string[] = [];
    const parts = source.split(/(\{\w+\})/g).map((part) => {
      if (/^\{\w+\}$/.test(part)) {
        names.push(part.slice(1, -1));
        return ['count', 'total', 'index', 'beat', 'stars'].includes(
          part.slice(1, -1),
        )
          ? '(\\d+)'
          : '(.+?)';
      }
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    });
    return {
      expression: new RegExp(`^${parts.join('')}$`),
      names,
      translations,
    };
  });

export function translateMessage(
  value: string,
  language: keyof MessageTranslations,
  translateParameter: (value: string) => string,
): string | undefined {
  const key = value.trim();
  const exact = (messages as Record<string, MessageTranslations>)[key]?.[
    language
  ];
  if (exact) return value.replace(key, exact);
  for (const { expression, names, translations } of patterns) {
    const match = key.match(expression);
    if (!match) continue;
    const parameters = Object.fromEntries(
      names.map((name, index) => [name, match[index + 1]]),
    );
    const translated = translations[language].replace(
      /\{(\w+)\}/g,
      (_, name: string) => {
        const parameter = parameters[name];
        // Personal names, learning letters, prices and links must remain intact.
        return ['animal', 'name', 'state', 'title', 'food'].includes(name)
          ? translateParameter(parameter)
          : parameter;
      },
    );
    return value.replace(key, translated);
  }
  return undefined;
}
