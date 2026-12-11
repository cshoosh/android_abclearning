/** New UI copy belongs here. TypeScript requires every supported translation.
 * Use {named} placeholders for dynamic messages; preserve them in each locale. */
import type { AppLanguage } from '.';

export type MessageTranslations = Record<Exclude<AppLanguage, 'en'>, string>;
export const messages = {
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
