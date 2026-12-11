export type PrivacyCopy = { en: string; ur: string };

export const privacyPolicyContent = {
  title: { en: 'ABC Friends Privacy Policy', ur: 'ABC Friends کی رازداری کی پالیسی' },
  updated: { en: 'Last updated: December 11, 2026', ur: 'آخری بار اپ ڈیٹ: 11 دسمبر 2026' },
  summary: {
    en: 'ABC Friends is a learning app for children and families. Children can play without creating an account. A child’s optional nickname, avatar, settings, and learning progress stay on the device. ABC Friends does not show ads. An adult can make a one-time Premium purchase. Some eligible families in Pakistan may receive a three-day preview during a limited offer; it ends automatically and does not renew.',
    ur: 'ABC Friends بچوں اور خاندانوں کے لیے ایک تعلیمی ایپ ہے۔ بچے اکاؤنٹ بنائے بغیر کھیل سکتے ہیں۔ بچے کا اختیاری نام، اوتار، ترتیبات اور سیکھنے کی سرگرمیاں ڈیوائس پر رہتی ہیں۔ ABC Friends اشتہارات نہیں دکھاتی۔ کوئی بالغ شخص ایک بار کی Premium خریداری کر سکتا ہے۔ پاکستان کے کچھ اہل خاندانوں کو محدود پیشکش کے دوران تین دن کا preview مل سکتا ہے؛ یہ خود ختم ہو جاتا ہے اور دوبارہ نہیں چلتا۔',
  },
  sections: [
    { title: {"en": "Optional usage analytics", "ur": "اختیاری استعمال کے اعداد و شمار"}, paragraphs: [{"en": "On Android, a parent can choose to share activity navigation, foreground time, interaction and retry counts, round completion and reward counts, language and sound settings, free/trial/Premium access status, parent-area and purchase-flow stages, and story-media loading outcomes with Google Firebase Analytics to help improve the app. This is off by default. Firebase processes an app installation identifier and basic device information. We do not send nicknames, avatars, answers or saved learning progress, and advertising features are disabled. Turning this off stops future collection and clears analytics data on this device; it does not delete data already received by Google. Learning works without analytics.", "ur": "اینڈرائیڈ پر والدین ایپ کو بہتر بنانے کے لیے سرگرمیوں کے درمیان آمدورفت، فعال استعمال کا وقت، استعمال اور دوبارہ کوششوں کی تعداد، مکمل راؤنڈز اور انعامات کی تعداد، زبان اور آواز کی ترتیبات، مفت، آزمائشی یا Premium رسائی کی حالت، والدین کے حصے اور خریداری کے مراحل اور کہانی کی میڈیا فائلیں لوڈ ہونے کے نتائج Google Firebase Analytics کے ساتھ شیئر کر سکتے ہیں۔ یہ پہلے سے بند ہے۔ Firebase ایپ کی انسٹالیشن کی شناخت اور ڈیوائس کی بنیادی معلومات استعمال کرتا ہے۔ ہم نام، اوتار، جوابات یا محفوظ تعلیمی پیش رفت نہیں بھیجتے اور اشتہاری سہولتیں بند ہیں۔ اسے بند کرنے سے آئندہ معلومات جمع ہونا رک جاتا ہے اور اس ڈیوائس کے اینالیٹکس مٹ جاتے ہیں؛ Google کو پہلے موصول معلومات حذف نہیں ہوتیں۔ سیکھنے کے لیے اینالیٹکس ضروری نہیں۔"}] },
    {"title": {"en": "Basic operational metrics", "ur": "کارکردگی کے بنیادی اعداد و شمار"}, "paragraphs": [{"en": "In Android production builds, ABC Friends automatically sends small batches of app-open, activity-open, activity-completion and coarse error or crash counts to our Cloudflare service. We store only daily totals for up to 90 days, not individual event histories. We do not send installation identifiers, child profiles, answers, precise event times, error messages or crash traces. Cloudflare processes network information such as IP addresses to deliver requests and apply short-lived abuse limits; our metrics database does not store it, and Worker request logging is disabled. Pending counts expire on the device after seven days. Counts are approximate and cannot identify unique children or installations. Native crash and app-not-responding counts are available on Android 11 and later, after the next launch. These basic operational counts are separate from optional Firebase Analytics.", "ur": "اینڈرائیڈ کے پروڈکشن ورژن میں ABC Friends ایپ کھلنے، سرگرمی کھلنے، سرگرمی مکمل ہونے اور خرابی یا کریش کے مختصر شمار چھوٹے گروپوں میں ہماری Cloudflare سروس کو خود بھیجتی ہے۔ ہم صرف روزانہ کے مجموعے زیادہ سے زیادہ 90 دن رکھتے ہیں، انفرادی سرگرمیوں کی تاریخ نہیں۔ ہم انسٹالیشن شناخت، بچے کا پروفائل، جوابات، سرگرمی کا درست وقت، خرابی کے پیغامات یا کریش کی تفصیلات نہیں بھیجتے۔ Cloudflare درخواست پہنچانے اور عارضی غلط استعمال کی حد لگانے کے لیے آئی پی پتے جیسی نیٹ ورک معلومات استعمال کرتا ہے؛ ہمارا میٹرکس ڈیٹابیس انہیں محفوظ نہیں کرتا اور Worker کی درخواست لاگنگ بند ہے۔ نہ بھیجے گئے شمار ڈیوائس پر سات دن بعد ختم ہو جاتے ہیں۔ شمار تخمینی ہیں اور ان سے الگ بچوں یا انسٹالیشن کی شناخت نہیں ہوتی۔ مقامی کریش اور ایپ جواب نہ دینے کے شمار اینڈرائیڈ 11 اور بعد کے ورژن میں اگلی بار ایپ کھلنے پر ملتے ہیں۔ یہ بنیادی شمار اختیاری Firebase Analytics سے الگ ہیں۔"}]},
    {
      title: { en: '1. About this policy', ur: '1۔ اس پالیسی کے بارے میں' },
      paragraphs: [
        {
          en: 'This policy explains what ABC Friends keeps on a device, what limited information may be handled by service providers, and how parents can manage or delete information.',
          ur: 'یہ پالیسی بتاتی ہے کہ ABC Friends ڈیوائس پر کون سی معلومات رکھتی ہے، سروس فراہم کرنے والے محدود طور پر کون سی معلومات سنبھال سکتے ہیں، اور والدین معلومات کا انتظام یا انہیں حذف کیسے کر سکتے ہیں۔',
        },
      ],
    },
    {
      title: { en: '2. Information kept on the device', ur: '2۔ ڈیوائس پر محفوظ معلومات' },
      paragraphs: [
        {
          en: 'A parent may choose a short nickname and an animal avatar for a child. The app also saves the selected language and sound settings, letters viewed or traced, activities played, stars, and stickers. This information stays on the device. ABC Friends does not receive the child’s nickname, avatar, or learning progress.',
          ur: 'والدین بچے کے لیے مختصر نام اور جانور کا اوتار منتخب کر سکتے ہیں۔ ایپ منتخب زبان اور آواز کی ترتیبات، دیکھے یا لکھے گئے حروف، کھیلی گئی سرگرمیاں، ستارے اور اسٹیکرز بھی ڈیوائس پر محفوظ کرتی ہے۔ ABC Friends بچے کا نام، اوتار یا سیکھنے کی سرگرمیاں وصول نہیں کرتی۔',
        },
        {
          en: 'Please avoid nicknames that include a child’s full name, school, address, phone number, or other private details. A device backup may keep a copy according to the family’s device settings; that backup is managed by the device provider.',
          ur: 'براہِ کرم ایسا نام نہ رکھیں جس میں بچے کا پورا نام، اسکول، پتہ، فون نمبر یا کوئی اور نجی تفصیل ہو۔ خاندان کی ڈیوائس ترتیبات کے مطابق بیک اَپ میں معلومات کی نقل رہ سکتی ہے؛ اس بیک اَپ کا انتظام ڈیوائس فراہم کرنے والا کرتا ہے۔',
        },
      ],
    },
    {
      title: { en: '3. Voice and sounds', ur: '3۔ آواز اور جانوروں کی آوازیں' },
      paragraphs: [
        {
          en: 'When voice is on, the device can speak letters and words aloud. ABC Friends does not record a child’s voice or recognize spoken speech. The device’s voice feature may handle the text according to its own settings and privacy terms. Animal sounds included in the app play on the device and are not uploaded by ABC Friends.',
          ur: 'آواز فعال ہونے پر ڈیوائس حروف اور الفاظ سنا سکتی ہے۔ ABC Friends بچے کی آواز ریکارڈ نہیں کرتی اور بولی گئی بات کو شناخت نہیں کرتی۔ ڈیوائس کی آواز کی سہولت متن کو اپنی ترتیبات اور رازداری کی شرائط کے مطابق سنبھال سکتی ہے۔ ایپ میں شامل جانوروں کی آوازیں ڈیوائس پر چلتی ہیں اور ABC Friends انہیں اپ لوڈ نہیں کرتی۔',
        },
      ],
    },
    {
      title: { en: '4. Service providers and sharing', ur: '4۔ سروس فراہم کرنے والے اور معلومات کا اشتراک' },
      paragraphs: [
        {
          en: 'ABC Friends does not sell children’s information or share a child’s nickname, avatar, or learning progress. To provide app features, process adult purchases, and keep services safe and reliable, service providers may handle limited information about the app and device or errors. ABC Friends does not link this information to a child’s profile or progress.',
          ur: 'ABC Friends بچوں کی معلومات فروخت نہیں کرتی اور بچے کا نام، اوتار یا سیکھنے کی سرگرمیاں شیئر نہیں کرتی۔ ایپ کی سہولتیں فراہم کرنے، بالغوں کی خریداری مکمل کرنے اور سروس کو محفوظ اور قابلِ اعتماد رکھنے کے لیے سروس فراہم کرنے والے ایپ اور ڈیوائس یا خرابی سے متعلق محدود معلومات سنبھال سکتے ہیں۔ ABC Friends ان معلومات کو بچے کے پروفائل یا سرگرمیوں سے منسلک نہیں کرتی۔',
        },
        {
          en: 'If a parent contacts us, we receive the email address and message so we can reply. We may share information when required by law or when necessary to protect someone’s safety, the app, or our legal rights. App stores and device providers may separately process information under their own privacy policies.',
          ur: 'والدین کے رابطہ کرنے پر جواب دینے کے لیے ہمیں ان کا ای میل پتہ اور پیغام موصول ہوتا ہے۔ قانون کے تقاضے کے تحت یا کسی کی حفاظت، ایپ یا اپنے قانونی حقوق کے تحفظ کے لیے ہم معلومات شیئر کر سکتے ہیں۔ ایپ اسٹور اور ڈیوائس فراہم کرنے والے اپنی رازداری کی پالیسیوں کے تحت الگ سے معلومات سنبھال سکتے ہیں۔',
        },
      ],
    },
    {
      title: { en: '5. Purchases', ur: '5۔ خریداری' },
      paragraphs: [
        {
          en: 'An adult may make a one-time Premium purchase through the app store. The store handles payment details and shares purchase status so Premium can be unlocked or restored. ABC Friends does not receive card or bank details. The purchase does not renew automatically. Existing subscribers may keep Premium through any period they have already paid for; the store manages any related renewal or cancellation. During a limited launch offer, eligible users in Pakistan may receive a three-day Premium preview. It ends automatically, takes no payment, and does not renew.',
          ur: 'کوئی بالغ شخص ایپ اسٹور کے ذریعے ایک بار کی Premium خریداری کر سکتا ہے۔ ادائیگی کی تفصیلات اسٹور سنبھالتا ہے اور Premium کھولنے یا بحال کرنے کے لیے خریداری کی حالت بتاتا ہے۔ ABC Friends کو کارڈ یا بینک کی تفصیلات موصول نہیں ہوتیں۔ خریداری خودکار طور پر دوبارہ نہیں ہوتی۔ پہلے سے موجود سبسکرائبرز ادا شدہ مدت کے اختتام تک Premium استعمال کر سکتے ہیں؛ اس سے متعلق تجدید یا منسوخی اسٹور سنبھالتا ہے۔ محدود لانچ پیشکش کے دوران پاکستان کے اہل صارفین کو تین دن کا Premium preview مل سکتا ہے۔ یہ خود ختم ہوتا ہے، ادائیگی نہیں لیتا اور دوبارہ نہیں چلتا۔',
        },
      ],
    },
    {
      title: { en: '6. Keeping and deleting information', ur: '6۔ معلومات محفوظ رکھنا اور حذف کرنا' },
      paragraphs: [
        {
          en: 'Information saved on the device remains there until a parent resets the relevant app data, clears ABC Friends from the device, or uninstalls the app. “Reset all progress” clears learning activity, stars, and stickers; the child’s nickname, avatar, and preferences remain. To remove all app data, use the device’s app-storage settings or uninstall ABC Friends. A device backup may keep a copy according to the device provider’s settings.',
          ur: 'ڈیوائس پر محفوظ معلومات اس وقت تک رہتی ہیں جب تک والدین متعلقہ ایپ ڈیٹا ری سیٹ نہ کریں، ڈیوائس سے ABC Friends کا ڈیٹا صاف نہ کریں یا ایپ اَن انسٹال نہ کریں۔ “ساری سرگرمیاں مٹائیں” سے سیکھنے کی سرگرمیاں، ستارے اور اسٹیکرز مٹتے ہیں؛ بچے کا نام، اوتار اور ترجیحات باقی رہتی ہیں۔ ایپ کا تمام ڈیٹا ہٹانے کے لیے ڈیوائس کی ایپ اسٹوریج ترتیبات استعمال کریں یا ABC Friends اَن انسٹال کریں۔ ڈیوائس فراہم کرنے والے کی ترتیبات کے مطابق بیک اَپ میں نقل رہ سکتی ہے۔',
        },
        {
          en: 'You can ask us to delete a support email or other information we control by writing to info@021labs.online. We keep support emails only as long as needed to respond and follow up, or to meet legal and security obligations.',
          ur: 'آپ info@021labs.online پر لکھ کر مدد کے لیے بھیجی گئی ای میل یا ہمارے زیرِ اختیار دوسری معلومات حذف کرنے کی درخواست کر سکتے ہیں۔ ہم مدد کی ای میلز صرف جواب دینے، پیروی کرنے یا قانونی اور حفاظتی ذمہ داریاں پوری کرنے کے لیے ضروری مدت تک رکھتے ہیں۔',
        },
      ],
    },
    {
      title: { en: '7. Children and parents’ choices', ur: '7۔ بچے اور والدین کے اختیارات' },
      paragraphs: [
        {
          en: 'Children can use the learning activities without sharing personal information or creating an online account. Parents can turn off voice in the app settings and reset the child’s learning progress at any time. If you believe a child has sent us personal information, contact us and we will review the request and delete it where appropriate. Privacy rights may vary by location and may include access, correction, deletion, or a complaint to a privacy regulator.',
          ur: 'بچے ذاتی معلومات دیے یا آن لائن اکاؤنٹ بنائے بغیر سیکھنے کی سرگرمیاں استعمال کر سکتے ہیں۔ والدین کسی بھی وقت ایپ کی ترتیبات میں آواز بند اور بچے کی سیکھنے کی سرگرمیاں ری سیٹ کر سکتے ہیں۔ اگر آپ کو لگے کہ کسی بچے نے ہمیں ذاتی معلومات بھیجی ہیں تو رابطہ کریں؛ ہم درخواست دیکھ کر مناسب صورت میں معلومات حذف کریں گے۔ رازداری کے حقوق مقام کے لحاظ سے مختلف ہو سکتے ہیں اور ان میں معلومات تک رسائی، درستگی، حذف یا نگران ادارے سے شکایت شامل ہو سکتی ہے۔',
        },
      ],
    },
    {
      title: { en: '8. Security and changes', ur: '8۔ حفاظت اور پالیسی میں تبدیلیاں' },
      paragraphs: [
        {
          en: 'We limit the information the app needs and use reasonable safeguards to protect it. A child’s profile and learning information stay on the device. Parents should keep the device up to date and use its screen lock. If a future feature needs to collect or share a child’s personal information, we will update this policy and seek parental permission where required before enabling it. We will update the date above when this policy changes and provide an in-app notice for important changes.',
          ur: 'ہم ایپ کو درکار معلومات محدود رکھتے ہیں اور ان کی حفاظت کے لیے مناسب اقدامات کرتے ہیں۔ بچے کا پروفائل اور سیکھنے کی معلومات ڈیوائس پر رہتی ہیں۔ والدین ڈیوائس کو اپ ڈیٹ رکھیں اور اس پر اسکرین لاک استعمال کریں۔ اگر مستقبل کی کسی سہولت کو بچے کی ذاتی معلومات جمع یا شیئر کرنے کی ضرورت ہوئی تو اسے فعال کرنے سے پہلے یہ پالیسی اپ ڈیٹ کی جائے گی اور جہاں ضروری ہو والدین کی اجازت لی جائے گی۔ پالیسی میں تبدیلی پر اوپر دی گئی تاریخ اپ ڈیٹ ہوگی اور اہم تبدیلیوں کی اطلاع ایپ میں دی جائے گی۔',
        },
      ],
    },
  ] satisfies { title: PrivacyCopy; paragraphs: PrivacyCopy[] }[],
  contactTitle: { en: 'Privacy questions or requests', ur: 'رازداری سے متعلق سوال یا درخواست' },
  contactBody: {
    en: 'A parent or guardian can contact ABC Friends at:',
    ur: 'والدین یا سرپرست ABC Friends سے یہاں رابطہ کر سکتے ہیں:',
  },
  email: 'info@021labs.online',
  emailSubject: 'ABC Friends Privacy Request',
} as const;
