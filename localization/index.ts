import { messages, translateMessage } from './messages';

export const languageMetadata = {
  en: { label: 'English', nativeLabel: 'English', direction: 'ltr', speechLocale: 'en-US' },
  ar: { label: 'Arabic', nativeLabel: 'العربية', direction: 'rtl', speechLocale: 'ar-SA' },
  ur: { label: 'Urdu', nativeLabel: 'اردو', direction: 'rtl', speechLocale: 'ur-PK' },
  ko: { label: 'Korean', nativeLabel: '한국어', direction: 'ltr', speechLocale: 'ko-KR' },
} as const;
export type AppLanguage = keyof typeof languageMetadata;
export function getSupportedLanguages(_regionCode?: string | null): AppLanguage[] {
  return Object.keys(languageMetadata) as AppLanguage[];
}
export function getLanguageOptions(regionCode?: string | null): Array<{ code: AppLanguage; label: string; nativeLabel: string; direction: string; speechLocale: string }> {
  return getSupportedLanguages(regionCode).map(code => ({ code, ...languageMetadata[code] }));
}
export function normalizeAppLanguage(language: unknown): AppLanguage {
  return language === 'ar' || language === 'ur' || language === 'ko' ? language : 'en';
}

const korean: Record<string, string> = Object.assign({
  'HELLO, LITTLE EXPLORER': '안녕, 꼬마 탐험가!',
  'Welcome to ABC Friends!': 'ABC Friends에 오신 것을 환영해요!',
  'Let’s Learn!': '함께 배워요!', 'A happy little world of letters and animals.': '글자와 동물이 가득한 즐거운 세상이에요.',
  'Tap a friend to play peekaboo!': '친구를 눌러 까꿍 놀이를 해요!',
  'Choose a friend': '친구를 골라요', 'Pick an animal to be your little buddy.': '나의 동물 친구를 골라요.',
  'Sound on?': '소리를 켤까요?', 'You can change this later with a grown-up.': '나중에 어른과 함께 바꿀 수 있어요.',
  'Next': '다음', 'Let’s play!': '함께 놀아요!', 'Sound on': '소리 켜기', 'Sound off': '소리 끄기',
  'Music on': '음악 켜기', 'Music off': '음악 끄기',
  'Welcome': '환영해요', 'Choose an activity': '활동을 골라요', 'Tap a picture and let’s play.': '그림을 눌러 놀이를 시작해요.',
  'Animal Homes': '동물의 집', 'Which letter starts this word?': '이 단어는 어떤 글자로 시작할까요?',
  'Which letter starts this animal’s name?': '이 동물 이름은 어떤 글자로 시작할까요?',
  'Which animal starts with this letter?': '이 글자로 시작하는 동물은 무엇일까요?',
  'Hear the letter and animal': '글자와 동물 이름 듣기', 'Tap the matching animal': '맞는 동물을 눌러요',
  'Tap an animal to hear its sound!': '동물을 눌러 소리를 들어 보세요!',
  'Trace the big letter with your finger to earn a star!': '손가락으로 큰 글자를 따라 쓰고 별을 받아요!',
  'You earned a star! Trace the next letter.': '별을 받았어요! 다음 글자를 따라 써 봐요.',
  'Follow the letter shape. Little lines are okay!': '글자 모양을 따라가요. 삐뚤어도 괜찮아요!',
  'Pick the name of this color': '이 색깔의 이름을 골라요', 'Pick the name of this shape': '이 모양의 이름을 골라요',
  'How many stars?': '별이 몇 개일까요?', 'Getting our jungle ready…': '정글을 준비하고 있어요…',
  'Finish an activity to earn a star and a sticker reward.': '활동을 완료하고 별과 스티커를 받아요.',
  'COLLECTED ✓': '모았어요 ✓', 'That’s Red! 🌈': '빨간색이에요! 🌈',
  '🔊 Tap me to hear a hello!': '🔊 누르면 인사말을 들을 수 있어요!', 'Learn ABC': '알파벳 배우기', 'Letters & words': '글자와 단어',
  'Trace Letters': '글자 따라 쓰기', 'Draw with a finger': '손가락으로 그려요', 'Animal Sounds': '동물 소리',
  'Meet animal friends': '동물 친구 만나기', 'Meet A to Z animal friends': 'A부터 Z까지 동물 친구 만나기',
  'Listen and tap': '듣고 눌러요', 'Match Game': '짝 맞추기', 'Pair letters & animals': '글자와 동물 짝짓기',
  'Colors & Shapes': '색깔과 모양', 'See, say and play': '보고, 말하고, 놀아요', 'Mini Games': '미니 게임',
  'Eight changing mini-games': '계속 바뀌는 여덟 가지 미니 게임', 'Sticker Book': '스티커 모음', 'Your animal friends': '나의 동물 친구들',
  'Feed a hungry friend': '배고픈 친구에게 먹이 주기', 'Find where friends live': '친구들의 집 찾기', 'Find the animal twins': '같은 동물 찾기',
  'Parent': '보호자', 'Grown-ups only area': '보호자 전용 공간', 'Hi,': '안녕,', 'Parent Dashboard': '보호자 대시보드',
  'Family controls': '가족 설정', 'Premium': '프리미엄', '⭐ Premium active': '⭐ 프리미엄 이용 중', 'Unlock every activity': '모든 활동 열기',
  'Progress': '진행 상황', 'See activities and stars': '활동과 별 보기', 'Settings': '설정', 'Sound, profile and reset': '소리, 프로필 및 초기화',
  'Privacy & help': '개인정보 및 도움말', 'Privacy, terms and support': '개인정보, 이용 약관 및 지원', 'Done ✕': '완료 ✕',
  'Little explorer': '꼬마 탐험가', 'activities': '활동', 'Child Progress': '아이의 진행 상황', 'Letters explored': '살펴본 글자',
  'Letters traced': '따라 쓴 글자', 'Activities played': '완료한 활동', 'Stars earned': '모은 별', 'This week': '이번 주',
  'activities completed': '개의 활동 완료', 'days played': '일 동안 놀이함', 'No activities completed in the last 7 days.': '지난 7일 동안 완료한 활동이 없어요.',
  'Practice suggestion': '연습 제안', 'Trace this letter together:': '함께 이 글자를 따라 써 봐요:', 'Grown-up tip': '보호자 팁',
  'Trace the letter in the air together, then find something that begins with it.': '함께 공중에 글자를 그린 다음, 이 글자로 시작하는 것을 찾아보세요.',
  'All letters explored': '모든 글자를 살펴봤어요', "Today's 5-minute adventure": '오늘의 5분 모험', 'Today’s 5-minute adventure': '오늘의 5분 모험', 'A little learning journey for today.': '오늘의 즐거운 배움 여행이에요.',
  'Animal Band': '동물 밴드', 'Make a song with your animal friends.': '동물 친구들과 노래를 만들어요.',
  'Story Quest': '이야기 모험', 'Follow Lion across the river.': '사자와 함께 강을 건너요.',
  'A trail of tiny bubbles leads to the glowing shell. Follow it through the pond!': '작은 거품 길이 빛나는 등껍질로 이어져요. 연못을 따라가요!', 'The picnic basket is hidden in the bamboo grove. Follow the lanterns to find it!': '피크닉 바구니가 대나무 숲에 숨었어요. 등불을 따라 찾아봐요!', 'Find the first letter in SHELL.': 'SHELL의 첫 글자를 찾아요.', 'Find the first letter in MOON.': 'MOON의 첫 글자를 찾아요.', 'The bubbles lead to Turtle’s glowing shell.': '거품 길이 거북이의 빛나는 등껍질로 이어져요.', 'Follow the lanterns to Panda’s lost picnic basket.': '등불을 따라 판다의 잃어버린 피크닉 바구니를 찾아요.',
  'Every Story Quest adventure': '모든 이야기 모험', 'Find the first letter in BOAT.': 'BOAT의 첫 글자를 찾아요.', 'Find the first letter in LOG.': 'LOG의 첫 글자를 찾아요.', 'Choose an ending for your story.': '이야기의 결말을 골라요.', 'You found the first letter!': '첫 글자를 찾았어요!', 'Getting your story ready…': '이야기를 준비하고 있어요…', 'Follow the bubble trail': '거품 길을 따라가요', 'Step across the lily pads': '연잎을 밟고 건너가요', 'Follow the lanterns': '등불을 따라가요', 'Follow the pawprints': '발자국을 따라가요',
  'Choose a jungle story to play!': '플레이할 정글 이야기를 골라요!', 'PICK AN ADVENTURE': '모험을 골라요', 'Start this story': '이 이야기 시작하기', 'Choose another story': '다른 이야기 고르기',
  'Lion and the Lost Star': '사자와 사라진 별', 'Help Lion bring his star home.': '사자가 별을 집으로 가져가도록 도와줘요.',
  'Turtle and the Glow Shell': '거북이와 빛나는 조개', 'Find Turtle’s glowing shell.': '거북이의 빛나는 조개를 찾아요.', 'Turtle lost a glowing shell. Will you help find it?': '거북이가 빛나는 조개를 잃어버렸어요. 함께 찾아볼까요?', 'The glow shell is across the river! Which way should we go?': '빛나는 조개가 강 건너에 있어요! 어느 길로 갈까요?',
  'We found the glow shell! What should Turtle do with it?': '빛나는 조개를 찾았어요! 거북이는 어떻게 하면 좋을까요?', 'Share the shell light with friends': '조개의 빛을 친구들과 나누기', 'Set it on the wishing tree': '소원 나무에 놓기', 'Turtle shared the shell light. The jungle sparkled all night!': '거북이가 조개의 빛을 친구들과 나눴어요. 밤새 정글이 반짝였어요!', 'The glow shell lit the wishing tree. Everyone made a wish!': '빛나는 조개가 소원 나무를 밝혔어요. 모두가 소원을 빌었어요!',
  'Panda and the Moon Picnic': '판다와 달빛 소풍', 'Bring Panda’s picnic basket back.': '판다의 소풍 바구니를 찾아줘요.', 'Panda’s picnic basket floated across the river. Can you bring it back?': '판다의 소풍 바구니가 강 건너로 떠내려갔어요. 다시 가져올 수 있나요?', 'The picnic basket is across the river! Which way should we go?': '소풍 바구니가 강 건너에 있어요! 어느 길로 갈까요?', 'We found the picnic basket! What should Panda do?': '소풍 바구니를 찾았어요! 판다는 어떻게 하면 좋을까요?', 'Share the picnic with friends': '소풍 음식을 친구들과 나누기', 'Save a treat for Owl': '부엉이를 위해 간식 남겨두기', 'Panda shared the picnic. All the jungle friends had a feast!': '판다가 소풍 음식을 나눠서 정글 친구들이 함께 맛있는 식사를 했어요!', 'Panda saved a treat for Owl. They watched the moon together!': '판다가 부엉이를 위해 간식을 남겼어요. 둘은 함께 달을 바라봤어요!',
  'STORY QUEST • JUNGLE MISSION': '이야기 모험 • 정글 임무', 'Lion lost a little star. Will you help him find it?': '사자가 작은 별을 잃어버렸어요. 함께 찾아볼까요?',
  'The star is across the river! Which way should we go?': '별이 강 건너에 있어요! 어느 길로 갈까요?', 'A firefly left a letter clue. Find the first letter in STAR.': '반딧불이가 글자 힌트를 남겼어요. STAR의 첫 글자를 찾아요.',
  'A firefly says: find the first letter in BOAT.': '반딧불이가 말해요: BOAT의 첫 글자를 찾아요.', 'A firefly says: find the first letter in LOG.': '반딧불이가 말해요: LOG의 첫 글자를 찾아요.',
  'B is the first letter in BOAT! You found it!': 'BOAT의 첫 글자는 B예요! 찾았어요!', 'L is the first letter in LOG! You found it!': 'LOG의 첫 글자는 L이에요! 찾았어요!',
  'The leaf boat brought us to a sleepy turtle.': '나뭇잎 배를 타고 졸린 거북이에게 도착했어요.', 'We hopped across and met a friendly frog.': '폴짝 건너가 다정한 개구리를 만났어요.',
  'We found the star! What should Lion do with it?': '별을 찾았어요! 사자는 별을 어떻게 하면 좋을까요?', 'You shared the starlight! The whole jungle shines tonight.': '별빛을 친구들과 나눴어요! 오늘 밤 정글이 환하게 빛나요.',
  'You placed the star on the wishing tree. Everyone gets a wish!': '소원 나무에 별을 올렸어요. 모두가 소원을 빌 수 있어요!', 'Leave Story Quest': '이야기 모험 나가기', 'Adventure progress': '모험 진행 상황', 'Hear the story': '이야기 듣기',
  'Start the adventure': '모험 시작하기', 'Sail in the leaf boat': '나뭇잎 배 타기', 'Hop across the log bridge': '통나무 다리 건너기', 'Find the first letter in STAR.': 'STAR의 첫 글자를 찾아요!', 'You found the star letter!': '별의 첫 글자를 찾았어요!',
  'Share the light with friends': '친구들과 빛 나누기', 'Put it on the wishing tree': '소원 나무에 걸기', 'Play the adventure again': '모험 다시 하기',
  'Build a Little Story': '짧은 이야기 만들기', 'Pick a friend, a place, and a surprise.': '친구와 장소, 깜짝 선물을 골라요.',
  'You are the story maker!': '이야기를 만들어 봐요!', 'Who is your story about?': '누구의 이야기인가요?',
  'Where will your friend go?': '친구가 어디로 갈까요?', 'What will your friend find?': '친구가 무엇을 찾을까요?', 'What should your friend do?': '친구는 무엇을 하면 좋을까요?', 'What did your friend find?': '친구가 무엇을 찾았나요?', 'Share it with friends': '친구들과 나누기', 'Keep it safe': '잘 간직하기', 'You remembered!': '기억했어요!',
  'Your very own story is ready!': '나만의 이야기가 완성됐어요!', 'Read it again': '다시 읽기', 'Read my story': '내 이야기 읽기',
  'Make another story ✨': '새 이야기 만들기 ✨', '‹ Back': '‹ 뒤로', 'PREMIUM': '프리미엄',
  'Sunny Garden': '햇살 정원', 'the Sunny Garden': '햇살 정원', 'Rainbow Lake': '무지개 호수', 'the Rainbow Lake': '무지개 호수',
  'Moonlit Jungle': '달빛 정글', 'the Moonlit Jungle': '달빛 정글', 'a singing golden star': '노래하는 황금 별',
  'a tiny magic drum': '작은 마법 북', 'a bright red balloon': '밝은 빨간 풍선',
  'Featured activities': '추천 활동', 'All activities': '모든 활동', 'FEATURED ACTIVITY': '추천 활동',
  'Teach the Lion!': '사자에게 가르쳐요!', 'He makes silly mistakes. Can you help?': '사자가 엉뚱한 실수를 해요. 도와줄 수 있나요?',
  'Try again': '다시 해봐요', 'Next lesson': '다음 수업', 'Finish lesson': '수업 마치기',
  'Tap the right friend!': '맞는 친구를 눌러요!',
  'Tap its first letter!': '첫 글자를 눌러요!', 'What letter starts this animal?': '이 동물 이름은 어떤 글자로 시작할까요?', 'Hear the animal clue': '동물 힌트 듣기',
  'You taught Lion!': '사자에게 잘 가르쳐 줬어요!', 'Try another lesson pack': '다른 수업 묶음 해보기',
  'Play free lessons again': '무료 수업 다시 하기', 'Unlock 6 more lessons': '수업 6개 더 열기',
  'Lion learned three letters because you helped. A new lesson pack is ready!': '도와줘서 사자가 글자 세 개를 배웠어요. 새 수업 묶음이 준비됐어요!',
  'Lion learned three letters because you helped. You can play these free lessons again.': '도와줘서 사자가 글자 세 개를 배웠어요. 무료 수업을 다시 할 수 있어요.',
  'You are a wonderful teacher! Lion learned three new letters.': '정말 멋진 선생님이에요! 사자가 새 글자 세 개를 배웠어요.',
  'Make a beat with animal sounds!': '동물 소리로 리듬을 만들어 봐요!',
  'Pick at least two friends. Then tap the beat dots or generate a groove.': '친구를 두 명 이상 골라요. 박자 점을 누르거나 리듬을 만들어 보세요.',
  'Three animal sounds are free. Premium opens all six sounds and more ways to mix.': '동물 소리 세 가지를 무료로 사용할 수 있어요. 프리미엄에서는 여섯 가지 소리와 더 다양한 믹싱을 이용할 수 있어요.',
  'Your beat grid': '나의 리듬표', 'Beat kit on · Kick + snare + hats': '비트 키트 켜짐 · 킥 + 스네어 + 하이햇',
  'Beat kit off': '비트 키트 꺼짐', 'Clear stage': '무대 비우기', 'Surprise groove': '깜짝 리듬',
  'Play groove': '리듬 재생', 'Stop': '정지', 'Make another story': '다른 이야기 만들기',
  'Premium unlocks three more animal sounds for your grooves.': '프리미엄에서 동물 소리 세 가지를 더 열어 리듬을 만들 수 있어요.',
  "Today's letter": '오늘의 글자', 'Meet the letter': '글자 만나기', 'Listen & say': '듣고 말해요', 'Trace the letter': '글자 따라 쓰기',
  'Trace this letter with your finger. Take your time!': '손가락으로 글자를 따라 써요. 천천히 해도 괜찮아요!', 'Start tracing': '따라 쓰기 시작',
  'Try it together': '함께 해봐요', 'We found it!': '찾았어요!', 'Adventure complete!': '모험 완료!', 'Step complete': '단계 완료',
  'Ready when you are': '준비되면 시작해요', 'Back to adventure': '모험으로 돌아가기', 'App language': '앱 언어', 'Language': '언어',
  'Close': '닫기', 'Opens language choices': '언어 선택 열기', 'Choose app language': '앱 언어 선택', 'Choose the language for this app.': '앱에서 사용할 언어를 선택해요.',
  'Voice needs a grown-up': '보호자의 도움이 필요해요', 'This device could not start speech in this language. Your app language is saved. Ask a grown-up to install its voice in Android text-to-speech settings.': '이 기기에서 이 언어의 음성을 시작하지 못했어요. 앱 언어는 저장했어요. 보호자에게 Android 텍스트 음성 변환 설정에서 음성을 설치해 달라고 부탁해요.',
  'Later': '나중에', 'Speech setup': '음성 설정', 'If a voice is missing, a grown-up can choose the speech engine and install Urdu or Korean voice data here. Return to the app and test the voice.': '음성이 없다면 보호자가 여기에서 음성 엔진을 선택하고 우르두어 또는 한국어 음성 데이터를 설치할 수 있어요. 앱으로 돌아와 음성을 확인해요.',
  'Open Android voice settings': 'Android 음성 설정 열기', 'Test selected voice': '선택한 음성 확인', 'Open your device accessibility or speech settings to manage voices.': '기기의 접근성 또는 음성 설정에서 음성을 관리해 주세요.',
  'Settings could not open': '설정을 열 수 없어요', 'Open Android Settings, then search for Text-to-speech output and install the selected language voice.': 'Android 설정을 열고 텍스트 음성 변환 출력을 검색한 다음 선택한 언어의 음성을 설치해 주세요.',
  'Voice test': '음성 확인', 'Speech started. If you need offline speech, check that this language voice is downloaded.': '음성이 시작됐어요. 오프라인 음성이 필요하면 이 언어의 음성이 다운로드되었는지 확인해 주세요.',
  'Speech could not start. Open voice settings and install this language voice, then try again.': '음성을 시작하지 못했어요. 음성 설정을 열어 이 언어의 음성을 설치한 다음 다시 시도해 주세요.',
  'No clear result came back. Listen for the sample; if it is silent, install the language voice in settings.': '결과를 확인할 수 없어요. 샘플을 들어 보고 소리가 나지 않으면 설정에서 언어 음성을 설치해 주세요.',
  'English': '영어', 'Urdu': '우르두어', 'Korean': '한국어', 'Child profile': '아이 프로필', 'Optional nickname': '별명 (선택)',
  'Version': '버전',
  'Let’s pop a balloon! Listen for the letter and find it.': '풍선을 터뜨려 봐요! 글자를 듣고 찾아요.',
  'Let’s match animals to their starting letters! Listen and choose.': '동물과 이름의 첫 글자를 짝지어 봐요! 듣고 골라요.',
  'Let’s find the first letter in each animal’s name!': '동물 이름의 첫 글자를 찾아봐요!',
  'Let’s play with colors! Listen and find the right color.': '색깔 놀이를 해요! 듣고 알맞은 색을 찾아요.',
  'Let’s hunt for shapes! Listen and find the right shape.': '모양을 찾아봐요! 듣고 알맞은 모양을 골라요.',
  'Let’s count the stars together! Listen and choose the number.': '별을 함께 세어 봐요! 듣고 숫자를 골라요.',
  'Let’s solve an animal puzzle! Listen and find the animal.': '동물 퍼즐을 풀어 봐요! 듣고 동물을 찾아요.',
  'Let’s pop letter bubbles! Listen and find the matching letter.': '글자 거품을 터뜨려 봐요! 듣고 같은 글자를 찾아요.',
  'Tap a color to find out something fun!': '색깔을 눌러 재미있는 이야기를 알아봐요!',
  'Tap a shape to find out something fun!': '모양을 눌러 재미있는 이야기를 알아봐요!',
  'Did you know?': '알고 있었나요?', 'Can you find...': '찾을 수 있을까요?',
  'Checking code…': '코드를 확인하고 있어요…', 'Verify reviewer code': '검토자 코드 확인', 'Restore purchases': '구매 복원',
  'Tap to feed!': '눌러서 먹이를 줘요!', 'Hear it': '들어 봐요', 'FRIEND': '친구',
  'Drag food to your friend or tap to feed!': '친구에게 먹이를 끌어다 놓거나 눌러서 먹이를 줘요!',
  'Drag the food to your friend': '친구에게 먹이를 끌어다 놓아요',
  'Try dropping the food on your friend.': '친구 위에 먹이를 놓아 보세요.',
  'NOT YET': '아직이에요', 'Interesting facts': '재미있는 이야기', 'Collect sticker to unlock': '스티커를 모아 열어 봐요',
  'Yum yum! ⭐': '냠냠! ⭐',
  'Balloons': '풍선', 'Animal Match': '동물 짝 맞추기', 'First Letter': '첫 글자', 'Colors': '색깔',
  'Shapes': '모양', 'Count': '세기', 'Puzzle': '퍼즐', 'Bubbles': '거품',
  'Optional child nickname': '아이 별명 (선택)', 'Sound controls': '소리 설정', 'Voice': '음성', 'Music': '음악', 'Sound effects': '효과음',
  'ON': '켜짐', 'OFF': '꺼짐', 'Turn voice off': '음성 끄기', 'Turn voice on': '음성 켜기', 'Turn music off': '배경 음악 끄기',
  'Turn music on': '배경 음악 켜기', 'Reset all progress': '진행 상황 모두 초기화', 'Reset this device?': '이 기기의 데이터를 초기화할까요?',
  'Cancel': '취소', 'Reset progress': '진행 상황 초기화', 'Please wait…': '잠시만 기다려 주세요…', 'Grown-ups': '보호자', 'Parent Gate': '보호자 확인',
  'Hold…': '누르고 있어요…', 'Hold here': '여기를 누르고 있어요', 'Opening parent area…': '보호자 공간을 여는 중…',
  'Children can keep enjoying the activities.': '아이들은 계속해서 활동을 즐길 수 있어요.', 'Privacy & Help': '개인정보 및 도움말',
  'Privacy-first by design': '개인정보를 먼저 생각해요', 'Read Privacy Policy': '개인정보 처리방침 읽기', 'Email privacy support': '개인정보 지원팀에 이메일 보내기',
  'Terms of use': '이용 약관', 'Hear the counting prompt': '숫자 세기 안내 듣기', 'Choose buddy': '친구 고르기',
  'Please try again': '다시 시도해 주세요', 'Your purchase could not be completed right now.': '지금은 구매를 완료할 수 없어요.',
  'Email address': '이메일 주소', 'Hello': '안녕', 'friend': '친구', 'Yes!': '맞아요!', 'Yummy!': '맛있어요!',
  'Let’s learn and play together.': '함께 배우고 놀아요.', 'Find the letter A': 'A 글자 찾기',
}, {
  'A perfect match!': '완벽한 짝이에요!', 'All friends found a home! ⭐': '모든 친구가 집을 찾았어요! ⭐',
  'Animal Friends': '동물 친구들', 'Animal pairs': '동물 짝', 'Ask a grown-up': '보호자에게 부탁하기',
  'Ask a grown-up to open the Parent area.': '보호자 공간을 열려면 어른에게 부탁해요.', 'Back': '뒤로', 'Back to parent area': '보호자 공간으로 돌아가기',
  'Can you feed': '먹이를 줄 수 있나요', 'Clear': '지우기', 'Contact': '문의하기', 'Count & Feed': '세고 먹이 주기',
  'Did you know?': '알고 있었나요?', 'Feed another friend': '다른 친구에게 먹이 주기', 'Find something nearby that starts with this letter.': '주변에서 이 글자로 시작하는 것을 찾아봐요.',
  'Find the Letter': '글자 찾기', 'Find two of the same animal!': '같은 동물 두 마리를 찾아요!', 'Finish the step above first.': '먼저 위의 단계를 완료해요.',
  'For a grown-up: press and hold the button for 3 seconds.': '보호자용: 버튼을 3초 동안 길게 눌러 주세요.', 'For grown-ups': '보호자용',
  'Grown-up tip: count real snacks together after the game.': '보호자 팁: 놀이가 끝나면 실제 간식을 함께 세어 보세요.',
  'Hear this letter and word again': '이 글자와 단어 다시 듣기', 'Hooray! You did it!': '야호! 해냈어요!', 'Invite a friend': '친구 초대하기',
  'Listen to the question': '질문 듣기', 'Little explorer': '꼬마 탐험가', 'Loading one-time purchase': '일회성 구매를 불러오는 중',
  'Match the Friend': '친구 짝 맞추기', 'Meet new animals': '새로운 동물 만나기', 'Memory Match': '기억력 짝 맞추기',
  'More animal stickers are waiting for a grown-up to unlock.': '더 많은 동물 스티커가 있어요. 보호자에게 열어 달라고 해요.', 'More letters are waiting!': '더 많은 글자가 기다리고 있어요!',
  'Next friend': '다음 친구', 'Next match': '다음 짝', 'OF': '/', 'Open the whole jungle': '정글 전체 열기', 'Play again': '다시 놀기',
  'Press and hold to enter parent area': '보호자 공간에 들어가려면 길게 눌러 주세요', 'Premium is unlocked ⭐': '프리미엄이 열렸어요 ⭐',
  'Resetting progress does not refund or remove a Google Play purchase.': '진행 상황을 초기화해도 Google Play 구매가 환불되거나 취소되지 않아요.',
  'Shapes': '모양', 'Sticker collected!': '스티커를 모았어요!', 'Stickers collected': '모은 스티커',
  'Tap a letter, picture or animal friend': '글자, 그림 또는 동물 친구를 눌러요', 'Tap an animal with 🔊 to hear its sound!': '🔊 표시가 있는 동물을 눌러 소리를 들어요!',
  'Tap to feed!': '눌러서 먹이를 줘요!', 'Trace a Letter': '글자 따라 쓰기', 'Trace progress': '따라 쓰기 진행 상황',
  'Trace the letter to fill it in!': '글자를 따라 써서 채워요!', 'Where does this friend live?': '이 친구는 어디에 살까요?',
  'Wonderful tracing!': '정말 잘 따라 썼어요!', 'You found every animal pair!': '모든 동물 짝을 찾았어요!',
  'You found every friend!': '모든 친구를 찾았어요!', 'You found every friend! ⭐': '모든 친구를 찾았어요! ⭐',
  'Well matched!': '짝을 잘 맞췄어요!', 'You found it!': '찾았어요!', 'You found it! ⭐ 🎉': '찾았어요! ⭐ 🎉', 'Your little collection': '나의 작은 모음집',
  'A LITTLE LEARNING, A LOT OF JOY': '조금씩 배우고, 많이 웃어요', 'A LITTLE PEACE OF MIND': '보호자에게 작은 안심을',
  'A playful place for little learners to explore the alphabet, trace letters and meet animal friends—at their own pace.': '아이들이 자기 속도에 맞춰 알파벳을 익히고, 글자를 따라 쓰고, 동물 친구를 만나는 즐거운 공간이에요.',
  'Could not check the code. Connect to the internet and try again.': '코드를 확인할 수 없어요. 인터넷에 연결한 뒤 다시 시도해 주세요.',
  'Every tap makes a brand-new confetti explosion! 🎊': '화면을 누를 때마다 새로운 색종이 폭죽이 터져요! 🎊',
  'Explore letters, trace the alphabet and play animal learning games with ABC Friends. A joyful, offline-first learning app for young children.': 'ABC Friends와 함께 글자를 익히고 알파벳을 따라 쓰며 동물 학습 놀이를 해요. 어린이를 위한 즐겁고 오프라인에서도 사용할 수 있는 학습 앱이에요.',
  'Learn • Trace • Play': '배우고 • 따라 쓰고 • 놀아요', 'Letters, animals & happy little games': '글자와 동물, 즐거운 놀이',
  'Letters, tracing, animal sounds and happy little games for young learners.': '어린 학습자를 위한 글자, 따라 쓰기, 동물 소리와 즐거운 놀이예요.',
  'Little activities. Big discoveries.': '작은 활동으로 큰 발견을 해요.', 'Little learners, happy discoveries.': '꼬마 학습자의 즐거운 발견.',
  'Made for curious kids. Considered for parents.': '호기심 많은 아이와 보호자를 생각해 만들었어요.', 'Made for little hands': '작은 손에 꼭 맞아요',
  'No child account is needed. Learning progress stays on the device, and parent settings sit behind a parent gate. Children can play learning activities without ads.': '아이 계정은 필요하지 않아요. 학습 진행 상황은 기기에 저장되고 보호자 설정은 보호자 확인 뒤에 있어요. 아이들은 광고 없이 학습 놀이를 할 수 있어요.',
  'No child account is required. A child’s optional nickname, avatar, settings, and learning progress stay on this device.': '아이 계정은 필요하지 않아요. 아이가 선택한 별명과 아바타, 설정 및 학습 진행 상황은 이 기기에 저장돼요.',
  'Offline-friendly play': '오프라인에서도 즐기는 놀이', 'One secure payment through Google Play. No subscription or renewal.': 'Google Play에서 한 번 안전하게 결제해요. 구독이나 자동 갱신은 없어요.',
  'Pay once · Keep it forever': '한 번 결제하고 계속 이용해요', 'Pick a party, then tap anywhere to send confetti flying!': '축제를 고른 다음 화면 어디든 눌러 색종이를 날려요!',
  'Ready for a little learning adventure?': '작은 배움 모험을 떠날까요?', 'Short, joyful ways to build early letter and learning skills.': '글자와 기초 학습 능력을 즐겁게 키워 주는 짧은 활동이에요.',
  'Start exploring ABC Friends': 'ABC Friends 탐험 시작하기', 'Tap below to learn something fun!': '아래를 눌러 재미있는 것을 배워요!',
  'Tap for a surprise!': '깜짝 선물을 보려면 눌러요!', 'Tap for a confetti party!': '눌러서 색종이 파티를 열어요!', 'Test ad failed:': '테스트 광고 실패:',
  'Birthday': '생일', 'Friends': '친구', 'Great job': '참 잘했어요!',
  'Animal facts': '동물 이야기',
  "Oopsie! That's okay! Let's try again!": '앗, 괜찮아요! 다시 해봐요!',
  'Birthday party!': '생일 파티!', 'Make a wish and celebrate together!': '소원을 빌고 함께 축하해요!',
  'Happy birthday! Make a wish!': '생일 축하해요! 소원을 빌어요!',
  'Friends forever!': '언제나 친구!', 'Every day is better with friends.': '친구와 함께라면 매일이 더 즐거워요.',
  'Yay for wonderful friends!': '멋진 친구들, 정말 좋아요!',
  'You did amazing!': '정말 멋지게 해냈어요!', 'Let’s cheer for our little star!': '우리 꼬마 별을 함께 응원해요!',
  'A DAY TO CELEBRATE': '축하하는 날', 'SIDE BY SIDE': '함께 나란히', 'YOU ARE A STAR': '너는 반짝이는 별',
  'Test ad request unavailable. Check consent and network, then reopen this page.': '테스트 광고를 사용할 수 없어요. 동의 설정과 네트워크를 확인한 뒤 이 페이지를 다시 열어 주세요.',
  'That reviewer code could not be verified. Check the code and try again.': '검토자 코드를 확인할 수 없어요. 코드를 확인한 뒤 다시 시도해 주세요.',
  'The one-time Premium purchase is not set up for this build yet.': '이 빌드에서는 프리미엄 일회성 구매가 아직 설정되지 않았어요.',
  'The purchase price could not be loaded. Check your connection and try again.': '구매 가격을 불러올 수 없어요. 연결을 확인한 뒤 다시 시도해 주세요.',
  'Trace the letter in the air together, then find something that begins with it.': '함께 공중에 글자를 그려 본 다음, 그 글자로 시작하는 것을 찾아봐요.',
  'You earned a star. Come back tomorrow for another little adventure.': '별을 얻었어요. 내일 다시 와서 새로운 모험을 해봐요.',
  'Your free 3-day Premium preview is active ⭐': '무료 3일 프리미엄 체험이 시작됐어요 ⭐',
  'hours left. No payment is taken and it will not renew automatically. After the preview, choose whether to buy Lifetime Premium.': '시간 남았어요. 지금 결제되지 않으며 자동 갱신되지 않아요. 체험이 끝나면 평생 프리미엄을 구매할지 선택할 수 있어요.',
  '© 2026 ABC Friends': '© 2026 ABC Friends',
  'Listen': '듣기', 'Listen again': '다시 듣기', 'Can you find...': '찾을 수 있을까요?',
  'You found it! Great job!': '찾았어요! 정말 잘했어요!', 'Try another letter!': '다른 글자를 찾아봐요!',
  'It is not that letter. Try again!': '이 글자가 아니에요. 다시 해봐요!',
}, {
  'Listen to the letter': '글자 듣기', 'Letters explored': '살펴본 글자', 'Letters traced': '따라 쓴 글자',
  'A friendly lion mascot': '친근한 사자 마스코트', 'ABC Friends Premium': 'ABC Friends 프리미엄', 'Activities': '활동',
  'Advertisement': '광고', 'Celebrate with friends': '친구들과 축하해요', 'Colors': '색깔', 'For parents': '보호자용',
  'Google Play checkout': 'Google Play 결제', 'Launch offer': '출시 기념 혜택', 'Lifetime Premium': '평생 프리미엄',
  'Listen to the letter and word, then say them together.': '글자와 단어를 듣고 함께 말해 봐요.',
  'One payment through Google Play unlocks Premium for this account. No renewal or recurring charge. The store shows the final price before you confirm.': 'Google Play에서 한 번 결제하면 이 계정에서 프리미엄을 이용할 수 있어요. 자동 갱신이나 반복 결제는 없어요. 결제 전에 스토어에서 최종 가격을 확인할 수 있어요.',
  'All 26 letters and tracing': '알파벳 26자와 따라 쓰기 전체', '26 animal friends': '동물 친구 26마리',
  'All games, colors and shapes': '모든 게임과 색깔, 모양', 'Every sticker': '모든 스티커',
  'Reviewer access is verified for this device.': '이 기기의 검토자 이용 권한이 확인됐어요.',
  'This Google Play account has access to the full learning library.': '이 Google Play 계정은 모든 학습 콘텐츠를 이용할 수 있어요.',
  'Privacy policy': '개인정보 처리방침', 'Purchase restored': '구매를 복원했어요', 'No purchase found': '구매 내역을 찾을 수 없어요',
  'Premium unlocked': '프리미엄이 열렸어요', 'Not completed': '완료되지 않았어요',
  'The store did not confirm the purchase yet.': '스토어에서 아직 구매를 확인하지 못했어요.',
  'Your ABC Friends purchase has been restored.': 'ABC Friends 구매를 복원했어요.',
  'No ABC Friends purchase was found for this Google Play account.': '이 Google Play 계정에서 ABC Friends 구매 내역을 찾을 수 없어요.',
  'Purchase canceled.': '구매가 취소됐어요.',
  'Premium is unlocked for your Google Play account. Enjoy the full learning library!': 'Google Play 계정에서 프리미엄이 열렸어요. 모든 학습 콘텐츠를 즐겨 보세요!',
  'The one-time purchase is not available in this build yet.': '이 빌드에서는 일회성 구매를 아직 사용할 수 없어요.',
  'Purchases are not available in this build yet.': '이 빌드에서는 구매 기능을 아직 사용할 수 없어요.',
  'That reviewer code could not be verified. Check the code and try again.': '검토자 코드를 확인할 수 없어요. 코드를 확인한 뒤 다시 시도해 주세요.',
  'Could not check the code. Connect to the internet and try again.': '코드를 확인할 수 없어요. 인터넷에 연결한 뒤 다시 시도해 주세요.',
  'Progress is stored on this device. It is a play summary, not an educational assessment.': '진행 상황은 이 기기에 저장돼요. 이는 놀이 기록이며 교육 평가가 아니에요.',
  'Sticker collection progress': '스티커 모으기 진행 상황',
  'Take turns with a grown-up: “What do you think is under this card?”': '어른과 번갈아 가며 물어봐요. “이 카드 아래에는 무엇이 있을까?”',
  'Tap': '누르기', 'This adventure works offline and progress stays on this device.': '이 모험은 오프라인에서도 할 수 있고 진행 상황은 이 기기에 저장돼요.',
  'This clears stars, stickers and activity progress. Your profile and Premium access will stay.': '별, 스티커와 활동 진행 상황을 삭제해요. 프로필과 프리미엄 이용 권한은 유지돼요.',
  'You have tried every available letter. Revisit a favorite together!': '모든 글자를 살펴봤어요. 좋아하는 글자를 함께 다시 만나 봐요!',
  'A–Z animal friends 🐾': 'A부터 Z까지 동물 친구들 🐾', 'Google Play reviewer access': 'Google Play 검토자 이용',
  'Google Play reviewer access code': 'Google Play 검토자 코드', 'Reviewer access code': '검토자 이용 코드',
  'Google Play could not check your purchases right now.': '지금은 Google Play에서 구매 내역을 확인할 수 없어요.',
  'Google Play could not complete this purchase. Premium was not unlocked.': 'Google Play에서 구매를 완료하지 못했어요. 프리미엄이 열리지 않았어요.',
  "Google Play securely processes your purchase. If Premium isn't showing, restore purchases for this account.": 'Google Play에서 안전하게 구매를 처리해요. 프리미엄이 표시되지 않으면 이 계정의 구매를 복원해 주세요.',
  'Enter the reviewer code supplied in the Play Console review instructions.': 'Play Console 검토 안내에 제공된 검토자 코드를 입력하세요.',
  'Opens the ABC Friends listing on Google Play': 'Google Play의 ABC Friends 페이지 열기', 'Open ABC Friends in your browser': '브라우저에서 ABC Friends 열기',
  'Play ABC Friends': 'ABC Friends 플레이', 'Play ABC Friends in your browser': '브라우저에서 ABC Friends 플레이', 'Play now': '지금 플레이',
  'Open ABC Friends and explore together.': 'ABC Friends를 열고 함께 탐험해요.', 'Get ABC Friends on Google Play': 'Google Play에서 ABC Friends 받기',
  'Download ABC Friends from Google Play': 'Google Play에서 ABC Friends 다운로드',
  'Wallet and lock payment illustration': '지갑과 자물쇠 결제 그림', '⭐ Well matched! ⭐': '⭐ 짝을 잘 맞췄어요! ⭐',
  '👨‍👩‍👧 Parent': '👨‍👩‍👧 보호자', '💡 Did you know?': '💡 알고 있었나요?', '🔊 Hear it': '🔊 들어 보기', '🔊 Listen': '🔊 듣기',
  'Music and sound effects generated with Stable Audio 3.0 · Powered by Stability AI': '음악과 효과음은 Stability AI의 Stable Audio 3.0으로 제작했어요.',
  'ABC Friends Privacy Policy': 'ABC Friends 개인정보 처리방침', 'Last updated: October 25, 2026': '최종 업데이트: 2026년 10월 25일',
  'ABC Friends is a learning app for children and families. Children can play without creating an account. A child’s optional nickname, avatar, settings, and learning progress stay on the device. ABC Friends does not show ads. An adult can make a one-time Premium purchase. Some eligible families in Pakistan may receive a three-day preview during a limited offer; it ends automatically and does not renew.': 'ABC Friends는 어린이와 가족을 위한 학습 앱입니다. 어린이는 계정을 만들지 않고도 앱을 이용할 수 있습니다. 선택 입력한 아이의 별명, 아바타, 설정 및 학습 진행 상황은 기기에 저장됩니다. 성인은 Premium을 일회성으로 구매할 수 있습니다. 파키스탄의 일부 자격을 갖춘 가족은 제한된 혜택으로 3일 체험을 받을 수 있으며, 체험은 자동으로 종료되고 갱신되지 않습니다.',
  '1. About this policy': '1. 이 방침에 대하여',
  'This policy explains what ABC Friends keeps on a device, what limited information may be handled by service providers, and how parents can manage or delete information.': '이 방침은 ABC Friends가 기기에 저장하는 정보, 서비스 제공자가 처리할 수 있는 제한된 정보, 그리고 보호자가 정보를 관리하거나 삭제하는 방법을 설명합니다.',
  '2. Information kept on the device': '2. 기기에 저장되는 정보',
  'A parent may choose a short nickname and an animal avatar for a child. The app also saves the selected language and sound settings, letters viewed or traced, activities played, stars, and stickers. This information stays on the device. ABC Friends does not receive the child’s nickname, avatar, or learning progress.': '보호자는 아이를 위한 짧은 별명과 동물 아바타를 선택할 수 있습니다. 앱은 선택한 언어와 소리 설정, 살펴보거나 따라 쓴 글자, 이용한 활동, 별과 스티커도 저장합니다. 이 정보는 기기에 보관됩니다. ABC Friends는 아이의 별명, 아바타 또는 학습 진행 정보를 받지 않습니다.',
  'Please avoid nicknames that include a child’s full name, school, address, phone number, or other private details. A device backup may keep a copy according to the family’s device settings; that backup is managed by the device provider.': '아이의 전체 이름, 학교, 주소, 전화번호 또는 기타 개인정보가 포함된 별명은 사용하지 마세요. 가족의 기기 설정에 따라 기기 백업에 사본이 저장될 수 있으며, 해당 백업은 기기 제공자가 관리합니다.',
  '3. Voice and sounds': '3. 음성과 소리',
  'When voice is on, the device can speak letters and words aloud. ABC Friends does not record a child’s voice or recognize spoken speech. The device’s voice feature may handle the text according to its own settings and privacy terms. Animal sounds included in the app play on the device and are not uploaded by ABC Friends.': '음성이 켜져 있으면 기기에서 글자와 단어를 소리 내어 읽을 수 있습니다. ABC Friends는 아이의 음성을 녹음하거나 말소리를 인식하지 않습니다. 기기의 음성 기능은 자체 설정 및 개인정보 처리방침에 따라 텍스트를 처리할 수 있습니다. 앱에 포함된 동물 소리는 기기에서 재생되며 ABC Friends가 업로드하지 않습니다.',
  '4. Service providers and sharing': '4. 서비스 제공자 및 정보 공유',
  'ABC Friends does not sell children’s information or share a child’s nickname, avatar, or learning progress. To provide app features, process adult purchases, and keep services safe and reliable, service providers may handle limited information about the app and device or errors. ABC Friends does not link this information to a child’s profile or progress.': 'ABC Friends는 어린이의 정보를 판매하거나 아이의 별명, 아바타 또는 학습 진행 상황을 공유하지 않습니다. 앱 기능 제공, 성인 구매 처리, 서비스의 안전성과 안정성 유지를 위해 서비스 제공자가 앱과 기기 또는 오류에 관한 제한된 정보를 처리할 수 있습니다. ABC Friends는 이 정보를 아이의 프로필이나 진행 상황과 연결하지 않습니다.',
  'If a parent contacts us, we receive the email address and message so we can reply. We may share information when required by law or when necessary to protect someone’s safety, the app, or our legal rights. App stores and device providers may separately process information under their own privacy policies.': '보호자가 문의하면 답변을 위해 이메일 주소와 메시지를 받습니다. 법률상 요구되거나 개인의 안전, 앱 또는 당사의 법적 권리를 보호하는 데 필요한 경우 정보를 공유할 수 있습니다. 앱 스토어와 기기 제공자는 각자의 개인정보 처리방침에 따라 별도로 정보를 처리할 수 있습니다.',
  '5. Purchases': '5. 구매',
  'An adult may make a one-time Premium purchase through the app store. The store handles payment details and shares purchase status so Premium can be unlocked or restored. ABC Friends does not receive card or bank details. The purchase does not renew automatically. Existing subscribers may keep Premium through any period they have already paid for; the store manages any related renewal or cancellation. During a limited launch offer, eligible users in Pakistan may receive a three-day Premium preview. It ends automatically, takes no payment, and does not renew.': '성인은 앱 스토어를 통해 Premium을 일회성으로 구매할 수 있습니다. 결제 정보는 스토어가 처리하며 Premium 잠금 해제 또는 복원을 위해 구매 상태를 공유합니다. ABC Friends는 카드나 은행 정보를 받지 않습니다. 구매는 자동 갱신되지 않습니다. 기존 구독자는 이미 결제한 기간 동안 Premium을 이용할 수 있으며 관련 갱신이나 해지는 스토어가 관리합니다. 제한된 출시 혜택 기간에 파키스탄의 자격을 갖춘 사용자는 3일 Premium 체험을 받을 수 있습니다. 체험은 자동 종료되며 결제가 없고 갱신되지 않습니다.',
  '6. Keeping and deleting information': '6. 정보 보관 및 삭제',
  'Information saved on the device remains there until a parent resets the relevant app data, clears ABC Friends from the device, or uninstalls the app. “Reset all progress” clears learning activity, stars, and stickers; the child’s nickname, avatar, and preferences remain. To remove all app data, use the device’s app-storage settings or uninstall ABC Friends. A device backup may keep a copy according to the device provider’s settings.': '기기에 저장된 정보는 보호자가 해당 앱 데이터를 초기화하거나 기기에서 ABC Friends 데이터를 삭제하거나 앱을 제거할 때까지 기기에 남아 있습니다. “모든 진행 상황 초기화”는 학습 활동, 별 및 스티커를 삭제하지만 아이의 별명, 아바타 및 환경설정은 유지합니다. 앱 데이터를 모두 삭제하려면 기기의 앱 저장 공간 설정을 사용하거나 ABC Friends를 제거하세요. 기기 제공자의 설정에 따라 백업에 사본이 남을 수 있습니다.',
  'You can ask us to delete a support email or other information we control by writing to info@021labs.online. We keep support emails only as long as needed to respond and follow up, or to meet legal and security obligations.': 'info@021labs.online로 이메일을 보내 지원 이메일이나 당사가 관리하는 기타 정보를 삭제해 달라고 요청할 수 있습니다. 당사는 답변과 후속 조치 또는 법적·보안상 의무 이행에 필요한 기간 동안만 지원 이메일을 보관합니다.',
  '7. Children and parents’ choices': '7. 어린이와 보호자의 선택',
  'Children can use the learning activities without sharing personal information or creating an online account. Parents can turn off voice in the app settings and reset the child’s learning progress at any time. If you believe a child has sent us personal information, contact us and we will review the request and delete it where appropriate. Privacy rights may vary by location and may include access, correction, deletion, or a complaint to a privacy regulator.': '어린이는 개인정보를 공유하거나 온라인 계정을 만들지 않고 학습 활동을 이용할 수 있습니다. 보호자는 앱 설정에서 언제든 음성을 끄고 아이의 학습 진행 상황을 초기화할 수 있습니다. 아이가 개인정보를 보냈다고 생각되면 당사에 문의해 주세요. 요청을 검토하고 적절한 경우 해당 정보를 삭제하겠습니다. 개인정보 권리는 지역에 따라 다르며 정보 열람, 정정, 삭제 또는 개인정보 감독 기관에 대한 민원 등이 포함될 수 있습니다.',
  '8. Security and changes': '8. 보안 및 변경 사항',
  'We limit the information the app needs and use reasonable safeguards to protect it. A child’s profile and learning information stay on the device. Parents should keep the device up to date and use its screen lock. If a future feature needs to collect or share a child’s personal information, we will update this policy and seek parental permission where required before enabling it. We will update the date above when this policy changes and provide an in-app notice for important changes.': '당사는 앱에 필요한 정보를 제한하고 이를 보호하기 위해 합리적인 안전 조치를 취합니다. 아이의 프로필과 학습 정보는 기기에 저장됩니다. 보호자는 기기를 최신 상태로 유지하고 화면 잠금을 사용해야 합니다. 향후 기능에서 어린이 개인정보를 수집하거나 공유해야 하는 경우 이 방침을 업데이트하고, 필요한 경우 해당 기능을 활성화하기 전에 보호자의 동의를 받겠습니다. 방침이 변경되면 위 날짜를 업데이트하고 중요한 변경 사항은 앱에서 안내합니다.',
  'Privacy questions or requests': '개인정보 관련 질문 또는 요청', 'A parent or guardian can contact ABC Friends at:': '부모 또는 보호자는 다음 주소로 ABC Friends에 문의할 수 있습니다:',
});

const koreanWords: Record<string, string> = {
  Apple: '사과', Ball: '공', Cookie: '쿠키', Drum: '북', Egg: '달걀', Flower: '꽃', Grapes: '포도', House: '집', 'Ice cream': '아이스크림',
  Jellyfish: '해파리', Kite: '연', Leaf: '잎', Moon: '달', Nest: '둥지', Orange: '오렌지', Pizza: '피자', Queen: '여왕', Rose: '장미',
  Sun: '태양', Train: '기차', Umbrella: '우산', Violin: '바이올린', Water: '물', Whale: '고래', Xylophone: '실로폰', 'Yo-yo': '요요', Yak: '야크', Zoo: '동물원',
  Alligator: '악어', Bear: '곰', Cat: '고양이', Dog: '개', Elephant: '코끼리', Frog: '개구리', Giraffe: '기린', Hippo: '하마', Iguana: '이구아나',
  Jaguar: '재규어', Koala: '코알라', Lion: '사자', Monkey: '원숭이', Newt: '도롱뇽', Owl: '부엉이', Panda: '판다', Quail: '메추라기', Rabbit: '토끼',
  Snake: '뱀', Turtle: '거북이', Unicorn: '유니콘', Vulture: '독수리', Zebra: '얼룩말', 'X-ray fish': '엑스레이 물고기', Penguin: '펭귄', Red: '빨강', Blue: '파랑', Yellow: '노랑', Green: '초록',
  Jungle: '정글', Ocean: '바다', Farm: '농장', Home: '집', Forest: '숲', Pond: '연못', Savanna: '사바나', Grassland: '초원', Mountains: '산',
  fish: '물고기', berries: '열매', bones: '뼈', leaves: '나뭇잎', bugs: '벌레', grass: '풀', 'leafy greens': '잎채소',
  'pieces of meat': '고기 조각', 'eucalyptus leaves': '유칼립투스 잎', bananas: '바나나', worms: '벌레', mice: '생쥐', bamboo: '대나무',
  seeds: '씨앗', carrots: '당근', 'magic apples': '마법 사과', krill: '크릴새우', 'fish flakes': '물고기 사료',
  Purple: '보라', Pink: '분홍', Circle: '원', Square: '정사각형', Triangle: '삼각형', Rectangle: '직사각형', Heart: '하트', Star: '별',
};

const koreanColorShapeNames: Record<string, string> = {
  Red: '빨간색', Blue: '파란색', Yellow: '노란색', Green: '초록색', Orange: '주황색', Purple: '보라색', Pink: '분홍색',
  Circle: '원', Square: '정사각형', Triangle: '삼각형', Star: '별', Rectangle: '직사각형', Heart: '하트',
};

const arabicWords: Record<string, string> = {
  Apple: 'تفاحة', Ball: 'كرة', Cookie: 'بسكويت', Drum: 'طبل', Egg: 'بيضة', Flower: 'زهرة', Grapes: 'عنب', House: 'منزل',
  'Ice cream': 'مثلجات', Jellyfish: 'قنديل البحر', Kite: 'طائرة ورقية', Leaf: 'ورقة شجر', Moon: 'قمر', Nest: 'عش', Orange: 'برتقالة',
  Pizza: 'بيتزا', Queen: 'ملكة', Rose: 'وردة', Sun: 'شمس', Train: 'قطار', Umbrella: 'مظلّة', Violin: 'كمان', Water: 'ماء', Whale: 'حوت',
  Xylophone: 'إكسيليفون', 'Yo-yo': 'يويو', Yak: 'ياك', Zoo: 'حديقة الحيوانات', Alligator: 'تمساح', Bear: 'دب', Cat: 'قطة', Dog: 'كلب',
  Elephant: 'فيل', Frog: 'ضفدع', Giraffe: 'زرافة', Hippo: 'فرس النهر', Iguana: 'إغوانا', Jaguar: 'يغور', Koala: 'كوالا', Lion: 'أسد',
  Monkey: 'قرد', Newt: 'سمندل', Owl: 'بومة', Panda: 'باندا', Quail: 'سمّان', Rabbit: 'أرنب', Snake: 'ثعبان', Turtle: 'سلحفاة',
  Unicorn: 'وحيد القرن الخرافي', Vulture: 'نسر', Zebra: 'حمار وحشي', 'X-ray fish': 'سمكة الأشعة', Penguin: 'بطريق',
  Red: 'أحمر', Blue: 'أزرق', Yellow: 'أصفر', Green: 'أخضر', Purple: 'بنفسجي', Pink: 'وردي',
  Circle: 'دائرة', Square: 'مربع', Triangle: 'مثلث', Star: 'نجمة', Rectangle: 'مستطيل', Heart: 'قلب',
  Jungle: 'الغابة', Ocean: 'المحيط', Farm: 'المزرعة', Home: 'المنزل', Forest: 'الغابة', Pond: 'البركة', Savanna: 'السافانا',
  Grassland: 'الأراضي العشبية', Mountains: 'الجبال', fish: 'سمك', berries: 'توت', bones: 'عظام', leaves: 'أوراق الشجر', bugs: 'حشرات',
  grass: 'عشب', 'leafy greens': 'خضروات ورقية', 'pieces of meat': 'قطع لحم', 'eucalyptus leaves': 'أوراق الكافور', bananas: 'موز',
  worms: 'ديدان', mice: 'فئران', bamboo: 'خيزران', seeds: 'بذور', carrots: 'جزر', 'magic apples': 'تفاحات سحرية', krill: 'كريل',
  'fish flakes': 'رقائق طعام السمك',
};

const arabicColorShapeNames: Record<string, string> = {
  Red: 'الأحمر', Blue: 'الأزرق', Yellow: 'الأصفر', Green: 'الأخضر', Orange: 'البرتقالي', Purple: 'البنفسجي', Pink: 'الوردي',
  Circle: 'الدائرة', Square: 'المربع', Triangle: 'المثلث', Star: 'النجمة', Rectangle: 'المستطيل', Heart: 'القلب',
};

const urdu: Record<string, string> = Object.assign({
  'HELLO, LITTLE EXPLORER': 'سلام، ننھے دوست!',
  'Welcome to ABC Friends!': 'ABC Friends میں خوش آمدید!',
  'Let’s Learn!': 'آؤ سیکھیں!',
  'A happy little world of letters and animals.': 'حروف اور جانوروں کی پیاری سی دنیا۔',
  'Tap a friend to play peekaboo!': 'چھپن چھپائی کھیلنے کے لیے کسی دوست کو چھوئیں!',
  'Choose a friend': 'اپنا دوست چنیں',
  'Pick an animal to be your little buddy.': 'اپنا جانور دوست چنیں۔',
  'Sound on?': 'آواز سنیں؟',
  'You can change this later with a grown-up.': 'یہ ترتیب بعد میں بڑے بدل سکتے ہیں۔',
  'Next': 'اگلا',
  'Let’s play!': 'چلو کھیلیں!',
  'Sound on': 'آواز چلائیں',
  'Sound off': 'آواز بند کریں',
  'Music on': 'موسیقی چلائیں',
  'Music off': 'موسیقی بند کریں',
  'Welcome': 'خوش آمدید',
  'Choose an activity': 'سرگرمی منتخب کریں',
  'Tap a picture and let’s play.': 'تصویر چھوئیں اور کھیلیں۔',
  '🔊 Tap me to hear a hello!': '🔊 سلام سننے کے لیے مجھے چھوئیں!',
  'Learn ABC': 'انگریزی حروف سیکھیں',
  'Letters & words': 'حروف اور لفظ',
  'Trace Letters': 'حروف پر انگلی پھیریں',
  'Draw with a finger': 'انگلی سے بنائیں',
  'Animal Sounds': 'جانوروں کی آوازیں',
  'Meet animal friends': 'جانور دوستوں سے ملیں',
  'Meet A to Z animal friends': 'الف سے ے تک جانور دوستوں سے ملیں',
  'Listen and tap': 'سنیں اور چھوئیں',
  'Match Game': 'جوڑ ملائیں',
  'Pair letters & animals': 'حروف اور جانور ملائیں',
  'Colors & Shapes': 'رنگ اور شکلیں',
  'See, say and play': 'دیکھیں، بولیں، کھیلیں',
  'Mini Games': 'چھوٹے کھیل',
  'Eight changing mini-games': 'آٹھ بدلتے ہوئے چھوٹے کھیل',
  'Sticker Book': 'اسٹیکر کتاب',
  'Your animal friends': 'آپ کے جانور دوست',
  'Feed a hungry friend': 'بھوکے دوست کو کھانا دیں',
  'Find where friends live': 'دوستوں کا گھر ڈھونڈیں',
  'Find the animal twins': 'ایک جیسے جانور ڈھونڈیں',
  'Parent': 'والدین',
  'Grown-ups only area': 'صرف بڑوں کے لیے',
  'Hi,': 'سلام،',
  'Parent Dashboard': 'والدین کا صفحہ',
  'Family controls': 'گھر والوں کی ترتیبات',
  'Premium': 'پریمیم',
  '⭐ Premium active': '⭐ پریمیم فعال ہے',
  'Unlock every activity': 'سب سرگرمیاں کھولیں',
  'Progress': 'کارکردگی',
  'See activities and stars': 'سرگرمیاں اور ستارے دیکھیں',
  'Settings': 'ترتیبات',
  'Sound, profile and reset': 'آواز، پروفائل اور ری سیٹ',
  'Privacy & help': 'رازداری اور مدد',
  'Privacy, terms and support': 'رازداری، شرائط اور مدد',
  'Done ✕': 'مکمل ✕',
  'Little explorer': 'ننھا ایکسپلورر',
  'stars ·': 'ستارے ·',
  'activities': 'سرگرمیاں',
  'ABC Friends · Version 1.0.0': 'ABC Friends · ورژن 1.0.0',
  'ABC Friends Premium': 'ABC Friends پریمیم',
  'Child Progress': 'بچے کی سرگرمیاں',
  'Version': 'ورژن',
  'Letters explored': 'دیکھے گئے حروف',
  'Letters traced': 'لکھے گئے حروف',
  'Activities played': 'کھیلی گئی سرگرمیاں',
  'Stars earned': 'حاصل ستارے',
  'This week': 'اس ہفتے',
  'activities completed': 'سرگرمیاں مکمل ہوئیں',
  'days played': 'دن کھیلا',
  'No activities completed in the last 7 days.': 'گزشتہ 7 دنوں میں کوئی سرگرمی مکمل نہیں ہوئی۔',
  'Practice suggestion': 'مشق کی تجویز',
  'Trace this letter together:': 'یہ حرف مل کر بنائیں:',
  'Grown-up tip': 'والدین کے لیے مشورہ',
  'Trace the letter in the air together, then find something that begins with it.': 'حرف کو مل کر ہوا میں بنائیں، پھر اس سے شروع ہونے والی کوئی چیز ڈھونڈیں۔',
  'You have explored every letter. Revisit a favorite together!': 'آپ نے سب حروف دیکھ لیے ہیں۔ مل کر اپنا پسندیدہ حرف دہرائیں!',
  'You have tried every available letter. Revisit a favorite together!': 'آپ نے تمام دستیاب حروف دیکھ لیے ہیں۔ مل کر اپنا پسندیدہ حرف دہرائیں!',
  'All letters explored': 'تمام حروف دیکھ لیے گئے',
  "Today's 5-minute adventure": 'آج کا 5 منٹ کا مہم جو کھیل', 'Today’s 5-minute adventure': 'آج کی پانچ منٹ کی مہم',
  'Animal Band': 'جانوروں کا بینڈ', 'Make a song with your animal friends.': 'اپنے جانور دوستوں کے ساتھ گانا بنائیں۔',
  'Story Quest': 'کہانی کی مہم', 'Follow Lion across the river.': 'شیر کے ساتھ دریا پار کریں۔',
  'A trail of tiny bubbles leads to the glowing shell. Follow it through the pond!': 'ننھے بلبلوں کا راستہ چمکتے خول تک جاتا ہے۔ تالاب میں اس راستے پر چلو!', 'The picnic basket is hidden in the bamboo grove. Follow the lanterns to find it!': 'پکنک کی ٹوکری بانس کے باغ میں چھپی ہے۔ لالٹینوں کے پیچھے چل کر اسے ڈھونڈو!', 'Find the first letter in SHELL.': 'SHELL کا پہلا حرف تلاش کرو۔', 'Find the first letter in MOON.': 'MOON کا پہلا حرف تلاش کرو۔', 'The bubbles lead to Turtle’s glowing shell.': 'بلبلوں کا راستہ کچھوے کے چمکتے خول تک جاتا ہے۔', 'Follow the lanterns to Panda’s lost picnic basket.': 'لالٹینوں کے پیچھے چل کر پانڈا کی کھوئی ہوئی پکنک ٹوکری ڈھونڈو۔',
  'Every Story Quest adventure': 'کہانی کی ہر مہم', 'Find the first letter in BOAT.': 'BOAT کا پہلا حرف تلاش کرو۔', 'Find the first letter in LOG.': 'LOG کا پہلا حرف تلاش کرو۔', 'Choose an ending for your story.': 'اپنی کہانی کا اختتام چنو۔', 'You found the first letter!': 'تم نے پہلا حرف ڈھونڈ لیا!', 'Getting your story ready…': 'آپ کی کہانی تیار ہو رہی ہے…', 'Follow the bubble trail': 'بلبلوں کے راستے پر چلو', 'Step across the lily pads': 'کنول کے پتوں پر قدم رکھو', 'Follow the lanterns': 'لالٹینوں کے پیچھے چلو', 'Follow the pawprints': 'پنجوں کے نشانوں کے پیچھے چلو',
  'Choose a jungle story to play!': 'کھیلنے کے لیے جنگل کی کہانی چنیں!', 'PICK AN ADVENTURE': 'ایک مہم چنیں', 'Start this story': 'یہ کہانی شروع کریں', 'Choose another story': 'ایک اور کہانی چنیں',
  'Lion and the Lost Star': 'شیر اور کھویا ہوا ستارہ', 'Help Lion bring his star home.': 'شیر کو ستارہ گھر پہنچانے میں مدد کریں۔',
  'Turtle and the Glow Shell': 'کچھوا اور چمکتا خول', 'Find Turtle’s glowing shell.': 'کچھوے کا چمکتا خول تلاش کریں۔', 'Turtle lost a glowing shell. Will you help find it?': 'کچھوے کا چمکتا خول کھو گیا ہے۔ کیا آپ اسے تلاش کریں گے؟', 'The glow shell is across the river! Which way should we go?': 'چمکتا خول دریا کے پار ہے! ہم کس راستے سے جائیں؟',
  'We found the glow shell! What should Turtle do with it?': 'ہمیں چمکتا خول مل گیا! کچھوے کو اس کے ساتھ کیا کرنا چاہیے؟', 'Share the shell light with friends': 'خول کی روشنی دوستوں میں بانٹیں', 'Set it on the wishing tree': 'خواہشوں کے درخت پر رکھیں', 'Turtle shared the shell light. The jungle sparkled all night!': 'کچھوے نے خول کی روشنی دوستوں میں بانٹی۔ ساری رات جنگل چمکتا رہا!', 'The glow shell lit the wishing tree. Everyone made a wish!': 'چمکتے خول نے خواہشوں کے درخت کو روشن کر دیا۔ سب نے ایک خواہش مانگی!',
  'Panda and the Moon Picnic': 'پانڈا اور چاندنی کی پکنک', 'Bring Panda’s picnic basket back.': 'پانڈا کی پکنک کی ٹوکری واپس لائیں۔', 'Panda’s picnic basket floated across the river. Can you bring it back?': 'پانڈا کی پکنک کی ٹوکری دریا کے پار بہہ گئی۔ کیا آپ اسے واپس لا سکتے ہیں؟', 'The picnic basket is across the river! Which way should we go?': 'پکنک کی ٹوکری دریا کے پار ہے! ہم کس راستے سے جائیں؟', 'We found the picnic basket! What should Panda do?': 'ہمیں پکنک کی ٹوکری مل گئی! پانڈا کو کیا کرنا چاہیے؟', 'Share the picnic with friends': 'پکنک دوستوں کے ساتھ بانٹیں', 'Save a treat for Owl': 'اُلو کے لیے کچھ کھانا بچائیں', 'Panda shared the picnic. All the jungle friends had a feast!': 'پانڈا نے پکنک بانٹی۔ جنگل کے سب دوستوں نے مل کر دعوت کی!', 'Panda saved a treat for Owl. They watched the moon together!': 'پانڈا نے اُلو کے لیے کھانا بچایا۔ دونوں نے مل کر چاند دیکھا!',
  'STORY QUEST • JUNGLE MISSION': 'کہانی کی مہم • جنگل کا مشن', 'Lion lost a little star. Will you help him find it?': 'شیر کا ایک ننھا ستارہ کھو گیا ہے۔ کیا آپ اسے ڈھونڈنے میں مدد کریں گے؟',
  'The star is across the river! Which way should we go?': 'ستارہ دریا کے پار ہے! ہم کس راستے سے جائیں؟', 'A firefly left a letter clue. Find the first letter in STAR.': 'جگنو نے حرف کا اشارہ چھوڑا ہے۔ STAR کا پہلا حرف تلاش کریں۔',
  'A firefly says: find the first letter in BOAT.': 'جگنو کہتا ہے: BOAT کا پہلا حرف تلاش کریں۔', 'A firefly says: find the first letter in LOG.': 'جگنو کہتا ہے: LOG کا پہلا حرف تلاش کریں۔',
  'B is the first letter in BOAT! You found it!': 'BOAT کا پہلا حرف B ہے! آپ نے ڈھونڈ لیا!', 'L is the first letter in LOG! You found it!': 'LOG کا پہلا حرف L ہے! آپ نے ڈھونڈ لیا!',
  'The leaf boat brought us to a sleepy turtle.': 'پتے کی کشتی ہمیں ایک اونگھتے کچھوے کے پاس لے آئی۔', 'We hopped across and met a friendly frog.': 'ہم اچھل کر پار پہنچے اور ایک پیارے مینڈک سے ملے۔',
  'We found the star! What should Lion do with it?': 'ہمیں ستارہ مل گیا! شیر کو اس کے ساتھ کیا کرنا چاہیے؟', 'You shared the starlight! The whole jungle shines tonight.': 'آپ نے ستارے کی روشنی دوستوں میں بانٹی! آج رات پورا جنگل چمکے گا۔',
  'You placed the star on the wishing tree. Everyone gets a wish!': 'آپ نے ستارہ خواہشوں کے درخت پر رکھ دیا۔ اب سب ایک خواہش مانگ سکتے ہیں!', 'Leave Story Quest': 'کہانی کی مہم سے نکلیں', 'Adventure progress': 'مہم کی پیش رفت', 'Hear the story': 'کہانی سنیں',
  'Start the adventure': 'مہم شروع کریں', 'Sail in the leaf boat': 'پتے کی کشتی میں چلیں', 'Hop across the log bridge': 'لکڑی کے پل سے پار جائیں', 'Find the first letter in STAR.': 'STAR کا پہلا حرف تلاش کریں!', 'You found the star letter!': 'آپ نے ستارے کا پہلا حرف ڈھونڈ لیا!',
  'Share the light with friends': 'دوستوں کے ساتھ روشنی بانٹیں', 'Put it on the wishing tree': 'خواہشوں کے درخت پر رکھیں', 'Play the adventure again': 'مہم دوبارہ کھیلیں',
  'Build a Little Story': 'ایک چھوٹی کہانی بنائیں', 'Pick a friend, a place, and a surprise.': 'ایک دوست، جگہ اور سرپرائز چنیں۔',
  'You are the story maker!': 'آپ کہانی بنائیں گے!', 'Who is your story about?': 'آپ کی کہانی کس کے بارے میں ہے؟',
  'Where will your friend go?': 'آپ کا دوست کہاں جائے گا؟', 'What will your friend find?': 'آپ کے دوست کو کیا ملے گا؟', 'What should your friend do?': 'آپ کے دوست کو کیا کرنا چاہیے؟', 'What did your friend find?': 'آپ کے دوست کو کیا ملا؟', 'Share it with friends': 'دوستوں کے ساتھ بانٹیں', 'Keep it safe': 'اسے سنبھال کر رکھیں', 'You remembered!': 'آپ کو یاد رہا!',
  'Your very own story is ready!': 'آپ کی اپنی کہانی تیار ہے!', 'Read it again': 'دوبارہ پڑھیں', 'Read my story': 'میری کہانی پڑھیں',
  'Make another story ✨': 'ایک اور کہانی بنائیں ✨', '‹ Back': '‹ واپس', 'PREMIUM': 'پریمیم',
  'Sunny Garden': 'دھوپ بھرا باغ', 'the Sunny Garden': 'دھوپ بھرا باغ', 'Rainbow Lake': 'قوسِ قزح کی جھیل', 'the Rainbow Lake': 'قوسِ قزح کی جھیل',
  'Moonlit Jungle': 'چاندنی جنگل', 'the Moonlit Jungle': 'چاندنی جنگل', 'a singing golden star': 'گانے والا سنہری ستارہ',
  'a tiny magic drum': 'چھوٹا جادوئی ڈھول', 'a bright red balloon': 'چمکتا سرخ غبارہ',
  'Featured activities': 'نمایاں سرگرمیاں', 'All activities': 'تمام سرگرمیاں', 'FEATURED ACTIVITY': 'نمایاں سرگرمی',
  'Teach the Lion!': 'Lion کو سکھائیں!', 'He makes silly mistakes. Can you help?': 'شیر مزاحیہ غلطیاں کرتا ہے۔ کیا آپ اس کی مدد کریں گے؟',
  'Try again': 'دوبارہ کوشش کریں', 'Next lesson': 'اگلا سبق', 'Finish lesson': 'سبق مکمل کریں',
  'Tap the right friend!': 'صحیح دوست کو چھوئیں!',
  'Tap its first letter!': 'اس کا پہلا حرف چھوئیں!', 'What letter starts this animal?': 'اس جانور کا نام کس حرف سے شروع ہوتا ہے؟', 'Hear the animal clue': 'جانور کا اشارہ سنیں',
  'You taught Lion!': 'آپ نے Lion کو سکھایا!', 'Try another lesson pack': 'سبق کا ایک اور مجموعہ آزمائیں',
  'Play free lessons again': 'مفت اسباق دوبارہ کھیلیں', 'Unlock 6 more lessons': 'مزید 6 اسباق کھولیں',
  'Lion learned three letters because you helped. A new lesson pack is ready!': 'آپ کی مدد سے Lion نے تین letters سیکھے۔ اسباق کا نیا مجموعہ تیار ہے!',
  'Lion learned three letters because you helped. You can play these free lessons again.': 'آپ کی مدد سے Lion نے تین letters سیکھے۔ آپ یہ مفت اسباق دوبارہ کھیل سکتے ہیں۔',
  'You are a wonderful teacher! Lion learned three new letters.': 'آپ بہت اچھے استاد ہیں! Lion نے تین نئے letters سیکھے۔',
  'Make a beat with animal sounds!': 'جانوروں کی آوازوں سے دھن بنائیں!',
  'Pick at least two friends. Then tap the beat dots or generate a groove.': 'کم از کم دو دوست چنیں۔ پھر تھاپ کے نقطوں پر دبائیں یا دھن بنائیں۔',
  'Three animal sounds are free. Premium opens all six sounds and more ways to mix.': 'جانوروں کی تین آوازیں مفت ہیں۔ پریمیم میں تمام چھ آوازیں اور دھن ملانے کے مزید طریقے کھلتے ہیں۔',
  'Your beat grid': 'آپ کی تھاپ کی ترتیب', 'Beat kit on · Kick + snare + hats': 'بیٹ کٹ آن · کِک + اسنیئر + ہائی ہیٹ',
  'Beat kit off': 'بیٹ کٹ آف', 'Clear stage': 'اسٹیج صاف کریں', 'Surprise groove': 'سرپرائز دھن',
  'Play groove': 'دھن چلائیں', 'Stop': 'روکیں', 'Make another story': 'ایک اور کہانی بنائیں',
  'Premium unlocks three more animal sounds for your grooves.': 'پریمیم میں دھن کے لیے جانوروں کی تین مزید آوازیں کھلتی ہیں۔',
  'A little learning journey for today.': 'آج کے لیے سیکھنے کا ایک چھوٹا سفر۔',
  "Today's letter": 'آج کا حرف',
  'Meet the letter': 'حرف سے ملیں',
  'Listen to the letter and word, then say them together.': 'حرف اور لفظ سنیں، پھر دونوں ساتھ بولیں۔',
  'Listen & say': 'سنیں اور بولیں',
  'Trace the letter': 'حرف بنائیں',
  'Trace this letter with your finger. Take your time!': 'اس حرف کو انگلی سے بنائیں۔ آرام سے کریں!',
  'Start tracing': 'حرف بنانا شروع کریں',
  'Try it together': 'مل کر کوشش کریں',
  'Find something nearby that starts with this letter.': 'قریب کوئی ایسی چیز ڈھونڈیں جس کا نام اس حرف سے شروع ہو۔',
  'We found it!': 'ہم نے ڈھونڈ لیا!',
  'Adventure complete!': 'مہم مکمل!',
  'You earned a star. Come back tomorrow for another little adventure.': 'آپ نے ایک ستارہ جیتا۔ ایک اور چھوٹی مہم کے لیے کل واپس آئیں۔',
  'Step complete': 'مرحلہ مکمل',
  'Ready when you are': 'جب تیار ہوں شروع کریں',
  'This adventure works offline and progress stays on this device.': 'یہ مہم انٹرنیٹ کے بغیر چلتی ہے اور پیش رفت اسی ڈیوائس پر محفوظ رہتی ہے۔',
  'Finish the step above first.': 'پہلے اوپر والا مرحلہ مکمل کریں۔',
  'Back to adventure': 'مہم پر واپس جائیں',
  'Progress is stored on this device. It is a play summary, not an educational assessment.': 'سرگرمیاں اسی ڈیوائس میں محفوظ ہیں۔ یہ کھیل کا خلاصہ ہے، تعلیمی جانچ نہیں۔',
  'App language': 'ایپ کی زبان',
  'Language': 'زبان',
  'Close': 'بند کریں',
  'Opens language choices': 'زبان منتخب کرنے کے لیے کھولیں',
  'Choose app language': 'ایپ کی زبان چنیں',
  'Choose the language for this app.': 'ایپ کے لیے زبان چنیں۔',
  'Voice needs a grown-up': 'والدین کی مدد درکار ہے',
  'This device could not start speech in this language. Your app language is saved. Ask a grown-up to install its voice in Android text-to-speech settings.': 'اس ڈیوائس پر اس زبان کی آواز شروع نہیں ہو سکی۔ ایپ کی زبان محفوظ ہو گئی ہے۔ کسی بڑے سے کہیں کہ Android ٹیکسٹ ٹو اسپیچ سیٹنگز میں اس زبان کی آواز انسٹال کریں۔',
  'Later': 'بعد میں', 'Speech setup': 'بولنے کی آواز کی ترتیب',
  'If a voice is missing, a grown-up can choose the speech engine and install Urdu or Korean voice data here. Return to the app and test the voice.': 'اگر آواز موجود نہ ہو تو والدین یہاں اسپیچ انجن چن کر اردو یا کوریائی آواز انسٹال کر سکتے ہیں۔ ایپ میں واپس آ کر آواز آزمائیں۔',
  'Open Android voice settings': 'Android آواز کی سیٹنگز کھولیں', 'Test selected voice': 'منتخب آواز آزمائیں',
  'Open your device accessibility or speech settings to manage voices.': 'آوازوں کے انتظام کے لیے ڈیوائس کی accessibility یا speech سیٹنگز کھولیں۔',
  'Settings could not open': 'سیٹنگز نہیں کھل سکیں',
  'Open Android Settings, then search for Text-to-speech output and install the selected language voice.': 'Android Settings کھولیں، Text-to-speech output تلاش کریں اور منتخب زبان کی آواز انسٹال کریں۔',
  'Voice test': 'آواز کا ٹیسٹ', 'Speech started. If you need offline speech, check that this language voice is downloaded.': 'آواز شروع ہو گئی۔ آف لائن آواز کے لیے دیکھیں کہ اس زبان کی آواز ڈاؤن لوڈ ہے۔',
  'Speech could not start. Open voice settings and install this language voice, then try again.': 'آواز شروع نہیں ہوئی۔ voice settings کھول کر اس زبان کی آواز انسٹال کریں، پھر دوبارہ آزمائیں۔',
  'No clear result came back. Listen for the sample; if it is silent, install the language voice in settings.': 'واضح نتیجہ نہیں ملا۔ نمونہ سنیں؛ اگر آواز نہ آئے تو سیٹنگز میں زبان کی آواز انسٹال کریں۔',
  'English': 'English',
  'Urdu': 'اردو',
  'Child profile': 'بچے کا پروفائل',
  'Optional nickname': 'اختیاری پیارا نام',
  'Optional child nickname': 'بچے کا پیارا نام',
  'Sound controls': 'آواز کی ترتیبات',
  'Voice': 'بولنے کی آواز',
  'Music': 'موسیقی',
  'Sound effects': 'آواز کے اثرات',
  'ON': 'آن',
  'OFF': 'آف',
  'Turn voice off': 'بولنے کی آواز بند کریں',
  'Turn voice on': 'بولنے کی آواز چلائیں',
  'Turn music off': 'پس منظر کی موسیقی بند کریں',
  'Turn music on': 'پس منظر کی موسیقی چلائیں',
  'Reset all progress': 'ساری سرگرمیاں مٹائیں',
  'Reset this device?': 'ڈیوائس کی سرگرمیاں مٹائیں؟',
  'This clears stars, stickers and activity progress. Your profile and Premium access will stay.': 'اس سے ستارے، اسٹیکرز اور سرگرمیاں مٹ جائیں گی۔ پروفائل اور پریمیم برقرار رہیں گے۔',
  'Cancel': 'منسوخ',
  'Reset progress': 'سرگرمیاں مٹائیں',
  'Resetting progress does not cancel a store subscription or purchase.': 'سرگرمیاں مٹانے سے خریداری یا سبسکرپشن منسوخ نہیں ہوتی۔',
  'Please wait…': 'ذرا انتظار کریں…',
  'Child profile and activity stay on this device.': 'بچے کا پروفائل اور سرگرمیاں اسی ڈیوائس پر محفوظ رہتی ہیں۔',
  'Grown-ups': 'والدین',
  'Parent Gate': 'والدین کا دروازہ',
  'For a grown-up: press and hold the button for 3 seconds.': 'والدین: بٹن کو 3 سیکنڈ تک دبا کر رکھیں۔',
  'Hold…': 'دبائے رکھیں…',
  'Hold here': 'یہاں دبائیں',
  'Opening parent area…': 'والدین کا صفحہ کھل رہا ہے…',
  'Children can keep enjoying the activities.': 'بچے سرگرمیوں سے لطف اندوز ہوتے رہیں۔',
  'Privacy & Help': 'رازداری اور مدد',
  'Privacy-first by design': 'رازداری ہماری ترجیح',
  'No child account is required. A child’s optional nickname, avatar, settings, and learning progress stay on this device.': 'بچے کے لیے اکاؤنٹ بنانا ضروری نہیں۔ بچے کا اختیاری نام، اوتار، ترتیبات اور سیکھنے کی پیش رفت اسی ڈیوائس پر رہتی ہے۔',
  'No child account, precise location, contacts, recordings, camera access, behavioral ads or chat. Learning and progress work offline. Purchases and family settings are behind the Parent Gate.': 'بچے کا اکاؤنٹ، درست مقام، رابطے، ریکارڈنگ، کیمرہ، ذاتی اشتہارات یا چیٹ نہیں۔ سیکھنے اور سرگرمیوں کے لیے انٹرنیٹ ضروری نہیں۔ خریداری اور گھر والوں کی ترتیبات والدین کے حصے میں ہیں۔',
  'Read Privacy Policy': 'رازداری کی پالیسی پڑھیں',
  'Privacy policy': 'رازداری کی پالیسی',
  'Email privacy support': 'رازداری کے لیے ای میل کریں',
  'Terms of use': 'استعمال کی شرائط',
  'Contact support': 'مدد سے رابطہ کریں',
  'Find the Letter': 'حرف تلاش کریں',
  'Can you find...': 'کیا آپ ڈھونڈ سکتے ہیں؟',
  '🔊 Listen again': '🔊 دوبارہ سنیں',
  'You found it! ⭐ 🎉': 'مل گیا! ⭐ 🎉',
  'Play again': 'دوبارہ کھیلیں',
  'You found it! Great job!': 'مل گیا! بہت خوب!',
  'Try another one!': 'ایک اور کوشش کریں!',
  "Oopsie! That's okay! Let's try again!": 'ارے! کوئی بات نہیں! چلو دوبارہ کوشش کریں!',
  'Match the Friend': 'جانور سے جوڑیں',
  'Which animal starts with this letter?': 'اس حرف سے کس جانور کا نام شروع ہوتا ہے؟',
  'Tap the animal whose name starts with this letter': 'اس حرف سے شروع ہونے والا جانور چنیں',
  '🔊 Listen': '🔊 سنیں',
  'Tap the matching animal': 'صحیح جانور کو چھوئیں',
  'A perfect match!': 'بالکل صحیح جوڑ!',
  'Keep looking!': 'تلاش جاری رکھیں!',
  '⭐ Well matched! ⭐': '⭐ خوب جوڑا! ⭐',
  'Next match': 'اگلا جوڑ',
  'Trace a Letter': 'حرف بنائیں',
  'ABC': 'بڑے حروف',
  'abc': 'چھوٹے حروف',
  'Wonderful tracing!': 'بہت خوب حرف بنایا!',
  'Start at the little star ⭐': 'چھوٹے ستارے سے شروع کریں ⭐',
  'Trace anywhere on the big letter. Little lines are okay!': 'بڑے حرف پر انگلی پھیریں۔ چھوٹی لکیریں بھی ٹھیک ہیں!',
  'Trace the whole letter to fill it in!': 'حرف کو مکمل رنگنے کے لیے اس کی پوری شکل پر انگلی پھیریں!',
  'Trace the big letter with your finger to earn a star!': 'ستارہ حاصل کرنے کے لیے بڑے حرف پر انگلی پھیریں!',
  'You earned a star! Trace the next letter.': 'آپ نے ستارہ حاصل کیا! اگلا حرف بنائیں۔',
  'Follow the letter shape. Little lines are okay!': 'حرف کی شکل کے ساتھ انگلی پھیریں۔ چھوٹی لکیریں بھی ٹھیک ہیں!',
  'Clear': 'صاف کریں',
  'Animal Friends': 'جانور دوست',
  'Tap a friend to hear their sound!': 'جانور کی آواز سننے کے لیے اسے چھوئیں!',
  'Tap an animal to hear its sound!': 'جانور کی آواز سننے کے لیے اسے چھوئیں!',
  'Tap an animal with 🔊 to hear its sound!': '🔊 والے جانور کو چھو کر اس کی آواز سنیں!',
  'More friends': 'مزید دوست',
  'More letters are waiting!': 'مزید حروف آپ کے منتظر ہیں!',
  'Ask a grown-up to open the Parent area.': 'والدین سے کہیں کہ مزید حروف کھول دیں۔',
  'For grown-ups': 'والدین کے لیے',
  'Back': 'واپس',
  'Your little collection': 'آپ کا پیارا مجموعہ',
  'Locked': 'بند',
  'Keep playing to earn animal stickers! 🐾': 'کھیلتے رہیں اور جانوروں کے اسٹیکر جیتیں! 🐾',
  'Colors': 'رنگ',
  'Shapes': 'شکلیں',
  'Tap each one and say it together!': 'ہر چیز کو چھوئیں اور نام ساتھ بولیں!',
  'Did you know?': 'کیا آپ جانتے ہیں؟',
  'Interesting facts': 'دلچسپ معلومات', 'Collect sticker to unlock': 'کھولنے کے لیے اسٹیکر جمع کریں', 'Animal facts': 'جانوروں کے بارے میں دلچسپ باتیں',
  'Tap a color to find out something fun!': 'مزے کی بات جاننے کے لیے کسی رنگ پر ٹیپ کریں۔',
  'Tap a shape to find out something fun!': 'مزے کی بات جاننے کے لیے کسی شکل پر ٹیپ کریں۔',
  'More to explore': 'اور بھی ہے',
  'That’s': 'یہ ہے',
  'Red': 'سرخ', 'Blue': 'نیلا', 'Yellow': 'پیلا', 'Green': 'سبز', 'Orange': 'نارنجی', 'Purple': 'جامنی', 'Pink': 'گلابی',
  'Circle': 'دائرہ', 'Square': 'مربع', 'Triangle': 'تکون', 'Star': 'ستارہ', 'Rectangle': 'مستطیل', 'Heart': 'دل',
  'Alligator': 'الیگیٹر', 'Hippo': 'دریائی گھوڑا', 'Iguana': 'آئیگوانا', 'Jaguar': 'جیگوار', 'Koala': 'کوآلا', 'Newt': 'نیوٹ', 'Quail': 'بٹیر', 'Snake': 'سانپ', 'Unicorn': 'یونیکورن', 'Vulture': 'گدھ', 'Whale': 'وہیل', 'X-ray fish': 'ایکس رے مچھلی', 'Yak': 'یاک',
  'Lion': 'شیر', 'Elephant': 'ہاتھی', 'Monkey': 'بندر', 'Panda': 'پانڈا', 'Giraffe': 'زرافہ', 'Zebra': 'زیبرا', 'Bear': 'ریچھ', 'Rabbit': 'خرگوش', 'Cat': 'بلی', 'Dog': 'کتا', 'Penguin': 'پینگوئن', 'Frog': 'مینڈک', 'Fox': 'لومڑی', 'Owl': 'الو', 'Dolphin': 'ڈولفن', 'Turtle': 'کچھوا', 'Cow': 'گائے', 'Sheep': 'بھیڑ',
  'Goat': 'بکری', 'Butterfly': 'تتلی', 'Bird': 'چڑیا', 'Parrot': 'طوطا', 'Fish': 'مچھلی', 'Horse': 'گھوڑا',
  'Jungle': 'گھنا جنگل', 'Ocean': 'سمندر', 'Farm': 'کھیت', 'Home': 'گھر',
  'Forest': 'درختوں والا جنگل', 'Pond': 'تالاب', 'Savanna': 'ساوانا', 'Grassland': 'گھاس کا میدان', 'Mountains': 'پہاڑ',
  'Count & Feed': 'گنیں اور کھلائیں',
  'Can you feed': 'کیا آپ کھانا دے سکتے ہیں؟',
  'Tap': 'چھوئیں',
  'apples': 'سیب', 'magic apples': 'جادوئی سیب', 'bananas': 'کیلے', 'bamboo': 'بانس', 'carrots': 'گاجریں',
  'pieces of meat': 'گوشت کے ٹکڑے', 'fish': 'مچھلی', 'berries': 'بیریاں', 'bones': 'ہڈیاں', 'leaves': 'پتے',
  'bugs': 'کیڑے', 'grass': 'گھاس', 'leafy greens': 'سبز پتوں والی سبزیاں', 'eucalyptus leaves': 'یوکلپٹس کے پتے',
  'worms': 'کیچوے', 'mice': 'چوہے', 'seeds': 'بیج', 'krill': 'کرل', 'fish flakes': 'مچھلی کی خوراک',
  'Add one piece of meat': 'گوشت کا ایک ٹکڑا ڈالیں', 'Add one banana': 'ایک کیلا ڈالیں', 'Add bamboo': 'بانس ڈالیں', 'Add one carrot': 'ایک گاجر ڈالیں',
  '🔊 Hear it': '🔊 سنیں',
  'Tap to feed!': 'کھلانے کے لیے چھوئیں!',
  'Drag food to your friend or tap to feed!': 'کھانا اپنے دوست تک گھسیٹیں یا کھلانے کے لیے چھوئیں!',
  'Drag the food to your friend': 'کھانا اپنے دوست تک گھسیٹیں',
  'Try dropping the food on your friend.': 'کھانا اپنے دوست پر چھوڑ کر دیکھیں۔',
  'Yum yum! ⭐': 'مزے دار! ⭐',
  'Feed another friend': 'دوسرے دوست کو کھلائیں',
  'Grown-up tip: count real snacks together after the game.': 'والدین کے لیے: کھیل کے بعد اصلی کھانے ساتھ گنیں۔',
  'Animal Homes': 'جانوروں کے گھر',
  'Where does this friend live?': 'اس دوست کا گھر کہاں ہے؟',
  'FRIEND': 'دوست',
  'OF': 'میں سے',
  'Hear': 'سنیں:',
  'Next friend': 'اگلا دوست',
  'All friends found a home! ⭐': 'سب دوستوں کو گھر مل گیا! ⭐',
  'Memory Match': 'یادداشت کا کھیل',
  'Find two of the same animal!': 'ایک جیسے دو جانور ڈھونڈیں!',
  'Animal pairs': 'جانوروں کے جوڑے',
  ' of ': ' میں سے ',
  'Turn over animal card': 'جانور کا کارڈ پلٹیں',
  'You found every friend! ⭐': 'آپ نے سب جانور ڈھونڈ لیے! ⭐',
  'Meet new animals': 'نئے جانوروں سے ملیں',
  'Take turns with a grown-up: “What do you think is under this card?”': 'والدین کے ساتھ باری لیں: “آپ کے خیال میں کارڈ کے نیچے کیا ہے؟”',
  'You found the': 'آپ نے ڈھونڈ لیا:',
  'twins!': 'کی جوڑی!',
  'Two different friends. Try again!': 'یہ دونوں الگ ہیں۔ دوبارہ کوشش کریں!',
  'You found every animal pair!': 'آپ نے سب جانوروں کی جوڑیاں ڈھونڈ لیں!',
  'More animal names': 'مزید جانور',
  'stars': 'ستارے',
  'sticker book': 'اسٹیکر کتاب',
  'Find the letter ': 'حرف تلاش کریں: ',
  'Hear the letter ': 'حرف سنیں: ',
  'Hear the letter and word again': 'حرف اور لفظ دوبارہ سنیں',
  'Hear the letter and animal': 'حرف اور جانور سنیں',
  'Hear this letter and word again': 'حرف اور لفظ دوبارہ سنیں',
  'Pop the balloon with...': 'صحیح حرف والا غبارہ پھوڑیں!',
  'Put the animal puzzle together!': 'جانور کی پہیلی پوری کریں!',
  'Tap the bubble with...': 'صحیح حرف والا بلبلہ چھوئیں!',
  'Balloon Pop': 'غبارے پھوڑیں',
  'Animal Match': 'جانور سے حرف ملائیں',
  'First Letter': 'پہلا حرف',
  'Color Pop': 'رنگ چنیں',
  'Shape Hunt': 'شکل ڈھونڈیں',
  'Count the Stars': 'ستارے گنیں',
  'Count': 'گنتی',
  'Listen to the question': 'سوال سنیں',
  'Which letter starts this word?': 'اس لفظ کا پہلا حرف کون سا ہے؟',
  'Which letter starts this animal’s name?': 'اس جانور کے نام کا پہلا حرف کون سا ہے؟',
  'Pick the name of this color': 'اس رنگ کا نام چنیں',
  'Pick the name of this shape': 'اس شکل کا نام چنیں',
  'How many stars?': 'کتنے ستارے ہیں؟',
  'Animal Puzzle': 'جانور کی پہیلی',
  'Letter Bubbles': 'حروف کے بلبلے',
  'Puzzle': 'پہیلی',
  'Bubbles': 'بلبلے',
  'Balloons': 'غبارے',
  'Hooray! You did it!': 'واہ! آپ نے کر دکھایا!',
  'Look for the animal!': 'جانور تلاش کریں!',
  'Keep trying!': 'کوشش جاری رکھیں!',
  'Super play! ⭐': 'زبردست کھیل! ⭐',
  'All 26 letters and tracing': 'تمام 26 حروف اور لکھنے کی مشق',
  '16 animal friends': '16 جانور دوست',
  '26 animal friends': '26 جانور دوست',
  'All games, colors and shapes': 'تمام کھیل، رنگ اور شکلیں',
  'Every sticker': 'تمام اسٹیکر',
  'Open the whole jungle': 'پوری جنگل کی دنیا کھولیں',
  'A one-time purchase · local development mock': 'ایک بار کی خریداری · آزمائشی ورژن',
  'Premium is active on this device ⭐': 'اس ڈیوائس پر پریمیم فعال ہے ⭐',
  'Try Premium': 'پریمیم آزمائیں',
  'Restore purchases': 'خریداری بحال کریں',
  'Back to parent area': 'والدین کے صفحے پر واپس',
  'Development preview: real store purchases need a verified Google Play Billing setup before release.': 'آزمائشی ورژن: ریلیز سے پہلے Google Play خریداریوں کی تصدیق کا انتظام درکار ہے۔',
  'All set!': 'سب تیار ہے!',
  'Not available': 'دستیاب نہیں',
  'Getting our jungle ready…': 'ہماری جنگل کی دنیا تیار ہو رہی ہے…',
  'Tap a letter, picture or animal friend': 'حرف، تصویر یا جانور دوست کو چھوئیں',
  'Finish an activity to earn a star and a sticker reward.': 'سرگرمی مکمل کریں اور ستارہ اور اسٹیکر انعام پائیں۔',
  'Ask a grown-up': 'والدین سے کہیں',
  'Play letter challenge': 'حروف کا کھیل کھیلیں',
  'Play Count & Feed': 'گنیں اور کھلائیں',
  'COLLECTED ✓': 'حاصل کیا ✓',
  'NOT YET': 'ابھی نہیں',
  'Stickers collected': 'حاصل کیے گئے اسٹیکر',
  'Sticker collection progress': 'اسٹیکر جمع کرنے کی پیش رفت',
  'More animal stickers are waiting for a grown-up to unlock.': 'مزید جانوروں کے اسٹیکر والدین کے کھولنے کے منتظر ہیں۔',
  'Premium animal': 'پریمیم جانور',
  'More to explore, locked': 'مزید دیکھیں، بند ہے',
  'Animal puzzle piece': 'جانور کی پہیلی کا ٹکڑا',
  'Hear the counting prompt': 'گنتی کی ہدایت سنیں',
  'Press and hold to enter parent area': 'والدین کے حصے میں جانے کے لیے دبا کر رکھیں',
  'Choose buddy': 'دوست چنیں',
  'A friendly lion mascot': 'دوستانہ شیر کا کردار',
  'Your purchase could not be completed right now.': 'خریداری ابھی مکمل نہیں ہو سکی۔',
  'Please try again': 'دوبارہ کوشش کریں',
  'Purchases are not configured yet.': 'خریداری کی سہولت ابھی تیار نہیں۔',
  'Premium is ready on this device.': 'اس ڈیوائس پر پریمیم تیار ہے۔',
  'Your development purchase was restored.': 'آزمائشی خریداری بحال ہو گئی۔',
  'No verified purchase was found.': 'تصدیق شدہ خریداری نہیں ملی۔',
  'Email address': 'ای میل ایڈریس',
  'letters': 'حروف',
  'Hello': 'سلام',
  'friend': 'دوست',
  'Let’s learn and play together.': 'آئیں ساتھ سیکھیں اور کھیلیں۔',
  'Give': 'دیں',
  'Yummy!': 'مزے دار!',
  'Yes!': 'ہاں!',
  'Let’s try another home.': 'چلیں، دوسرا گھر آزمائیں۔',
}, {
  'A perfect match!': 'بہترین جوڑی!', 'All friends found a home! ⭐': 'سب دوستوں کو گھر مل گیا! ⭐',
  'Animal Friends': 'جانور دوست', 'Animal pairs': 'جانوروں کے جوڑے', 'Ask a grown-up': 'کسی بڑے سے کہیں',
  'Ask a grown-up to open the Parent area.': 'والدین کا حصہ کھولنے کے لیے کسی بڑے سے کہیں۔', 'Back': 'واپس', 'Back to parent area': 'والدین کے حصے میں واپس جائیں',
  'Clear': 'صاف کریں', 'Contact': 'رابطہ', 'Count & Feed': 'گنیں اور کھلائیں', 'Did you know?': 'کیا آپ جانتے ہیں؟',
  'Feed another friend': 'ایک اور دوست کو کھانا دیں', 'Find something nearby that starts with this letter.': 'قریب کوئی ایسی چیز ڈھونڈیں جس کا نام اس حرف سے شروع ہو۔',
  'Find the Letter': 'حرف ڈھونڈیں', 'Find two of the same animal!': 'ایک جیسے دو جانور ڈھونڈیں!', 'Finish the step above first.': 'پہلے اوپر والا مرحلہ مکمل کریں۔',
  'For a grown-up: press and hold the button for 3 seconds.': 'والدین: بٹن کو 3 سیکنڈ تک دبا کر رکھیں۔', 'For grown-ups': 'والدین کے لیے',
  'Grown-up tip: count real snacks together after the game.': 'والدین کے لیے مشورہ: کھیل کے بعد اصل ناشتے کی چیزیں مل کر گنیں۔',
  'Hear this letter and word again': 'یہ حرف اور لفظ دوبارہ سنیں', 'Hooray! You did it!': 'واہ! آپ نے کر دکھایا!', 'Invite a friend': 'دوست کو بلائیں',
  'Listen to the question': 'سوال سنیں', 'Loading one-time purchase': 'ایک بار کی خریداری لوڈ ہو رہی ہے', 'Match the Friend': 'دوست کی جوڑی ملائیں',
  'Meet new animals': 'نئے جانوروں سے ملیں', 'Memory Match': 'یادداشت کا کھیل', 'More letters are waiting!': 'مزید حروف آپ کے منتظر ہیں!',
  'Next friend': 'اگلا دوست', 'Next match': 'اگلی جوڑی', 'OF': 'میں سے', 'Open the whole jungle': 'پورا جنگل کھولیں', 'Play again': 'دوبارہ کھیلیں',
  'Premium is unlocked ⭐': 'پریمیم کھل گیا ہے ⭐', 'Resetting progress does not refund or remove a Google Play purchase.': 'سرگرمیاں مٹانے سے Google Play کی خریداری واپس یا منسوخ نہیں ہوتی۔',
  'Shapes': 'شکلیں', 'Sticker collected!': 'اسٹیکر مل گیا!', 'Tap a letter, picture or animal friend': 'حرف، تصویر یا جانور دوست کو چھوئیں',
  'Tap an animal with 🔊 to hear its sound!': 'آواز سننے کے لیے 🔊 والے جانور کو چھوئیں!', 'Tap to feed!': 'کھلانے کے لیے چھوئیں!',
  'Trace a Letter': 'حرف لکھیں', 'Trace progress': 'حرف لکھنے کی پیش رفت', 'Trace the letter to fill it in!': 'حرف کو لکھ کر بھریں!',
  'Where does this friend live?': 'یہ دوست کہاں رہتا ہے؟', 'Wonderful tracing!': 'بہت خوب لکھا!', 'You found every animal pair!': 'آپ نے سب جانوروں کے جوڑے ڈھونڈ لیے!',
  'You found every friend!': 'آپ نے سب دوست ڈھونڈ لیے!', 'You found every friend! ⭐': 'آپ نے سب دوست ڈھونڈ لیے! ⭐',
  'Well matched!': 'بہت خوب جوڑی ملائی!', 'You found it!': 'آپ نے ڈھونڈ لیا!', 'You found it! ⭐ 🎉': 'آپ نے ڈھونڈ لیا! ⭐ 🎉', 'Your little collection': 'آپ کا چھوٹا سا مجموعہ',
  'Could not check the code. Connect to the internet and try again.': 'کوڈ چیک نہیں ہو سکا۔ انٹرنیٹ سے منسلک ہو کر دوبارہ کوشش کریں۔',
  'This Google Play account has access to the full learning library.': 'اس Google Play اکاؤنٹ کو سیکھنے کے تمام مواد تک رسائی حاصل ہے۔',
  'Every tap makes a brand-new confetti explosion! 🎊': 'ہر بار چھونے پر رنگین کاغذوں کی نئی خوشی بکھرتی ہے! 🎊',
  'Learn • Trace • Play': 'سیکھیں • لکھیں • کھیلیں', 'Letters, animals & happy little games': 'حروف، جانور اور خوشیوں بھرے کھیل',
  'Letters, tracing, animal sounds and happy little games for young learners.': 'ننھے سیکھنے والوں کے لیے حروف، لکھائی، جانوروں کی آوازیں اور خوشیوں بھرے کھیل۔',
  'Little activities. Big discoveries.': 'چھوٹی سرگرمیاں، بڑی دریافتیں۔', 'Little learners, happy discoveries.': 'ننھے سیکھنے والوں کی خوشگوار دریافتیں۔',
  'Made for curious kids. Considered for parents.': 'متجسس بچوں کے لیے، والدین کی فکر کے ساتھ۔', 'Made for little hands': 'ننھے ہاتھوں کے لیے بنایا گیا',
  'Offline-friendly play': 'بغیر انٹرنیٹ کے کھیلیں', 'One secure payment through Google Play. No subscription or renewal.': 'Google Play کے ذریعے ایک محفوظ ادائیگی۔ کوئی سبسکرپشن یا خودکار تجدید نہیں۔',
  'Pay once · Keep it forever': 'ایک بار خریدیں · ہمیشہ استعمال کریں', 'Pick a party, then tap anywhere to send confetti flying!': 'پارٹی چنیں، پھر رنگین کاغذ اڑانے کے لیے کہیں بھی چھوئیں!',
  'Birthday': 'سالگرہ', 'Friends': 'دوست', 'Great job': 'شاباش', 'Birthday party!': 'سالگرہ کی پارٹی!',
  'Make a wish and celebrate together!': 'کوئی خواہش مانگیں اور مل کر خوشی منائیں!', 'Happy birthday! Make a wish!': 'سالگرہ مبارک! کوئی خواہش مانگیں!',
  'Friends forever!': 'ہمیشہ کے دوست!', 'Every day is better with friends.': 'دوستوں کے ساتھ ہر دن زیادہ اچھا ہوتا ہے.',
  'Yay for wonderful friends!': 'پیارے دوستوں کے نام، واہ!', 'You did amazing!': 'آپ نے بہت خوب کیا!',
  'Let’s cheer for our little star!': 'آئیں، اپنے ننھے ستارے کی حوصلہ افزائی کریں!',
  'A DAY TO CELEBRATE': 'جشن منانے کا دن', 'SIDE BY SIDE': 'ساتھ ساتھ', 'YOU ARE A STAR': 'آپ ایک ستارہ ہیں',
  'Ready for a little learning adventure?': 'سیکھنے کی چھوٹی مہم کے لیے تیار ہیں؟', 'Short, joyful ways to build early letter and learning skills.': 'حروف اور سیکھنے کی ابتدائی مہارتیں بڑھانے کے مختصر اور خوشگوار طریقے۔',
  'Start exploring ABC Friends': 'ABC Friends کی سیر شروع کریں', 'Tap below to learn something fun!': 'مزے کی چیز سیکھنے کے لیے نیچے چھوئیں!', 'Tap for a surprise!': 'سرپرائز کے لیے چھوئیں!', 'Tap for a confetti party!': 'رنگین کاغذوں کی پارٹی شروع کرنے کے لیے چھوئیں!',
  'Test ad failed:': 'آزمائشی اشتہار ناکام:', 'Test ad request unavailable. Check consent and network, then reopen this page.': 'آزمائشی اشتہار دستیاب نہیں۔ رضامندی اور نیٹ ورک چیک کرکے یہ صفحہ دوبارہ کھولیں۔',
  'That reviewer code could not be verified. Check the code and try again.': 'جائزہ لینے والے کا کوڈ تصدیق نہیں ہو سکا۔ کوڈ چیک کرکے دوبارہ کوشش کریں۔',
  'The one-time Premium purchase is not set up for this build yet.': 'اس بلڈ میں پریمیم کی ایک بار کی خریداری ابھی ترتیب نہیں دی گئی۔',
  'The purchase price could not be loaded. Check your connection and try again.': 'خریداری کی قیمت لوڈ نہیں ہو سکی۔ کنکشن چیک کرکے دوبارہ کوشش کریں۔',
  'Your free 3-day Premium preview is active ⭐': 'آپ کا 3 دن کا مفت پریمیم پیش منظر فعال ہے ⭐',
  'hours left. No payment is taken and it will not renew automatically. After the preview, choose whether to buy Lifetime Premium.': 'گھنٹے باقی ہیں۔ ابھی ادائیگی نہیں ہوگی اور یہ خودکار طور پر تجدید نہیں ہوگا۔ پیش منظر کے بعد لائف ٹائم پریمیم خریدنے کا انتخاب کریں۔',
  '© 2026 ABC Friends': '© 2026 ABC Friends',
  'Listen': 'سنیں', 'Listen again': 'دوبارہ سنیں', 'Can you find...': 'کیا آپ ڈھونڈ سکتے ہیں؟',
  'You found it! Great job!': 'آپ نے ڈھونڈ لیا! بہت خوب!', 'Try another letter!': 'ایک اور حرف آزمائیں!',
  'It is not that letter. Try again!': 'یہ درست حرف نہیں۔ دوبارہ کوشش کریں!', 'Listen to the letter': 'حرف سنیں',
  'A friendly lion mascot': 'دوستانہ شیر کا کردار', 'ABC Friends Premium': 'ABC Friends پریمیم', 'Activities': 'سرگرمیاں',
  'Advertisement': 'اشتہار', 'Celebrate with friends': 'دوستوں کے ساتھ جشن منائیں', 'Colors': 'رنگ', 'For parents': 'والدین کے لیے',
  'Google Play checkout': 'Google Play ادائیگی', 'Launch offer': 'لانچ کی پیشکش', 'Lifetime Premium': 'لائف ٹائم پریمیم',
  'Listen to the letter and word, then say them together.': 'حرف اور لفظ سنیں، پھر دونوں ساتھ بولیں۔',
  'One payment through Google Play unlocks Premium for this account. No renewal or recurring charge. The store shows the final price before you confirm.': 'Google Play کے ذریعے ایک ادائیگی سے اس اکاؤنٹ پر پریمیم کھل جاتا ہے۔ کوئی خودکار تجدید یا بار بار ادائیگی نہیں۔ تصدیق سے پہلے اسٹور حتمی قیمت دکھاتا ہے۔',
  'Progress is stored on this device. It is a play summary, not an educational assessment.': 'سرگرمیاں اسی ڈیوائس میں محفوظ ہیں۔ یہ کھیل کا خلاصہ ہے، تعلیمی جانچ نہیں۔',
  'Sticker collection progress': 'اسٹیکر جمع کرنے کی پیش رفت',
  'Take turns with a grown-up: “What do you think is under this card?”': 'کسی بڑے کے ساتھ باری باری پوچھیں: “آپ کے خیال میں اس کارڈ کے نیچے کیا ہے؟”',
  'Tap': 'چھوئیں', 'This adventure works offline and progress stays on this device.': 'یہ مہم انٹرنیٹ کے بغیر چلتی ہے اور پیش رفت اسی ڈیوائس پر محفوظ رہتی ہے.',
  'This clears stars, stickers and activity progress. Your profile and Premium access will stay.': 'اس سے ستارے، اسٹیکرز اور سرگرمیاں مٹ جائیں گی۔ پروفائل اور پریمیم برقرار رہیں گے۔',
  'You have tried every available letter. Revisit a favorite together!': 'آپ نے تمام دستیاب حروف آزمائے ہیں۔ مل کر اپنا پسندیدہ حرف دوبارہ دیکھیں!',
  'A–Z animal friends 🐾': 'الف سے ے تک جانور دوست 🐾', 'Google Play reviewer access': 'Google Play کے جائزہ کار کی رسائی',
  'Google Play reviewer access code': 'Google Play جائزہ کار کا کوڈ', 'Reviewer access code': 'جائزہ کار کا کوڈ',
  'Google Play could not check your purchases right now.': 'Google Play ابھی آپ کی خریداری چیک نہیں کر سکا۔',
  'Google Play could not complete this purchase. Premium was not unlocked.': 'Google Play خریداری مکمل نہیں کر سکا۔ پریمیم نہیں کھلا۔',
  "Google Play securely processes your purchase. If Premium isn't showing, restore purchases for this account.": 'آپ کی خریداری Google Play کے ذریعے محفوظ طریقے سے ہوتی ہے۔ اگر پریمیم نظر نہ آئے تو اس اکاؤنٹ کی خریداری بحال کریں۔',
  'Enter the reviewer code supplied in the Play Console review instructions.': 'Play Console کے جائزے کی ہدایات میں دیا گیا جائزہ کار کا کوڈ درج کریں۔',
  'Opens the ABC Friends listing on Google Play': 'Google Play پر ABC Friends کی فہرست کھولتا ہے', 'Open ABC Friends in your browser': 'براؤزر میں ABC Friends کھولیں',
  'Play ABC Friends': 'ABC Friends کھیلیں', 'Play ABC Friends in your browser': 'براؤزر میں ABC Friends کھیلیں', 'Play now': 'ابھی کھیلیں',
  'Open ABC Friends and explore together.': 'ABC Friends کھولیں اور مل کر دریافت کریں۔', 'Get ABC Friends on Google Play': 'Google Play سے ABC Friends حاصل کریں',
  'Download ABC Friends from Google Play': 'Google Play سے ABC Friends ڈاؤن لوڈ کریں',
  'Wallet and lock payment illustration': 'بٹوے اور تالے کی ادائیگی کی تصویر', '⭐ Well matched! ⭐': '⭐ خوب جوڑی ملائی! ⭐',
  '👨‍👩‍👧 Parent': '👨‍👩‍👧 والدین', '💡 Did you know?': '💡 کیا آپ جانتے ہیں؟', '🔊 Hear it': '🔊 سنیں', '🔊 Listen': '🔊 سنیں',
  'Music and sound effects generated with Stable Audio 3.0 · Powered by Stability AI': 'موسیقی اور صوتی اثرات Stable Audio 3.0 سے تیار کیے گئے · Stability AI کی معاونت سے',
});

const wordTranslations: Record<string, string> = {
  Apple: 'سیب', Ball: 'گیند', Cookie: 'بسکٹ', Drum: 'ڈھول', Egg: 'انڈا', Flower: 'پھول', Grapes: 'انگور', House: 'گھر', 'Ice cream': 'آئس کریم', Jellyfish: 'جیلی فِش', Kite: 'پتنگ', Leaf: 'پتا', Moon: 'چاند', Nest: 'گھونسلا', Orange: 'سنگترہ', Pizza: 'پیزا', Queen: 'ملکہ', Rose: 'گلاب', Sun: 'سورج', Train: 'ریل گاڑی', Umbrella: 'چھتری', Violin: 'وائلن', Water: 'پانی', Whale: 'وہیل', Xylophone: 'زائلوفون', 'Yo-yo': 'یو یو', Yak: 'یاک', Zoo: 'چڑیا گھر',
};

// Prefer natural, child-friendly Urdu for common on-screen instructions.
const naturalUrduTranslations: Record<string, string> = {
  'Sound on?': 'آواز آن کریں؟', 'Let’s play!': 'چلو، کھیلتے ہیں!',
  'Learn ABC': 'انگریزی حروف سیکھیں', 'Family controls': 'گھر والوں کی سیٹنگز',
  'Child Progress': 'بچے کی پیش رفت', 'Letters explored': 'دیکھے ہوئے حروف',
  'Letters traced': 'حروف کی مشق', 'Activities played': 'کھیلے گئے کھیل',
  'No activities completed in the last 7 days.': 'پچھلے 7 دنوں میں کوئی سرگرمی مکمل نہیں ہوئی۔',
  'Practice suggestion': 'مشق کا مشورہ', 'Trace this letter together:': 'آئیے، اس حرف کو مل کر لکھیں:',
  'Today\'s 5-minute adventure': 'آج کی پانچ منٹ کی مہم',
  'A little learning journey for today.': 'آج سیکھنے کا چھوٹا سا سفر۔',
  'Getting our jungle ready…': 'جنگل تیار ہو رہا ہے…',
  'Count & Feed': 'گنتی کریں اور کھانا کھلائیں', 'Can you feed': 'کیا آپ کھانا کھلا سکتے ہیں؟',
  'Feed another friend': 'ایک اور دوست کو کھانا کھلائیں', 'Animal Homes': 'جانوروں کے گھر',
  'Find the animal twins': 'ایک جیسے جانور ڈھونڈیں', 'Find two of the same animal!': 'ایک جیسے دو جانور ڈھونڈیں!',
  'Open the whole jungle': 'جنگل کی پوری دنیا کھولیں', 'Parent Gate': 'والدین کی تصدیق',
  'Sound controls': 'آواز کی سیٹنگز', 'days played': 'دن کھیلنے آئے', 'Tap': 'یہاں دبائیں',
  'No child account is required. A child’s optional nickname, avatar, settings, and learning progress stay on this device.': 'بچے کے لیے اکاؤنٹ بنانا ضروری نہیں۔ اس کا رکھا ہوا نام، اوتار، سیٹنگز اور سیکھنے کی پیش رفت اسی ڈیوائس پر محفوظ رہتی ہے۔',
  'Tap a picture and let’s play.': 'تصویر پر دبائیں، پھر کھیل شروع کریں۔',
  '🔊 Tap me to hear a hello!': '🔊 میرا سلام سننے کے لیے یہاں دبائیں!',
  'Listen and tap': 'سنیں اور درست چیز پر دبائیں',
  'Trace Letters': 'انگلی سے حروف لکھیں', 'Draw with a finger': 'انگلی سے بنائیں',
  'Sticker Book': 'اسٹیکرز کی کتاب',
  'Stars earned': 'ملے ہوئے ستارے', 'Tap the matching animal': 'درست جانور چنیں۔',
  'Tap each one and say it together!': 'ایک ایک چیز پر دبائیں اور اس کا نام مل کر بولیں!',
  'Tap a color to find out something fun!': 'رنگ کے بارے میں مزے کی بات جاننے کے لیے اس پر دبائیں۔',
  'Tap a shape to find out something fun!': 'شکل کے بارے میں مزے کی بات جاننے کے لیے اس پر دبائیں۔',
  'Tap to feed!': 'کھانا کھلانے کے لیے یہاں دبائیں!',
  'Hear it': 'سنیں',
  'Tap a letter, picture or animal friend': 'حرف، تصویر یا جانور دوست پر دبائیں۔',
  'Tap an animal with 🔊 to hear its sound!': 'آواز سننے کے لیے 🔊 والے جانور پر دبائیں!',
  'Pick the name of this color': 'اس رنگ کا نام بتائیں۔', 'Pick the name of this shape': 'اس شکل کا نام بتائیں۔',
  'Tap the bubble with...': 'صحیح حرف والا بلبلہ پھوڑیں!',
  'Tap for a surprise!': 'سرپرائز دیکھنے کے لیے یہاں دبائیں!',
  'Tap for a confetti party!': 'یہاں دبائیں اور رنگین کاغذوں کی بارش دیکھیں!',
  'Tap below to learn something fun!': 'مزے کی بات جاننے کے لیے نیچے دبائیں!',
  'Every sticker': 'تمام اسٹیکرز',
  'Reset all progress': 'ساری پیش رفت مٹا دیں', 'Reset progress': 'پیش رفت مٹا دیں',
  'More animal stickers are waiting for a grown-up to unlock.': 'مزید جانوروں کے اسٹیکرز کھلوانے کے لیے کسی بڑے سے کہیں۔',
  'Stickers collected': 'جمع کیے گئے اسٹیکرز', 'COLLECTED ✓': 'جمع ہو گیا ✓',
  'NOT YET': 'ابھی نہیں',
  "Oopsie! That's okay! Let's try again!": 'ارے، کوئی بات نہیں! چلو دوبارہ کوشش کرتے ہیں!',
  'You found it! ⭐ 🎉': 'مل گیا! ⭐ 🎉', 'Play again': 'چلو، دوبارہ کھیلتے ہیں!',
  'Interesting facts': 'مزے کی معلومات', 'Collect sticker to unlock': 'اسٹیکر جمع کریں اور کھولیں',
  'Grown-up tip': 'والدین کے لیے مشورہ',
};

const arabic: Record<string, string> = {
  'HELLO, LITTLE EXPLORER': 'مرحبًا أيها المستكشف الصغير!',
  'Welcome to ABC Friends!': 'مرحبًا بك في أصدقاء الأبجدية!',
  'Let’s Learn!': 'هيا نتعلّم!', 'A happy little world of letters and animals.': 'عالم صغير مليء بالحروف والحيوانات الممتعة.',
  'Tap a friend to play peekaboo!': 'المس صديقًا لتلعب معه الغمّيضة!',
  'Choose a friend': 'اختر صديقًا', 'Pick an animal to be your little buddy.': 'اختر حيوانًا ليكون صديقك الصغير.',
  'Sound on?': 'هل تريد تشغيل الصوت؟', 'You can change this later with a grown-up.': 'يمكنك تغيير ذلك لاحقًا بمساعدة أحد الكبار.',
  'Next': 'التالي', 'Let’s play!': 'هيا نلعب!', 'Sound on': 'تشغيل الصوت', 'Sound off': 'إيقاف الصوت',
  'Music on': 'تشغيل الموسيقى', 'Music off': 'إيقاف الموسيقى',
  'Welcome': 'مرحبًا', 'Choose an activity': 'اختر نشاطًا', 'Tap a picture and let’s play.': 'اضغط على صورة لنبدأ اللعب.',
  'Animal Homes': 'بيوت الحيوانات', 'Which letter starts this word?': 'بأي حرف تبدأ هذه الكلمة؟',
  'Which letter starts this animal’s name?': 'بأي حرف يبدأ اسم هذا الحيوان؟',
  'Which animal starts with this letter?': 'أي حيوان يبدأ بهذا الحرف؟', 'Hear the letter and animal': 'استمع إلى الحرف واسم الحيوان',
  'Tap the matching animal': 'اضغط على الحيوان المطابق', 'Trace the big letter with your finger to earn a star!': 'تتبّع الحرف الكبير بإصبعك لتحصل على نجمة!',
  'You earned a star! Trace the next letter.': 'حصلت على نجمة! تتبّع الحرف التالي.', 'Follow the letter shape. Little lines are okay!': 'اتبع شكل الحرف. لا بأس إن لم تكن الخطوط مستقيمة تمامًا!',
  'Pick the name of this color': 'اختر اسم هذا اللون', 'Pick the name of this shape': 'اختر اسم هذا الشكل',
  'How many stars?': 'كم عدد النجوم؟', 'Getting our jungle ready…': 'نجهّز غابتنا…',
  'Finish an activity to earn a star and a sticker reward.': 'أكمل نشاطًا لتحصل على نجمة وملصق.', 'COLLECTED ✓': 'تم الجمع ✓',
  'Learn ABC': 'تعلّم الحروف الإنجليزية', 'Letters & words': 'الحروف والكلمات', 'Trace Letters': 'تتبّع الحروف',
  'Draw with a finger': 'ارسم بإصبعك', 'Animal Sounds': 'أصوات الحيوانات', 'Meet animal friends': 'تعرّف على أصدقاء الحيوانات',
  'Meet A to Z animal friends': 'تعرّف على حيوانات من A إلى Z', 'Listen and tap': 'استمع واضغط', 'Match Game': 'لعبة المطابقة',
  'Pair letters & animals': 'طابق الحروف مع الحيوانات', 'Colors & Shapes': 'الألوان والأشكال', 'See, say and play': 'شاهد وقل والعب',
  'Mini Games': 'ألعاب قصيرة', 'Eight changing mini-games': 'ثماني ألعاب قصيرة ومتجددة', 'Sticker Book': 'دفتر الملصقات',
  'Your animal friends': 'أصدقاؤك من الحيوانات', 'Feed a hungry friend': 'أطعم صديقًا جائعًا', 'Find where friends live': 'اكتشف أين يعيش أصدقاؤك',
  'Find the animal twins': 'اعثر على الحيوانين المتشابهين', 'Parent': 'للوالدين', 'Grown-ups only area': 'منطقة خاصة بالكبار',
  'Parent Dashboard': 'لوحة الوالدين', 'Family controls': 'إعدادات العائلة', 'Premium': 'بريميوم',
  'Unlock every activity': 'افتح جميع الأنشطة', 'Progress': 'التقدّم', 'See activities and stars': 'عرض الأنشطة والنجوم',
  'Settings': 'الإعدادات', 'Sound, profile and reset': 'الصوت والملف الشخصي وإعادة الضبط', 'Privacy & help': 'الخصوصية والمساعدة',
  'Privacy, terms and support': 'الخصوصية والشروط والدعم', 'Done ✕': 'تم ✕', 'Little explorer': 'المستكشف الصغير',
  'activities': 'أنشطة', 'Child Progress': 'تقدّم الطفل', 'Letters explored': 'الحروف التي تعرّف إليها', 'Letters traced': 'الحروف التي تتبّعها',
  'Activities played': 'الأنشطة التي لعبها', 'Stars earned': 'النجوم التي حصل عليها', 'This week': 'هذا الأسبوع',
  'No activities completed in the last 7 days.': 'لم يكتمل أي نشاط خلال الأيام السبعة الماضية.', 'Practice suggestion': 'اقتراح للتدريب',
  'Trace this letter together:': 'تتبّعا هذا الحرف معًا:', 'Grown-up tip': 'نصيحة للكبار',
  'Trace the letter in the air together, then find something that begins with it.': 'ارسما الحرف في الهواء معًا، ثم ابحثا عن شيء يبدأ به.',
  'All letters explored': 'تعرّفت إلى جميع الحروف', "Today's 5-minute adventure": 'مغامرة اليوم في خمس دقائق', 'Today’s 5-minute adventure': 'مغامرة اليوم في خمس دقائق',
  'Animal Band': 'فرقة الحيوانات', 'Make a song with your animal friends.': 'اصنع أغنية مع أصدقائك من الحيوانات.',
  'Story Quest': 'مغامرة القصة', 'Follow Lion across the river.': 'اعبر النهر مع الأسد.',
  'A trail of tiny bubbles leads to the glowing shell. Follow it through the pond!': 'يقودك درب الفقاعات الصغيرة إلى الصدفة المضيئة. اتبعه عبر البركة!', 'The picnic basket is hidden in the bamboo grove. Follow the lanterns to find it!': 'سلة النزهة مخبأة في غابة الخيزران. اتبع الفوانيس للعثور عليها!', 'Find the first letter in SHELL.': 'اعثر على الحرف الأول في SHELL.', 'Find the first letter in MOON.': 'اعثر على الحرف الأول في MOON.', 'The bubbles lead to Turtle’s glowing shell.': 'تقود الفقاعات إلى صدفة السلحفاة المضيئة.', 'Follow the lanterns to Panda’s lost picnic basket.': 'اتبع الفوانيس للعثور على سلة نزهة باندا المفقودة.',
  'Every Story Quest adventure': 'كل مغامرات القصة', 'Find the first letter in BOAT.': 'اعثر على الحرف الأول في BOAT.', 'Find the first letter in LOG.': 'اعثر على الحرف الأول في LOG.', 'Choose an ending for your story.': 'اختر نهاية قصتك.', 'You found the first letter!': 'لقد وجدت الحرف الأول!', 'Getting your story ready…': 'نجهز قصتك…', 'Follow the bubble trail': 'اتبع درب الفقاعات', 'Step across the lily pads': 'اعبر فوق أوراق الزنبق', 'Follow the lanterns': 'اتبع الفوانيس', 'Follow the pawprints': 'اتبع آثار الأقدام',
  'Choose a jungle story to play!': 'اختر قصة من قصص الغابة!', 'PICK AN ADVENTURE': 'اختر مغامرة', 'Start this story': 'ابدأ هذه القصة', 'Choose another story': 'اختر قصة أخرى',
  'Lion and the Lost Star': 'الأسد والنجمة المفقودة', 'Help Lion bring his star home.': 'ساعد الأسد ليعيد نجمته إلى المنزل.',
  'Turtle and the Glow Shell': 'السلحفاة والصدفة المضيئة', 'Find Turtle’s glowing shell.': 'اعثر على صدفة السلحفاة المضيئة.', 'Turtle lost a glowing shell. Will you help find it?': 'فقدت السلحفاة صدفتها المضيئة. هل تساعد في العثور عليها؟', 'The glow shell is across the river! Which way should we go?': 'الصدفة المضيئة على الضفة الأخرى! أي طريق نسلك؟',
  'We found the glow shell! What should Turtle do with it?': 'وجدنا الصدفة المضيئة! ماذا تفعل بها السلحفاة؟', 'Share the shell light with friends': 'شارك ضوء الصدفة مع الأصدقاء', 'Set it on the wishing tree': 'ضعها على شجرة الأمنيات', 'Turtle shared the shell light. The jungle sparkled all night!': 'شاركت السلحفاة ضوء الصدفة، فتألقت الغابة طوال الليل!', 'The glow shell lit the wishing tree. Everyone made a wish!': 'أضاءت الصدفة المضيئة شجرة الأمنيات. وتمنى الجميع أمنية!',
  'Panda and the Moon Picnic': 'باندا ونزهة تحت ضوء القمر', 'Bring Panda’s picnic basket back.': 'أعد سلة نزهة باندا.', 'Panda’s picnic basket floated across the river. Can you bring it back?': 'عبرت سلة نزهة باندا النهر. هل تستطيع إعادتها؟', 'The picnic basket is across the river! Which way should we go?': 'سلة النزهة على الضفة الأخرى! أي طريق نسلك؟', 'We found the picnic basket! What should Panda do?': 'وجدنا سلة النزهة! ماذا تفعل باندا؟', 'Share the picnic with friends': 'شارك النزهة مع الأصدقاء', 'Save a treat for Owl': 'احتفظ بحلوى للبومة', 'Panda shared the picnic. All the jungle friends had a feast!': 'شاركت باندا النزهة، فأقام أصدقاء الغابة وليمة!', 'Panda saved a treat for Owl. They watched the moon together!': 'احتفظت باندا بحلوى للبومة. وشاهدا القمر معًا!',
  'STORY QUEST • JUNGLE MISSION': 'مغامرة القصة • مهمة الغابة', 'Lion lost a little star. Will you help him find it?': 'فقد الأسد نجمة صغيرة. هل تساعده في العثور عليها؟',
  'The star is across the river! Which way should we go?': 'النجمة على الضفة الأخرى! أي طريق نسلك؟', 'A firefly left a letter clue. Find the first letter in STAR.': 'تركت اليراعة دليلًا من حرف. اعثر على أول حرف في كلمة STAR.',
  'A firefly says: find the first letter in BOAT.': 'تقول اليراعة: اعثر على أول حرف في BOAT.', 'A firefly says: find the first letter in LOG.': 'تقول اليراعة: اعثر على أول حرف في LOG.',
  'B is the first letter in BOAT! You found it!': 'أول حرف في BOAT هو B! لقد وجدته!', 'L is the first letter in LOG! You found it!': 'أول حرف في LOG هو L! لقد وجدته!',
  'The leaf boat brought us to a sleepy turtle.': 'أوصلنا قارب الورقة إلى سلحفاة نعسانة.', 'We hopped across and met a friendly frog.': 'قفزنا إلى الضفة الأخرى وقابلنا ضفدعًا ودودًا.',
  'We found the star! What should Lion do with it?': 'وجدنا النجمة! ماذا يفعل بها الأسد؟', 'You shared the starlight! The whole jungle shines tonight.': 'شاركت ضوء النجمة مع الأصدقاء! ستضيء الغابة كلها الليلة.',
  'You placed the star on the wishing tree. Everyone gets a wish!': 'وضعت النجمة على شجرة الأمنيات. صار لكل واحد أمنية!', 'Leave Story Quest': 'غادر مغامرة القصة', 'Adventure progress': 'تقدم المغامرة', 'Hear the story': 'استمع إلى القصة',
  'Start the adventure': 'ابدأ المغامرة', 'Sail in the leaf boat': 'أبحر في قارب الورقة', 'Hop across the log bridge': 'اعبر جسر الجذع', 'Find the first letter in STAR.': 'اعثر على أول حرف في STAR!', 'You found the star letter!': 'وجدت حرف النجمة!',
  'Share the light with friends': 'شارك الضوء مع الأصدقاء', 'Put it on the wishing tree': 'ضعها على شجرة الأمنيات', 'Play the adventure again': 'العب المغامرة مرة أخرى',
  'Build a Little Story': 'لنؤلف قصة قصيرة', 'Pick a friend, a place, and a surprise.': 'اختر صديقًا ومكانًا ومفاجأة.',
  'You are the story maker!': 'أنت مؤلف القصة!', 'Who is your story about?': 'عن مَن تحكي قصتك؟',
  'Where will your friend go?': 'إلى أين سيذهب صديقك؟', 'What will your friend find?': 'ماذا سيجد صديقك؟', 'What should your friend do?': 'ماذا ينبغي لصديقك أن يفعل؟', 'What did your friend find?': 'ماذا وجد صديقك؟', 'Share it with friends': 'شارك المفاجأة مع الأصدقاء', 'Keep it safe': 'احتفظ بها بأمان', 'You remembered!': 'لقد تذكرت!',
  'Your very own story is ready!': 'قصتك الخاصة جاهزة!', 'Read it again': 'اقرأها مرة أخرى', 'Read my story': 'اقرأ قصتي',
  'Make another story ✨': 'لنؤلف قصة أخرى ✨', '‹ Back': '‹ رجوع', 'PREMIUM': 'بريميوم',
  'Sunny Garden': 'الحديقة المشمسة', 'the Sunny Garden': 'الحديقة المشمسة', 'Rainbow Lake': 'بحيرة قوس قزح', 'the Rainbow Lake': 'بحيرة قوس قزح',
  'Moonlit Jungle': 'الغابة المقمرة', 'the Moonlit Jungle': 'الغابة المقمرة', 'a singing golden star': 'نجمة ذهبية تغني',
  'a tiny magic drum': 'طبلة سحرية صغيرة', 'a bright red balloon': 'بالون أحمر زاهٍ',
  'Featured activities': 'الأنشطة المميزة', 'All activities': 'جميع الأنشطة', 'FEATURED ACTIVITY': 'نشاط مميز',
  'Teach the Lion!': 'علّم الأسد!', 'He makes silly mistakes. Can you help?': 'يرتكب الأسد أخطاءً طريفة. هل يمكنك مساعدته؟',
  'Try again': 'حاول مرة أخرى', 'Next lesson': 'الدرس التالي', 'Finish lesson': 'إنهاء الدرس',
  'Tap the right friend!': 'المسوا الصديق الصحيح!',
  'Tap its first letter!': 'المسوا الحرف الأول من اسمه!', 'What letter starts this animal?': 'ما الحرف الأول في اسم هذا الحيوان؟', 'Hear the animal clue': 'استمعوا إلى تلميح الحيوان',
  'You taught Lion!': 'لقد علّمت الأسد!', 'Try another lesson pack': 'جرّب مجموعة دروس أخرى',
  'Play free lessons again': 'العب الدروس المجانية مرة أخرى', 'Unlock 6 more lessons': 'افتح 6 دروس أخرى',
  'Lion learned three letters because you helped. A new lesson pack is ready!': 'تعلّم الأسد ثلاثة أحرف بمساعدتك. مجموعة دروس جديدة جاهزة!',
  'Lion learned three letters because you helped. You can play these free lessons again.': 'تعلّم الأسد ثلاثة أحرف بمساعدتك. يمكنك لعب هذه الدروس المجانية مرة أخرى.',
  'You are a wonderful teacher! Lion learned three new letters.': 'أنت معلم رائع! تعلّم الأسد ثلاثة أحرف جديدة.',
  'Make a beat with animal sounds!': 'اصنع إيقاعًا بأصوات الحيوانات!',
  'Pick at least two friends. Then tap the beat dots or generate a groove.': 'اختر صديقين على الأقل. ثم اضغط على نقاط الإيقاع أو أنشئ لحنًا.',
  'Three animal sounds are free. Premium opens all six sounds and more ways to mix.': 'ثلاثة أصوات حيوانات مجانية. يتيح بريميوم الأصوات الستة وطرقًا أكثر لمزجها.',
  'Your beat grid': 'شبكة الإيقاع', 'Beat kit on · Kick + snare + hats': 'مجموعة الإيقاع مفعّلة · كيك + سنير + هاي هات',
  'Beat kit off': 'مجموعة الإيقاع متوقفة', 'Clear stage': 'أخلِ المسرح', 'Surprise groove': 'لحن مفاجئ',
  'Play groove': 'شغّل اللحن', 'Stop': 'إيقاف', 'Make another story': 'ألّف قصة أخرى',
  'Premium unlocks three more animal sounds for your grooves.': 'يفتح بريميوم ثلاثة أصوات حيوانات إضافية لإيقاعاتك.',
  'A little learning journey for today.': 'رحلة تعلّم صغيرة لهذا اليوم.', "Today's letter": 'حرف اليوم', 'Meet the letter': 'تعرّف على الحرف',
  'Listen & say': 'استمع وكرّر', 'Trace the letter': 'تتبّع الحرف', 'Trace this letter with your finger. Take your time!': 'تتبّع هذا الحرف بإصبعك. خذ وقتك!',
  'Start tracing': 'ابدأ التتبّع', 'Try it together': 'جرّبا معًا', 'We found it!': 'وجدناه!', 'Adventure complete!': 'اكتملت المغامرة!',
  'Step complete': 'اكتملت الخطوة', 'Ready when you are': 'ابدأ عندما تكون مستعدًا', 'Back to adventure': 'العودة إلى المغامرة',
  'App language': 'لغة التطبيق', 'Language': 'اللغة', 'Close': 'إغلاق', 'Opens language choices': 'فتح خيارات اللغة',
  'Choose app language': 'اختر لغة التطبيق', 'Choose the language for this app.': 'اختر اللغة التي تريد استخدامها في التطبيق.',
  'Voice needs a grown-up': 'نحتاج إلى مساعدة أحد الكبار للصوت',
  'This device could not start speech in this language. Your app language is saved. Ask a grown-up to install its voice in Android text-to-speech settings.': 'تعذّر تشغيل النطق بهذه اللغة على هذا الجهاز. تم حفظ لغة التطبيق. اطلب من أحد الكبار تثبيت الصوت من إعدادات تحويل النص إلى كلام في Android.',
  'Later': 'لاحقًا', 'Speech setup': 'إعداد الصوت',
  'If a voice is missing, a grown-up can choose the speech engine and install Urdu or Korean voice data here. Return to the app and test the voice.': 'إذا لم يتوفر الصوت، يمكن لأحد الكبار اختيار محرك النطق وتثبيت بيانات الصوت العربية أو الأردية أو الكورية هنا. عُد إلى التطبيق واختبر الصوت.',
  'Open Android voice settings': 'فتح إعدادات الصوت في Android', 'Test selected voice': 'اختبار الصوت المحدد',
  'Open your device accessibility or speech settings to manage voices.': 'افتح إعدادات تسهيل الاستخدام أو النطق لإدارة الأصوات على جهازك.',
  'Settings could not open': 'تعذّر فتح الإعدادات', 'Open Android Settings, then search for Text-to-speech output and install the selected language voice.': 'افتح إعدادات Android، وابحث عن تحويل النص إلى كلام، ثم ثبّت صوت اللغة المحددة.',
  'Voice test': 'اختبار الصوت', 'Speech started. If you need offline speech, check that this language voice is downloaded.': 'بدأ النطق. إذا أردت استخدامه دون إنترنت، فتأكد من تنزيل صوت هذه اللغة.',
  'Speech could not start. Open voice settings and install this language voice, then try again.': 'تعذّر بدء النطق. افتح إعدادات الصوت وثبّت صوت هذه اللغة، ثم حاول مرة أخرى.',
  'No clear result came back. Listen for the sample; if it is silent, install the language voice in settings.': 'لم نتلقَّ نتيجة واضحة. استمع إلى العينة؛ وإذا لم تسمع شيئًا، فثبّت صوت اللغة من الإعدادات.',
  'English': 'الإنجليزية', 'Arabic': 'العربية', 'Urdu': 'الأردية', 'Korean': 'الكورية', 'Child profile': 'ملف الطفل', 'Optional nickname': 'اسم مستعار (اختياري)',
  'Version': 'الإصدار', 'Checking code…': 'جارٍ التحقق من الرمز…', 'Verify reviewer code': 'التحقق من رمز المراجع',
  'Restore purchases': 'استعادة المشتريات', 'Tap to feed!': 'اضغط لإطعامه!', 'Hear it': 'استمع', 'FRIEND': 'الصديق', 'NOT YET': 'ليس بعد',
  'Drag food to your friend or tap to feed!': 'اسحب الطعام إلى صديقك أو اضغط لإطعامه!',
  'Drag the food to your friend': 'اسحب الطعام إلى صديقك',
  'Try dropping the food on your friend.': 'جرّب إسقاط الطعام على صديقك.',
  'Interesting facts': 'معلومات ممتعة', 'Collect sticker to unlock': 'اجمع ملصقًا لفتح المحتوى', 'Yum yum! ⭐': 'لذيذ! ⭐',
  'Balloons': 'البالونات', 'Animal Match': 'مطابقة الحيوانات', 'First Letter': 'الحرف الأول', 'Colors': 'الألوان', 'Shapes': 'الأشكال',
  'Count': 'العدّ', 'Puzzle': 'الأحجية', 'Bubbles': 'الفقاعات', 'Optional child nickname': 'اسم الطفل المستعار (اختياري)',
  'Sound controls': 'إعدادات الصوت', 'Voice': 'الصوت', 'Music': 'الموسيقى', 'Sound effects': 'المؤثرات الصوتية',
  'ON': 'تشغيل', 'OFF': 'إيقاف', 'Turn voice off': 'إيقاف الصوت المنطوق', 'Turn voice on': 'تشغيل الصوت المنطوق',
  'Turn music off': 'إيقاف الموسيقى', 'Turn music on': 'تشغيل الموسيقى', 'Reset all progress': 'إعادة ضبط كل التقدّم',
  'Reset this device?': 'هل تريد إعادة ضبط هذا الجهاز؟', 'Cancel': 'إلغاء', 'Reset progress': 'إعادة ضبط التقدّم',
  'Please wait…': 'يرجى الانتظار…', 'Grown-ups': 'للكبار', 'Parent Gate': 'تحقّق الوالدين', 'Hold…': 'استمر بالضغط…',
  'Hold here': 'اضغط هنا باستمرار', 'Opening parent area…': 'جارٍ فتح منطقة الوالدين…',
  'Children can keep enjoying the activities.': 'يمكن للأطفال مواصلة الاستمتاع بالأنشطة.', 'Privacy & Help': 'الخصوصية والمساعدة',
  'Privacy-first by design': 'الخصوصية أولويتنا', 'Read Privacy Policy': 'اقرأ سياسة الخصوصية', 'Terms of use': 'شروط الاستخدام',
  'Find the Letter': 'ابحث عن الحرف', 'Match the Friend': 'طابق الصديق', 'Animal Friends': 'أصدقاء الحيوانات', 'Count & Feed': 'عُد وأطعم',
  'Memory Match': 'لعبة الذاكرة والمطابقة', 'Back': 'رجوع', 'Next friend': 'الصديق التالي',
  'Next match': 'المطابقة التالية', 'Listen to the question': 'استمع إلى السؤال', 'Listen to the letter': 'استمع إلى الحرف',
  'Wonderful tracing!': 'أحسنت تتبّع الحرف!', 'You found every animal pair!': 'وجدت جميع أزواج الحيوانات!',
  'You found every friend!': 'وجدت جميع الأصدقاء!', 'You found every friend! ⭐': 'وجدت جميع الأصدقاء! ⭐',
  'Well matched!': 'أحسنت المطابقة!', 'You found it!': 'وجدته!', 'You found it! ⭐ 🎉': 'وجدته! ⭐ 🎉', 'A perfect match!': 'تطابق رائع!',
  'Hooray! You did it!': 'رائع! لقد نجحت!', 'Try another letter!': 'جرّب حرفًا آخر!', 'Please try again': 'حاول مرة أخرى',
  'Privacy policy': 'سياسة الخصوصية',
  'This Google Play account has access to the full learning library.': 'يتيح حساب Google Play هذا الوصول إلى مكتبة التعلّم كاملة.',
  'No child account is required': 'لا حاجة إلى إنشاء حساب للطفل', 'Tap for a surprise!': 'اضغط لتكتشف المفاجأة!',
  'Tap for a confetti party!': 'اضغط لتبدأ حفلة قصاصات الورق!',
};

Object.assign(arabic, {
  'That’s Red! 🌈': 'إنه اللون الأحمر! 🌈', '🔊 Tap me to hear a hello!': '🔊 اضغط عليّ لسماع التحية!',
  'Hi,': 'مرحبًا،', '⭐ Premium active': '⭐ بريميوم مفعّل', 'activities completed': 'أنشطة مكتملة', 'days played': 'أيام من اللعب',
  'Let’s pop a balloon! Listen for the letter and find it.': 'هيا نفرّقع بالونًا! استمع إلى الحرف ثم اعثر عليه.',
  'Let’s match animals to their starting letters! Listen and choose.': 'هيا نطابق الحيوانات مع الحروف التي تبدأ بها أسماؤها! استمع واختر.',
  'Let’s find the first letter in each animal’s name!': 'هيا نعثر على الحرف الأول من اسم كل حيوان!',
  'Let’s play with colors! Listen and find the right color.': 'هيا نلعب بالألوان! استمع واختر اللون الصحيح.',
  'Let’s hunt for shapes! Listen and find the right shape.': 'هيا نبحث عن الأشكال! استمع واختر الشكل الصحيح.',
  'Let’s count the stars together! Listen and choose the number.': 'هيا نعدّ النجوم معًا! استمع واختر العدد.',
  'Let’s solve an animal puzzle! Listen and find the animal.': 'هيا نحلّ أحجية الحيوانات! استمع واعثر على الحيوان.',
  'Let’s pop letter bubbles! Listen and find the matching letter.': 'هيا نفرّقع فقاعات الحروف! استمع واعثر على الحرف المطابق.',
  'Tap a color to find out something fun!': 'اضغط على لون لتكتشف معلومة ممتعة!', 'Tap a shape to find out something fun!': 'اضغط على شكل لتكتشف معلومة ممتعة!',
  'Did you know?': 'هل تعلم؟', 'Can you find...': 'هل يمكنك العثور على…',
  'Email privacy support': 'راسل فريق دعم الخصوصية', 'Hear the counting prompt': 'استمع إلى سؤال العدّ', 'Choose buddy': 'اختر صديقك',
  'Your purchase could not be completed right now.': 'تعذّر إكمال عملية الشراء الآن.', 'Email address': 'عنوان البريد الإلكتروني',
  'Hello': 'مرحبًا', 'friend': 'يا صديقي', 'Yes!': 'أحسنت!', 'Yummy!': 'لذيذ!', 'Let’s learn and play together.': 'هيا نتعلّم ونلعب معًا.',
  'Find the letter A': 'ابحث عن الحرف A', 'All friends found a home! ⭐': 'وجد جميع الأصدقاء بيوتهم! ⭐', 'Animal pairs': 'أزواج الحيوانات',
  'Ask a grown-up': 'اطلب مساعدة أحد الكبار', 'Ask a grown-up to open the Parent area.': 'اطلب من أحد الكبار فتح منطقة الوالدين.',
  'Back to parent area': 'العودة إلى منطقة الوالدين', 'Can you feed': 'هل يمكنك إطعام', 'Clear': 'مسح', 'Contact': 'تواصل معنا',
  'Feed another friend': 'أطعم صديقًا آخر', 'Find something nearby that starts with this letter.': 'ابحث حولك عن شيء يبدأ بهذا الحرف.',
  'Find two of the same animal!': 'اعثر على حيوانين متطابقين!', 'Finish the step above first.': 'أكمل الخطوة السابقة أولًا.',
  'For a grown-up: press and hold the button for 3 seconds.': 'للكبار: اضغط باستمرار على الزر لمدة 3 ثوانٍ.',
  'For grown-ups': 'للكبار', 'Grown-up tip: count real snacks together after the game.': 'نصيحة للكبار: عُدّوا الوجبات الخفيفة الحقيقية معًا بعد اللعب.',
  'Hear this letter and word again': 'استمع إلى هذا الحرف والكلمة مرة أخرى', 'Invite a friend': 'ادعُ صديقًا', 'Loading one-time purchase': 'جارٍ تحميل خيار الشراء لمرة واحدة',
  'Meet new animals': 'تعرّف على حيوانات جديدة', 'More animal stickers are waiting for a grown-up to unlock.': 'هناك ملصقات حيوانات أخرى بانتظار أحد الكبار لفتحها.',
  'More letters are waiting!': 'هناك حروف أخرى بانتظارك!', 'Open the whole jungle': 'افتح الغابة بأكملها', 'Play again': 'العب مرة أخرى',
  'Press and hold to enter parent area': 'اضغط باستمرار للدخول إلى منطقة الوالدين', 'Premium is unlocked ⭐': 'تم فتح بريميوم ⭐',
  'Resetting progress does not refund or remove a Google Play purchase.': 'إعادة ضبط التقدّم لا تلغي عملية شراء Google Play ولا تستردّ ثمنها.',
  'Sticker collected!': 'تم جمع الملصق!', 'Stickers collected': 'الملصقات التي جُمعت', 'Tap a letter, picture or animal friend': 'اضغط على حرف أو صورة أو صديق من الحيوانات',
  'Tap an animal with 🔊 to hear its sound!': 'اضغط على حيوان يحمل 🔊 للاستماع إلى صوته!',
  'Tap an animal to hear its sound!': 'اضغط على حيوان للاستماع إلى صوته!', 'Trace a Letter': 'تتبّع حرفًا', 'Trace progress': 'تقدّم التتبّع',
  'Trace the letter to fill it in!': 'تتبّع الحرف لملئه!', 'Where does this friend live?': 'أين يعيش هذا الصديق؟', 'Your little collection': 'مجموعتك الصغيرة',
  'A LITTLE LEARNING, A LOT OF JOY': 'تعلّم قليل، وفرح كثير', 'A LITTLE PEACE OF MIND': 'راحة بال للكبار',
  'A playful place for little learners to explore the alphabet, trace letters and meet animal friends—at their own pace.': 'مساحة مرحة يتعرّف فيها الصغار على الأبجدية ويتتبّعون الحروف ويلتقون أصدقاء الحيوانات، كلٌّ حسب وتيرته.',
  'Every tap makes a brand-new confetti explosion! 🎊': 'كل ضغطة تصنع انفجارًا جديدًا من قصاصات الورق! 🎊',
  'Explore letters, trace the alphabet and play animal learning games with ABC Friends. A joyful, offline-first learning app for young children.': 'اكتشف الحروف وتتبع الأبجدية والعب ألعاب التعلّم مع الحيوانات في ABC Friends. تطبيق تعليمي ممتع للأطفال الصغار يعمل دون إنترنت.',
  'Learn • Trace • Play': 'تعلّم • تتبّع • العب', 'Letters, animals & happy little games': 'حروف وحيوانات وألعاب صغيرة ممتعة',
  'Little activities. Big discoveries.': 'أنشطة صغيرة واكتشافات كبيرة.', 'Little learners, happy discoveries.': 'متعلّمون صغار واكتشافات سعيدة.',
  'Made for little hands': 'مصمّم للأيدي الصغيرة', 'No child account is required. A child’s optional nickname, avatar, settings, and learning progress stay on this device.': 'لا حاجة إلى حساب للطفل. يبقى الاسم المستعار والصورة الرمزية والإعدادات وتقدّم التعلّم الاختيارية على هذا الجهاز.',
  'Offline-friendly play': 'اللعب متاح دون إنترنت', 'One secure payment through Google Play. No subscription or renewal.': 'دفعة واحدة آمنة عبر Google Play، بلا اشتراك أو تجديد.',
  'Pay once · Keep it forever': 'ادفع مرة واحدة · واحتفظ به دائمًا', 'Pick a party, then tap anywhere to send confetti flying!': 'اختر حفلة، ثم اضغط في أي مكان لتطير قصاصات الورق!',
  'Ready for a little learning adventure?': 'هل أنت مستعد لمغامرة تعلّم صغيرة؟', 'Start exploring ABC Friends': 'ابدأ استكشاف ABC Friends',
  'Tap below to learn something fun!': 'اضغط أدناه لتتعلّم شيئًا ممتعًا!', 'Birthday': 'عيد الميلاد', 'Friends': 'الأصدقاء',
  'Great job': 'أحسنت!', 'Animal facts': 'معلومات عن الحيوانات', 'Oopsie! That’s okay! Let’s try again!': 'أوه! لا بأس، هيا نحاول مرة أخرى!',
  'Birthday party!': 'حفلة عيد الميلاد!', 'Make a wish and celebrate together!': 'تمنَّ أمنية واحتفلوا معًا!', 'Happy birthday! Make a wish!': 'عيد ميلاد سعيد! تمنَّ أمنية!',
  'Friends forever!': 'أصدقاء إلى الأبد!', 'Every day is better with friends.': 'كل يوم أجمل مع الأصدقاء.', 'Yay for wonderful friends!': 'مرحى للأصدقاء الرائعين!',
  'You did amazing!': 'لقد أبدعت!', 'Let’s cheer for our little star!': 'هيا نشجّع نجمنا الصغير!',
  'A DAY TO CELEBRATE': 'يوم للاحتفال', 'SIDE BY SIDE': 'جنبًا إلى جنب', 'YOU ARE A STAR': 'أنت نجم',
  'Listen': 'استمع', 'Listen again': 'استمع مرة أخرى', 'You found it! Great job!': 'لقد وجدته! أحسنت!', 'It is not that letter. Try again!': 'هذا ليس الحرف المطلوب. حاول مرة أخرى!',
  'Activities': 'الأنشطة', 'Advertisement': 'إعلان', 'Celebrate with friends': 'احتفل مع الأصدقاء', 'For parents': 'للوالدين', 'Google Play checkout': 'الدفع عبر Google Play',
  'Launch offer': 'عرض الإطلاق', 'Lifetime Premium': 'بريميوم مدى الحياة', 'All 26 letters and tracing': 'الحروف الـ26 وأنشطة التتبّع',
  '26 animal friends': '26 صديقًا من الحيوانات', 'All games, colors and shapes': 'جميع الألعاب والألوان والأشكال', 'Every sticker': 'جميع الملصقات',
  'Purchase restored': 'تمت استعادة عملية الشراء', 'No purchase found': 'لم يتم العثور على عملية شراء', 'Premium unlocked': 'تم فتح بريميوم',
  'Not completed': 'لم يكتمل', 'The store did not confirm the purchase yet.': 'لم يؤكد المتجر عملية الشراء بعد.',
  'Your ABC Friends purchase has been restored.': 'تمت استعادة عملية شرائك لتطبيق ABC Friends.',
  'No ABC Friends purchase was found for this Google Play account.': 'لم نعثر على عملية شراء ABC Friends لهذا الحساب على Google Play.',
  'Purchase canceled.': 'تم إلغاء عملية الشراء.', 'Premium is unlocked for your Google Play account. Enjoy the full learning library!': 'تم فتح بريميوم لحسابك على Google Play. استمتع بمكتبة التعلّم كاملة!',
  'Progress is stored on this device. It is a play summary, not an educational assessment.': 'يُحفظ التقدّم على هذا الجهاز. وهو ملخّص للعب وليس تقييمًا تعليميًا.',
  'Sticker collection progress': 'تقدّم جمع الملصقات', 'Tap': 'اضغط', 'This adventure works offline and progress stays on this device.': 'تعمل هذه المغامرة دون إنترنت ويبقى التقدّم على هذا الجهاز.',
  'This clears stars, stickers and activity progress. Your profile and Premium access will stay.': 'سيؤدي هذا إلى مسح النجوم والملصقات وتقدّم الأنشطة. سيبقى ملفك الشخصي وإمكانية الوصول إلى بريميوم.',
  'A–Z animal friends 🐾': 'أصدقاء الحيوانات من A إلى Z 🐾', 'Reviewer access code': 'رمز دخول المراجع',
  'Google Play could not check your purchases right now.': 'تعذّر على Google Play التحقق من مشترياتك الآن.',
  'Google Play could not complete this purchase. Premium was not unlocked.': 'تعذّر على Google Play إكمال عملية الشراء. لم يتم فتح بريميوم.',
  'Contact support': 'تواصل مع الدعم', 'Try another one!': 'جرّب خيارًا آخر!', 'Keep looking!': 'واصل البحث!',
  'Tap the animal whose name starts with this letter': 'اضغط على الحيوان الذي يبدأ اسمه بهذا الحرف', 'Keep playing to earn animal stickers! 🐾': 'واصل اللعب لتحصل على ملصقات الحيوانات! 🐾',
  'More to explore': 'المزيد لاستكشافه', 'Locked': 'مقفل', 'More friends': 'المزيد من الأصدقاء', 'Look for the animal!': 'ابحث عن الحيوان!',
  'Keep trying!': 'واصل المحاولة!', 'Super play! ⭐': 'لعب رائع! ⭐', 'Try Premium': 'جرّب بريميوم',
  'All set!': 'كل شيء جاهز!', 'Not available': 'غير متاح', 'Play letter challenge': 'العب تحدّي الحروف', 'Play Count & Feed': 'العب العدّ والإطعام',
  'Purchases are not configured yet.': 'لم يتم إعداد عمليات الشراء بعد.', 'Premium is ready on this device.': 'بريميوم جاهز على هذا الجهاز.',
  'letters': 'حروف', 'Give': 'أعطِ', 'Let’s try another home.': 'هيا نجرّب منزلًا آخر.',
  'OF': 'من', 'Could not check the code. Connect to the internet and try again.': 'تعذّر التحقق من الرمز. اتصل بالإنترنت ثم حاول مرة أخرى.',
  'Letters, tracing, animal sounds and happy little games for young learners.': 'حروف وتتبع وأصوات حيوانات وألعاب ممتعة للمتعلمين الصغار.',
  'Made for curious kids. Considered for parents.': 'مصمّم للأطفال الفضوليين، مع مراعاة احتياجات الوالدين.',
  'Short, joyful ways to build early letter and learning skills.': 'طرق قصيرة وممتعة لتنمية مهارات الحروف والتعلّم المبكر.',
  'Oopsie! That\'s okay! Let\'s try again!': 'أوه! لا بأس، هيا نحاول مرة أخرى!',
  'Test ad failed:': 'تعذّر تحميل الإعلان التجريبي:',
  'Test ad request unavailable. Check consent and network, then reopen this page.': 'طلب الإعلان التجريبي غير متاح. تحقّق من الموافقة والاتصال بالإنترنت، ثم أعد فتح هذه الصفحة.',
  'That reviewer code could not be verified. Check the code and try again.': 'تعذّر التحقق من رمز المراجع. تحقّق من الرمز وحاول مرة أخرى.',
  'The one-time Premium purchase is not set up for this build yet.': 'لم يتم إعداد شراء بريميوم لمرة واحدة في هذا الإصدار بعد.',
  'The purchase price could not be loaded. Check your connection and try again.': 'تعذّر تحميل سعر الشراء. تحقّق من اتصالك وحاول مرة أخرى.',
  'You earned a star. Come back tomorrow for another little adventure.': 'حصلت على نجمة. عُد غدًا لخوض مغامرة صغيرة أخرى.',
  'Your free 3-day Premium preview is active ⭐': 'الفترة التجريبية المجانية لبريميوم لمدة 3 أيام مفعّلة ⭐',
  'hours left. No payment is taken and it will not renew automatically. After the preview, choose whether to buy Lifetime Premium.': 'ساعات متبقية. لن يتم تحصيل أي مبلغ ولن يتجدد العرض تلقائيًا. بعد انتهاء الفترة التجريبية، اختر ما إذا كنت تريد شراء بريميوم مدى الحياة.',
  '© 2026 ABC Friends': '© 2026 أصدقاء الأبجدية', 'A friendly lion mascot': 'تميمة أسد ودود', 'ABC Friends Premium': 'بريميوم أصدقاء الأبجدية',
  'Listen to the letter and word, then say them together.': 'استمع إلى الحرف والكلمة، ثم قلْهما معًا.',
  'One payment through Google Play unlocks Premium for this account. No renewal or recurring charge. The store shows the final price before you confirm.': 'دفعة واحدة عبر Google Play تفتح بريميوم لهذا الحساب. لا تجديد ولا رسوم متكررة. يعرض المتجر السعر النهائي قبل التأكيد.',
  'Reviewer access is verified for this device.': 'تم التحقق من صلاحية دخول المراجع على هذا الجهاز.',
  'The one-time purchase is not available in this build yet.': 'الشراء لمرة واحدة غير متاح في هذا الإصدار بعد.',
  'Purchases are not available in this build yet.': 'عمليات الشراء غير متاحة في هذا الإصدار بعد.',
  'Take turns with a grown-up: “What do you think is under this card?”': 'تبادلوا الأدوار مع أحد الكبار: «ما الذي تظن أنه مخفي تحت هذه البطاقة؟»',
  'You have tried every available letter. Revisit a favorite together!': 'لقد جرّبت كل الحروف المتاحة. عُد إلى حرفك المفضّل مع أحد الكبار!',
  'Google Play reviewer access': 'صلاحية المراجع على Google Play', 'Google Play reviewer access code': 'رمز صلاحية المراجع على Google Play',
  "Google Play securely processes your purchase. If Premium isn't showing, restore purchases for this account.": 'يتولى Google Play معالجة عملية الشراء بأمان. إذا لم يظهر بريميوم، فاستعد المشتريات لهذا الحساب.',
  'Enter the reviewer code supplied in the Play Console review instructions.': 'أدخل رمز المراجع الوارد في تعليمات المراجعة في Play Console.',
  'Opens the ABC Friends listing on Google Play': 'يفتح صفحة أصدقاء الأبجدية على Google Play', 'Open ABC Friends in your browser': 'افتح أصدقاء الأبجدية في المتصفح',
  'Play ABC Friends': 'العب أصدقاء الأبجدية', 'Play ABC Friends in your browser': 'العب أصدقاء الأبجدية في المتصفح', 'Play now': 'العب الآن',
  'Open ABC Friends and explore together.': 'افتح أصدقاء الأبجدية واستكشفوا معًا.', 'Get ABC Friends on Google Play': 'احصل على أصدقاء الأبجدية من Google Play',
  'Download ABC Friends from Google Play': 'نزّل أصدقاء الأبجدية من Google Play', 'Wallet and lock payment illustration': 'رسم توضيحي لمحفظة وقفل الدفع',
  '⭐ Well matched! ⭐': '⭐ تطابق رائع! ⭐', '👨‍👩‍👧 Parent': '👨‍👩‍👧 الوالد', '💡 Did you know?': '💡 هل تعلم؟', '🔊 Hear it': '🔊 استمع إليه', '🔊 Listen': '🔊 استمع',
  '🔊 Listen again': '🔊 استمع مرة أخرى', 'ABC': 'الأبجدية', 'abc': 'الأبجدية', 'Start at the little star ⭐': 'ابدأ من النجمة الصغيرة ⭐',
  'Trace anywhere on the big letter. Little lines are okay!': 'تتبّع أي جزء من الحرف الكبير. لا بأس إن لم تكن الخطوط مستقيمة تمامًا!',
  'Trace the whole letter to fill it in!': 'تتبّع الحرف كاملًا لملئه!', 'Tap a friend to hear their sound!': 'اضغط على صديق لسماع صوته!',
  'Tap each one and say it together!': 'اضغط على كل واحد وكرّروا اسمه معًا!', 'That’s': 'إنه اللون', 'Fox': 'ثعلب', 'Dolphin': 'دلفين',
  'Cow': 'بقرة', 'Sheep': 'خروف', 'Goat': 'ماعز', 'Butterfly': 'فراشة', 'Bird': 'طائر', 'Parrot': 'ببغاء', 'Fish': 'سمكة', 'Horse': 'حصان',
  'apples': 'تفاح', 'Add one piece of meat': 'أضف قطعة لحم واحدة', 'Add one banana': 'أضف موزة واحدة', 'Add bamboo': 'أضف الخيزران', 'Add one carrot': 'أضف جزرة واحدة',
  'Hear': 'استمع', ' of ': ' من ', 'Turn over animal card': 'اقلب بطاقة الحيوان', 'You found the': 'لقد وجدت', 'twins!': 'التوأمين!',
  'Two different friends. Try again!': 'الصديقان مختلفان. حاول مرة أخرى!', 'More animal names': 'المزيد من أسماء الحيوانات', 'stars': 'نجوم', 'sticker book': 'دفتر الملصقات',
  'Find the letter ': 'ابحث عن الحرف ', 'Hear the letter ': 'استمع إلى الحرف ', 'Hear the letter and word again': 'استمع إلى الحرف والكلمة مرة أخرى',
  'Pop the balloon with...': 'افرّقع البالون الذي يحمل…', 'Put the animal puzzle together!': 'ركّب أحجية الحيوان!', 'Tap the bubble with...': 'اضغط على الفقاعة التي تحمل…',
  'Balloon Pop': 'فرقعة البالونات', 'Color Pop': 'لعبة الألوان', 'Shape Hunt': 'البحث عن الأشكال', 'Count the Stars': 'عدّ النجوم', 'Animal Puzzle': 'أحجية الحيوانات', 'Letter Bubbles': 'فقاعات الحروف',
  '16 animal friends': '16 صديقًا من الحيوانات', 'A one-time purchase · local development mock': 'شراء لمرة واحدة · نسخة تجريبية محلية',
  'Premium is active on this device ⭐': 'بريميوم مفعّل على هذا الجهاز ⭐', 'Development preview: real store purchases need a verified Google Play Billing setup before release.': 'معاينة تطويرية: تتطلب مشتريات المتجر الفعلية إعدادًا موثوقًا لفوترة Google Play قبل الإصدار.',
  'Premium animal': 'حيوان بريميوم', 'More to explore, locked': 'المزيد للاستكشاف، مقفل', 'Animal puzzle piece': 'قطعة من أحجية الحيوان',
  'Your development purchase was restored.': 'تمت استعادة عملية الشراء التجريبية.', 'No verified purchase was found.': 'لم يتم العثور على عملية شراء مؤكدة.',
  'No child account is needed. Learning progress stays on the device, and parent settings sit behind a parent gate. Children can play learning activities without ads.': 'لا حاجة إلى حساب للطفل. يبقى تقدّم التعلّم على الجهاز، وتحمي بوابة الوالدين الإعدادات. ويمكن للأطفال استخدام الأنشطة التعليمية دون إعلانات.',
  'Music and sound effects generated with Stable Audio 3.0 · Powered by Stability AI': 'الموسيقى والمؤثرات الصوتية من إنتاج Stable Audio 3.0 · بدعم من Stability AI',
  'ABC Friends Privacy Policy': 'سياسة خصوصية أصدقاء الأبجدية', 'Last updated: October 13, 2026': 'آخر تحديث: 13 أكتوبر 2026',
  'ABC Friends is a learning app for children and families. Children can play without creating an account. A child’s optional nickname, avatar, settings, and learning progress stay on the device. ABC Friends does not show ads. An adult can make a one-time Premium purchase. Some eligible families in Pakistan may receive a three-day preview during a limited offer; it ends automatically and does not renew.': 'أصدقاء الأبجدية تطبيق تعليمي للأطفال والعائلات. يمكن للأطفال اللعب دون إنشاء حساب. يبقى على الجهاز الاسم المستعار والصورة الرمزية والإعدادات وتقدّم التعلّم الاختيارية للطفل. على Android، قد يظهر إعلان غير مخصّص في منطقة الوالدين فقط عندما لا تكون ميزة بريميوم مفعّلة. ويمكن لشخص بالغ شراء بريميوم مرة واحدة. وقد تحصل بعض العائلات المؤهلة في باكستان على فترة تجريبية لمدة ثلاثة أيام ضمن عرض محدود؛ وتنتهي تلقائيًا ولا تتجدد.',
  '1. About this policy': '1. نبذة عن هذه السياسة',
  'This policy explains what ABC Friends keeps on a device, what limited information may be handled by service providers, and how parents can manage or delete information.': 'توضّح هذه السياسة المعلومات التي يحتفظ بها تطبيق أصدقاء الأبجدية على الجهاز، والمعلومات المحدودة التي قد تعالجها الجهات المقدّمة للخدمات، وكيف يستطيع الوالدان إدارة المعلومات أو حذفها.',
  '2. Information kept on the device': '2. المعلومات المحفوظة على الجهاز',
  'A parent may choose a short nickname and an animal avatar for a child. The app also saves the selected language and sound settings, letters viewed or traced, activities played, stars, and stickers. This information stays on the device. ABC Friends does not receive the child’s nickname, avatar, or learning progress.': 'يمكن لأحد الوالدين اختيار اسم مستعار قصير وصورة حيوان للطفل. ويحفظ التطبيق أيضًا اللغة المحددة وإعدادات الصوت والحروف التي شاهدها الطفل أو تتبّعها والأنشطة التي لعبها والنجوم والملصقات. تبقى هذه المعلومات على الجهاز، ولا يتلقى تطبيق أصدقاء الأبجدية اسم الطفل المستعار أو صورته الرمزية أو تقدّمه التعليمي.',
  'Please avoid nicknames that include a child’s full name, school, address, phone number, or other private details. A device backup may keep a copy according to the family’s device settings; that backup is managed by the device provider.': 'يرجى تجنّب الأسماء المستعارة التي تتضمن الاسم الكامل للطفل أو مدرسته أو عنوانه أو رقم هاتفه أو أي تفاصيل خاصة أخرى. قد تحتفظ نسخة احتياطية من الجهاز بنسخة من المعلومات وفق إعدادات العائلة؛ ويتولى مزوّد الجهاز إدارة تلك النسخة الاحتياطية.',
  '3. Voice and sounds': '3. الصوت والمؤثرات',
  'When voice is on, the device can speak letters and words aloud. ABC Friends does not record a child’s voice or recognize spoken speech. The device’s voice feature may handle the text according to its own settings and privacy terms. Animal sounds included in the app play on the device and are not uploaded by ABC Friends.': 'عند تفعيل الصوت، يستطيع الجهاز نطق الحروف والكلمات. لا يسجّل تطبيق أصدقاء الأبجدية صوت الطفل ولا يتعرّف على الكلام المنطوق. وقد تعالج ميزة الصوت في الجهاز النص وفق إعداداتها وشروط الخصوصية الخاصة بها. تُشغّل أصوات الحيوانات المضمّنة في التطبيق على الجهاز، ولا يرفعها تطبيق أصدقاء الأبجدية إلى أي جهة.',
  '4. Service providers and sharing': '4. الجهات المقدّمة للخدمات ومشاركة المعلومات',
  'ABC Friends does not sell children’s information or share a child’s nickname, avatar, or learning progress. To provide app features, process adult purchases, and keep services safe and reliable, service providers may handle limited information about the app and device or errors. ABC Friends does not link this information to a child’s profile or progress.': 'لا يبيع تطبيق أصدقاء الأبجدية معلومات الأطفال ولا يشارك الاسم المستعار للطفل أو صورته الرمزية أو تقدّمه التعليمي. ولتوفير ميزات التطبيق ومعالجة مشتريات البالغين والحفاظ على أمان الخدمات وموثوقيتها، قد تعالج الجهات المقدّمة للخدمات معلومات محدودة عن التطبيق والجهاز أو الأخطاء. ولا يربط التطبيق هذه المعلومات بملف الطفل الشخصي أو تقدّمه.',
  'If a parent contacts us, we receive the email address and message so we can reply. We may share information when required by law or when necessary to protect someone’s safety, the app, or our legal rights. App stores and device providers may separately process information under their own privacy policies.': 'إذا تواصل معنا أحد الوالدين، نتلقى عنوان البريد الإلكتروني والرسالة لنتمكن من الرد. وقد نشارك المعلومات إذا ألزمنا القانون بذلك أو إذا كان الأمر ضروريًا لحماية سلامة شخص ما أو التطبيق أو حقوقنا القانونية. وقد تعالج متاجر التطبيقات ومزوّدو الأجهزة المعلومات بشكل منفصل وفق سياسات الخصوصية الخاصة بهم.',
  '5. Purchases': '5. المشتريات',
  'An adult may make a one-time Premium purchase through the app store. The store handles payment details and shares purchase status so Premium can be unlocked or restored. ABC Friends does not receive card or bank details. The purchase does not renew automatically. Existing subscribers may keep Premium through any period they have already paid for; the store manages any related renewal or cancellation. During a limited launch offer, eligible users in Pakistan may receive a three-day Premium preview. It ends automatically, takes no payment, and does not renew.': 'يمكن لشخص بالغ شراء بريميوم مرة واحدة عبر متجر التطبيقات. يتولى المتجر معالجة تفاصيل الدفع ومشاركة حالة الشراء حتى يمكن تفعيل بريميوم أو استعادته. لا يتلقى تطبيق أصدقاء الأبجدية تفاصيل البطاقة أو الحساب المصرفي. ولا يتجدد الشراء تلقائيًا. وقد يستمر المشتركون الحاليون في استخدام بريميوم طوال المدة التي دفعوا قيمتها؛ ويتولى المتجر أي تجديد أو إلغاء مرتبط بذلك. وخلال عرض إطلاق محدود، قد يحصل المستخدمون المؤهلون في باكستان على فترة تجريبية لبريميوم لمدة ثلاثة أيام. تنتهي الفترة تلقائيًا، ولا يُحصّل أي مبلغ، ولا تتجدد.',
  '6. Keeping and deleting information': '6. الاحتفاظ بالمعلومات وحذفها',
  'Information saved on the device remains there until a parent resets the relevant app data, clears ABC Friends from the device, or uninstalls the app. “Reset all progress” clears learning activity, stars, and stickers; the child’s nickname, avatar, and preferences remain. To remove all app data, use the device’s app-storage settings or uninstall ABC Friends. A device backup may keep a copy according to the device provider’s settings.': 'تبقى المعلومات المحفوظة على الجهاز إلى أن يعيد أحد الوالدين ضبط بيانات التطبيق المعنية أو يمسح بيانات أصدقاء الأبجدية من الجهاز أو يزيل التطبيق. يمسح خيار «إعادة ضبط كل التقدّم» الأنشطة التعليمية والنجوم والملصقات، بينما يبقي الاسم المستعار للطفل وصورته الرمزية وتفضيلاته. لحذف جميع بيانات التطبيق، استخدم إعدادات مساحة التطبيقات في الجهاز أو أزل تطبيق أصدقاء الأبجدية. وقد تحتفظ نسخة احتياطية من الجهاز بنسخة وفق إعدادات مزوّد الجهاز.',
  'You can ask us to delete a support email or other information we control by writing to info@021labs.online. We keep support emails only as long as needed to respond and follow up, or to meet legal and security obligations.': 'يمكنك طلب حذف رسالة بريد إلكتروني أُرسلت إلى الدعم أو أي معلومات أخرى نتحكم بها، عبر مراسلتنا على info@021labs.online. ونحتفظ برسائل الدعم للمدة اللازمة للرد والمتابعة فقط، أو للوفاء بالالتزامات القانونية والأمنية.',
  '7. Children and parents’ choices': '7. خيارات الأطفال والوالدين',
  'Children can use the learning activities without sharing personal information or creating an online account. Parents can turn off voice in the app settings and reset the child’s learning progress at any time. If you believe a child has sent us personal information, contact us and we will review the request and delete it where appropriate. Privacy rights may vary by location and may include access, correction, deletion, or a complaint to a privacy regulator.': 'يمكن للأطفال استخدام الأنشطة التعليمية دون مشاركة معلومات شخصية أو إنشاء حساب عبر الإنترنت. ويمكن للوالدين إيقاف الصوت من إعدادات التطبيق وإعادة ضبط تقدّم الطفل التعليمي في أي وقت. إذا اعتقدت أن طفلًا أرسل إلينا معلومات شخصية، فتواصل معنا وسنراجع الطلب ونحذف المعلومات عند الاقتضاء. قد تختلف حقوق الخصوصية حسب الموقع، وقد تشمل الوصول إلى المعلومات أو تصحيحها أو حذفها أو تقديم شكوى إلى جهة تنظيم الخصوصية.',
  '8. Security and changes': '8. الأمان والتغييرات',
  'We limit the information the app needs and use reasonable safeguards to protect it. A child’s profile and learning information stay on the device. Parents should keep the device up to date and use its screen lock. If a future feature needs to collect or share a child’s personal information, we will update this policy and seek parental permission where required before enabling it. We will update the date above when this policy changes and provide an in-app notice for important changes.': 'نحدّ من المعلومات التي يحتاج إليها التطبيق ونستخدم تدابير حماية معقولة لصونها. يبقى الملف الشخصي للطفل ومعلومات تعلّمه على الجهاز. ينبغي للوالدين تحديث الجهاز واستخدام قفل الشاشة. إذا احتاجت ميزة مستقبلية إلى جمع معلومات شخصية عن الطفل أو مشاركتها، فسنحدّث هذه السياسة ونطلب إذن الوالدين عند الحاجة قبل تفعيلها. وسنحدّث التاريخ أعلاه عند تغيير السياسة، ونقدّم إشعارًا داخل التطبيق بالتغييرات المهمة.',
  'Privacy questions or requests': 'استفسارات أو طلبات الخصوصية', 'A parent or guardian can contact ABC Friends at:': 'يمكن للوالد أو الوصي التواصل مع أصدقاء الأبجدية عبر:',
  'stars ·': 'نجوم ·', 'ABC Friends · Version 1.0.0': 'أصدقاء الأبجدية · الإصدار 1.0.0',
  'You have explored every letter. Revisit a favorite together!': 'لقد استكشفت جميع الحروف. عُد إلى حرفك المفضّل مع أحد الكبار!',
  'Resetting progress does not cancel a store subscription or purchase.': 'إعادة ضبط التقدّم لا تلغي اشتراكًا أو عملية شراء من المتجر.',
  'Child profile and activity stay on this device.': 'يبقى ملف الطفل الشخصي ونشاطه على هذا الجهاز.',
  'No child account, precise location, contacts, recordings, camera access, behavioral ads or chat. Learning and progress work offline. Purchases and family settings are behind the Parent Gate.': 'لا يوجد حساب للطفل أو تحديد دقيق للموقع أو وصول إلى جهات الاتصال أو تسجيلات أو كاميرا، ولا إعلانات سلوكية أو محادثات. تعمل الأنشطة التعليمية وحفظ التقدّم دون إنترنت. وتتطلب المشتريات وإعدادات العائلة اجتياز بوابة الوالدين.',
});

Object.assign(urdu, {
  "Optional usage analytics": "اختیاری استعمال کے اعداد و شمار",
  "Share usage analytics": "استعمال کے اعداد و شمار شیئر کریں",
  "Usage analytics is off": "استعمال کے اعداد و شمار بند ہیں",
  "Usage analytics is on": "استعمال کے اعداد و شمار فعال ہیں",
  "On Android, a parent can choose to share activity navigation, foreground time, interaction and retry counts, round completion and reward counts, language and sound settings, free/trial/Premium access status, parent-area and purchase-flow stages, and story-media loading outcomes with Google Firebase Analytics to help improve the app. This is off by default. Firebase processes an app installation identifier and basic device information. We do not send nicknames, avatars, answers or saved learning progress, and advertising features are disabled. Turning this off stops future collection and clears analytics data on this device; it does not delete data already received by Google. Learning works without analytics.": "اینڈرائیڈ پر والدین ایپ کو بہتر بنانے کے لیے سرگرمیوں کے درمیان آمدورفت، فعال استعمال کا وقت، استعمال اور دوبارہ کوششوں کی تعداد، مکمل راؤنڈز اور انعامات کی تعداد، زبان اور آواز کی ترتیبات، مفت، آزمائشی یا Premium رسائی کی حالت، والدین کے حصے اور خریداری کے مراحل اور کہانی کی میڈیا فائلیں لوڈ ہونے کے نتائج Google Firebase Analytics کے ساتھ شیئر کر سکتے ہیں۔ یہ پہلے سے بند ہے۔ Firebase ایپ کی انسٹالیشن کی شناخت اور ڈیوائس کی بنیادی معلومات استعمال کرتا ہے۔ ہم نام، اوتار، جوابات یا محفوظ تعلیمی پیش رفت نہیں بھیجتے اور اشتہاری سہولتیں بند ہیں۔ اسے بند کرنے سے آئندہ معلومات جمع ہونا رک جاتا ہے اور اس ڈیوائس کے اینالیٹکس مٹ جاتے ہیں؛ Google کو پہلے موصول معلومات حذف نہیں ہوتیں۔ سیکھنے کے لیے اینالیٹکس ضروری نہیں۔",
  "Last updated: December 10, 2026": "آخری بار اپ ڈیٹ: 10 دسمبر 2026"
});
Object.assign(korean, {
  "Optional usage analytics": "선택적 사용 분석",
  "Share usage analytics": "사용 분석 공유",
  "Usage analytics is off": "사용 분석이 꺼져 있어요",
  "Usage analytics is on": "사용 분석이 켜져 있어요",
  "On Android, a parent can choose to share activity navigation, foreground time, interaction and retry counts, round completion and reward counts, language and sound settings, free/trial/Premium access status, parent-area and purchase-flow stages, and story-media loading outcomes with Google Firebase Analytics to help improve the app. This is off by default. Firebase processes an app installation identifier and basic device information. We do not send nicknames, avatars, answers or saved learning progress, and advertising features are disabled. Turning this off stops future collection and clears analytics data on this device; it does not delete data already received by Google. Learning works without analytics.": "Android에서는 보호자가 앱 개선을 위해 활동 간 이동, 활성 사용 시간, 상호작용 및 재시도 횟수, 완료한 라운드 및 보상 횟수, 언어 및 소리 설정, 무료·체험·프리미엄 이용 상태, 보호자 영역 및 구매 진행 단계, 이야기 미디어 로딩 결과를 Google Firebase Analytics와 공유하도록 선택할 수 있습니다. 기본값은 꺼짐입니다. Firebase는 앱 설치 식별자와 기본 기기 정보를 처리합니다. 별명, 아바타, 답변 또는 저장된 학습 진행 상황은 전송하지 않으며 광고 기능은 비활성화되어 있습니다. 이 기능을 끄면 향후 수집이 중지되고 이 기기의 분석 데이터가 삭제되지만 Google이 이미 받은 데이터는 삭제되지 않습니다. 분석 없이도 학습할 수 있습니다.",
  "Last updated: December 10, 2026": "최종 업데이트: 2026년 12월 10일"
});
Object.assign(arabic, {
  "Optional usage analytics": "تحليلات الاستخدام الاختيارية",
  "Share usage analytics": "مشاركة تحليلات الاستخدام",
  "Usage analytics is off": "تحليلات الاستخدام متوقفة",
  "Usage analytics is on": "تحليلات الاستخدام مفعّلة",
  "On Android, a parent can choose to share activity navigation, foreground time, interaction and retry counts, round completion and reward counts, language and sound settings, free/trial/Premium access status, parent-area and purchase-flow stages, and story-media loading outcomes with Google Firebase Analytics to help improve the app. This is off by default. Firebase processes an app installation identifier and basic device information. We do not send nicknames, avatars, answers or saved learning progress, and advertising features are disabled. Turning this off stops future collection and clears analytics data on this device; it does not delete data already received by Google. Learning works without analytics.": "على Android، يمكن للوالد اختيار مشاركة التنقّل بين الأنشطة ووقت الاستخدام النشط وعدد التفاعلات والمحاولات المتكررة والجولات المكتملة والمكافآت وإعدادات اللغة والصوت وحالة الوصول المجاني أو التجريبي أو Premium ومراحل قسم الوالدين والشراء ونتائج تحميل وسائط القصص مع Google Firebase Analytics للمساعدة في تحسين التطبيق. تكون هذه الميزة متوقفة افتراضياً. يعالج Firebase معرّف تثبيت التطبيق ومعلومات الجهاز الأساسية. لا نرسل الأسماء المستعارة أو الصور الرمزية أو الإجابات أو تقدّم التعلّم المحفوظ، وميزات الإعلانات معطّلة. يؤدي إيقاف هذه الميزة إلى وقف الجمع مستقبلاً ومسح بيانات التحليلات على هذا الجهاز؛ ولا يحذف البيانات التي تلقّتها Google بالفعل. يعمل التعلّم دون تحليلات.",
  "Last updated: December 10, 2026": "آخر تحديث: 10 ديسمبر 2026"
});

/**
 * Dictionary inventory for coverage diagnostics. This cannot discover new UI
 * copy: source-copy.test.ts independently scans application source for that.
 * Locale maps can contain language-specific variants; new copy belongs in the
 * typed messages registry, with all supported translations together.
 */
export const translationCatalog: readonly string[] = Array.from(new Set([
  ...Object.keys(messages),
  ...Object.keys(korean),
  ...Object.keys(koreanWords),
  ...Object.keys(koreanColorShapeNames),
  ...Object.keys(urdu),
  ...Object.keys(naturalUrduTranslations),
  ...Object.keys(wordTranslations),
  ...Object.keys(arabicWords),
  ...Object.keys(arabicColorShapeNames),
]));

const localeTranslations: Record<Exclude<AppLanguage, 'en'>, Record<string, string>> = {
  ar: { ...arabic, ...arabicWords, ...arabicColorShapeNames },
  ur: { ...urdu, ...naturalUrduTranslations, ...wordTranslations },
  ko: { ...korean, ...koreanWords, ...koreanColorShapeNames },
};

export function getMissingTranslationKeys(language: AppLanguage): string[] {
  if (language === 'en') return [];
  const translations = { ...localeTranslations[language], ...Object.fromEntries(Object.entries(messages).map(([key, translations]) => [key, translations[language]])) };
  return translationCatalog.filter(key => !translations[key]);
}

export function getTranslationCoverage(language: AppLanguage): { translated: number; total: number; percent: number; missing: string[] } {
  const missing = getMissingTranslationKeys(language);
  const total = translationCatalog.length;
  return { translated: total - missing.length, total, percent: total ? Math.round(((total - missing.length) / total) * 100) : 100, missing };
}

function translateTextValue(value: string, language: AppLanguage): string {
  if (language === 'en') return value;
  const additional = translateMessage(value, language, parameter => translateText(parameter, language));
  if (additional) return additional;
  if (language === 'ar') {
    const leading = value.match(/^\s*/)?.[0] ?? '';
    const trailing = value.match(/\s*$/)?.[0] ?? '';
    const key = value.trim();
    const arabicDigits = (number: string) => number.replace(/[0-9]/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
    const exact = arabic[key] ?? arabicWords[key] ?? arabicColorShapeNames[key];
    if (exact) return `${leading}${exact}${trailing}`;
    const watchLetterVideo = key.match(/^Watch the Letter ([A-Z]) video$/);
    if (watchLetterVideo) return `${leading}شاهد فيديو الحرف ${watchLetterVideo[1]}${trailing}`;
    const letterVideo = key.match(/^Letter ([A-Z]) video$/);
    if (letterVideo) return `${leading}فيديو الحرف ${letterVideo[1]}${trailing}`;
    const story = key.match(/^One bright day, (.+) went to (.+)\. There, \1 found (.+)! They shared the surprise with their friends, and everyone danced all the way home\.$/);
    if (story) return `${leading}في يوم مشرق، ذهب ${arabicWords[story[1]] ?? story[1]} إلى ${arabic[story[2]] ?? story[2]}. وهناك وجد ${arabicWords[story[1]] ?? story[1]} ${arabic[story[3]] ?? story[3]}! شارك المفاجأة مع أصدقائه، ورقص الجميع في طريق عودتهم إلى المنزل.${trailing}`;
    const quietStory = key.match(/^One bright day, (.+) went to (.+)\. There, \1 found (.+)! They kept the surprise safe and told their friends a happy story on the way home\.$/);
    if (quietStory) return `${leading}في يوم مشرق، ذهب ${arabicWords[quietStory[1]] ?? quietStory[1]} إلى ${arabic[quietStory[2]] ?? quietStory[2]}. وهناك وجد ${arabicWords[quietStory[1]] ?? quietStory[1]} ${arabic[quietStory[3]] ?? quietStory[3]}! احتفظ بالمفاجأة بأمان وحكى لأصدقائه قصة سعيدة في طريق العودة.${trailing}`;
    const lockedChoice = key.match(/^(.+), Premium choice\. Ask a grown-up to unlock\.$/);
    if (lockedChoice) return `${leading}${arabicWords[lockedChoice[1]] ?? arabic[lockedChoice[1]] ?? lockedChoice[1]}، خيار بريميوم. اطلب مساعدة أحد الكبار لفتحه.${trailing}`;
    const chapter = key.match(/^CHAPTER (\d+)$/i);
    if (chapter) return `${leading}الفصل ${arabicDigits(chapter[1])}${trailing}`;
    const lionQuestion = key.match(/^([A-Z]) is for (.+)\?$/);
    if (lionQuestion) return `${leading}هل يبدأ ${arabicWords[lionQuestion[2]] ?? lionQuestion[2]} بالحرف ${lionQuestion[1]}؟${trailing}`;
    const lionPrompt = key.match(/^Lion made a silly mistake! Tap the friend whose name starts with ([A-Z])\.$/);
    if (lionPrompt) return `${leading}ارتكب الأسد خطأً طريفًا! اضغط على الصديق الذي يبدأ اسمه بالحرف ${lionPrompt[1]}.${trailing}`;
    const lionCorrect = key.match(/^That's right! ([A-Z]) is for (.+)! 🎉$/);
    if (lionCorrect) return `${leading}أحسنت! يبدأ ${arabicWords[lionCorrect[2]] ?? lionCorrect[2]} بالحرف ${lionCorrect[1]}! 🎉${trailing}`;
    const lionTry = key.match(/^Good try! (?:Look for the friend whose name starts with|Find the animal whose name starts with) ([A-Z])\.$/);
    if (lionTry) return `${leading}محاولة جيدة! ابحث عن الصديق الذي يبدأ اسمه بالحرف ${lionTry[1]}.${trailing}`;
    const lionTaught = key.match(/^You taught me! ([A-Z]) is for (.+)\.$/);
    if (lionTaught) return `${leading}لقد علّمتني! يبدأ ${arabicWords[lionTaught[2]] ?? lionTaught[2]} بالحرف ${lionTaught[1]}.${trailing}`;
    const factsTitle = key.match(/^(?:Fun|Interesting) facts about (.+)$/);
    if (factsTitle) return `${leading}حقائق ممتعة عن ${arabicWords[factsTitle[1]] ?? arabic[factsTitle[1]] ?? factsTitle[1]}${trailing}`;
    const letter = key.match(/^Letter ([A-Z])$/);
    if (letter) return `الحرف ${letter[1]}`;
    const hear = key.match(/^Hear (.+)$/);
    if (hear) return `استمع إلى ${arabic[hear[1]] ?? hear[1]}`;
    const find = key.match(/^Find the letter ([A-Z])$/);
    if (find) return `ابحث عن الحرف ${find[1]}`;
    const canFind = key.match(/^Can you find the letter ([A-Z])\?$/);
    if (canFind) return `هل يمكنك العثور على الحرف ${canFind[1]}؟`;
    const balloon = key.match(/^Pop the balloon with the letter ([A-Z])$/);
    if (balloon) return `افقع البالون الذي يحمل الحرف ${balloon[1]}`;
    const namedAnimal = key.match(/^Tap the animal called (.+)$/);
    if (namedAnimal) return `اضغط على ${arabicWords[namedAnimal[1]] ?? namedAnimal[1]}`;
    const animalSound = key.match(/^Hear the sound of (.+)$/);
    if (animalSound) return `استمع إلى صوت ${arabicWords[animalSound[1]] ?? animalSound[1]}`;
    const feed = key.match(/^Can you feed (.+)\?$/);
    if (feed) return `هل تستطيع إطعام ${arabicWords[feed[1]] ?? feed[1]}؟`;
    const tapFeed = key.match(/^Tap (\d+) (.+)!$/);
    if (tapFeed) return `اضغط لإطعامه ${tapFeed[1]} من ${arabicWords[tapFeed[2]] ?? tapFeed[2]}!`;
    const homeQuestion = key.match(/^Where does (.+) live\?$/);
    if (homeQuestion) return `أين يعيش ${arabicWords[homeQuestion[1]] ?? homeQuestion[1]}؟`;
    const homeAnswer = key.match(/^Yes! The (.+) lives in the (.+)\.$/);
    if (homeAnswer) return `أحسنت! يعيش ${arabicWords[homeAnswer[1]] ?? homeAnswer[1]} في ${arabicWords[homeAnswer[2]] ?? homeAnswer[2]}.`;
    const fullAnimal = key.match(/^Hooray! (.+) is full!$/);
    if (fullAnimal) return `رائع! شبع ${arabicWords[fullAnimal[1]] ?? fullAnimal[1]}!`;
    const colorAnnouncement = key.match(/^That’s (.+)! (🌈|✨)$/);
    if (colorAnnouncement) return `هذا هو اللون ${arabicWords[colorAnnouncement[1]] ?? colorAnnouncement[1]}! ${colorAnnouncement[2]}`;
    const friendProgress = key.match(/^FRIEND (\d+) OF (\d+)$/);
    if (friendProgress) return `الصديق ${arabicDigits(friendProgress[1])} من ${arabicDigits(friendProgress[2])}`;
    const plate = key.match(/^Plate: (\d+) of (\d+)$/);
    if (plate) return `الطبق: ${arabicDigits(plate[1])} من ${arabicDigits(plate[2])}`;
    const count = key.match(/^(\d+) of (\d+)$/);
    if (count) return `${arabicDigits(count[1])} من ${arabicDigits(count[2])}`;
    const stars = key.match(/^(\d+) stars$/);
    if (stars) {
      const amount = Number(stars[1]);
      const remainder = amount % 100;
      const noun = amount === 0 ? 'نجوم' : remainder === 1 ? 'نجمة واحدة' : remainder === 2 ? 'نجمتان' : remainder >= 3 && remainder <= 10 ? 'نجوم' : 'نجمة';
      return `${arabicDigits(stars[1])} ${noun}`;
    }
    return value;
  }
  if (language === 'ko') {
    const leading = value.match(/^\s*/)?.[0] ?? '';
    const trailing = value.match(/\s*$/)?.[0] ?? '';
    const key = value.trim();
    const exact = korean[key] ?? koreanWords[key];
    if (exact) return `${leading}${exact}${trailing}`;
    const watchLetterVideo = key.match(/^Watch the Letter ([A-Z]) video$/);
    if (watchLetterVideo) return `${leading}${watchLetterVideo[1]} 글자 영상 보기${trailing}`;
    const letterVideo = key.match(/^Letter ([A-Z]) video$/);
    if (letterVideo) return `${leading}${letterVideo[1]} 글자 영상${trailing}`;
    const story = key.match(/^One bright day, (.+) went to (.+)\. There, \1 found (.+)! They shared the surprise with their friends, and everyone danced all the way home\.$/);
    if (story) return `${leading}화창한 어느 날, ${koreanWords[story[1]] ?? story[1]}이(가) ${korean[story[2]] ?? story[2]}에 갔어요. 그곳에서 ${koreanWords[story[1]] ?? story[1]}이(가) ${korean[story[3]] ?? story[3]}을(를) 찾았어요! 친구들과 깜짝 선물을 나누고 모두 함께 춤추며 집으로 돌아왔어요.${trailing}`;
    const quietStory = key.match(/^One bright day, (.+) went to (.+)\. There, \1 found (.+)! They kept the surprise safe and told their friends a happy story on the way home\.$/);
    if (quietStory) return `${leading}화창한 어느 날, ${koreanWords[quietStory[1]] ?? quietStory[1]}이(가) ${korean[quietStory[2]] ?? quietStory[2]}에 갔어요. 그곳에서 ${koreanWords[quietStory[1]] ?? quietStory[1]}이(가) ${korean[quietStory[3]] ?? quietStory[3]}을(를) 찾았어요! 깜짝 선물을 잘 간직하고 집에 가는 길에 친구들에게 즐거운 이야기를 들려줬어요.${trailing}`;
    const lockedChoice = key.match(/^(.+), Premium choice\. Ask a grown-up to unlock\.$/);
    if (lockedChoice) return `${leading}${koreanWords[lockedChoice[1]] ?? korean[lockedChoice[1]] ?? lockedChoice[1]}, 프리미엄 선택이에요. 보호자에게 잠금 해제를 부탁해요.${trailing}`;
    const chapter = key.match(/^CHAPTER (\d+)$/i);
    if (chapter) return `${leading}챕터 ${chapter[1]}${trailing}`;
    const lionQuestion = key.match(/^([A-Z]) is for (.+)\?$/);
    if (lionQuestion) return `${leading}${lionQuestion[1]}은(는) ${koreanWords[lionQuestion[2]] ?? lionQuestion[2]}의 첫 글자일까요?${trailing}`;
    const lionPrompt = key.match(/^Lion made a silly mistake! Tap the friend whose name starts with ([A-Z])\.$/);
    if (lionPrompt) return `${leading}사자가 엉뚱한 실수를 했어요! 이름이 ${lionPrompt[1]}로 시작하는 친구를 눌러요.${trailing}`;
    const lionCorrect = key.match(/^That's right! ([A-Z]) is for (.+)! 🎉$/);
    if (lionCorrect) return `${leading}맞아요! ${koreanWords[lionCorrect[2]] ?? lionCorrect[2]}은(는) ${lionCorrect[1]}로 시작해요! 🎉${trailing}`;
    const lionTry = key.match(/^Good try! (?:Look for the friend whose name starts with|Find the animal whose name starts with) ([A-Z])\.$/);
    if (lionTry) return `${leading}잘했어요! 이름이 ${lionTry[1]}로 시작하는 친구를 찾아봐요.${trailing}`;
    const lionTaught = key.match(/^You taught me! ([A-Z]) is for (.+)\.$/);
    if (lionTaught) return `${leading}저를 가르쳐 줬어요! ${koreanWords[lionTaught[2]] ?? lionTaught[2]}은(는) ${lionTaught[1]}로 시작해요.${trailing}`;
    const factsTitle = key.match(/^(?:Fun|Interesting) facts about (.+)$/);
    if (factsTitle) return `${koreanWords[factsTitle[1]] ?? factsTitle[1]}의 재미있는 이야기`;
    const unlockFacts = key.match(/^Collect the (.+) sticker to unlock facts$/);
    if (unlockFacts) return `${koreanWords[unlockFacts[1]] ?? unlockFacts[1]} 스티커를 모아 이야기를 열어요`;
    const confettiBurst = key.match(/^Make a confetti burst for (.+)$/);
    if (confettiBurst) return `${korean[confettiBurst[1]] ?? confettiBurst[1]} 색종이 폭죽 터뜨리기`;
    const lifetimePurchase = key.match(/^Unlock forever · (.+)$/);
    if (lifetimePurchase) return `평생 이용권 구매 · ${lifetimePurchase[1]}`;
    const trialHours = key.match(/^(\d+) hours left\. No payment is taken and it will not renew automatically\. After the preview, choose whether to buy Lifetime Premium\.$/);
    if (trialHours) return `${trialHours[1]}시간 남았어요. 결제되지 않으며 자동 갱신되지 않아요. 체험이 끝난 뒤 평생 프리미엄 구매 여부를 선택할 수 있어요.`;
    const balloon = key.match(/^Pop the balloon with the letter ([A-Z])$/);
    if (balloon) return `${balloon[1]} 글자 풍선을 터뜨려요`;
    const lower = key.match(/^Tap the lowercase letter for ([A-Z])$/);
    if (lower) return `${lower[1]}의 소문자를 눌러요`;
    const namedAnimal = key.match(/^Tap the animal called (.+)$/);
    if (namedAnimal) return `${koreanWords[namedAnimal[1]] ?? namedAnimal[1]}을(를) 눌러요`;
    const hear = key.match(/^Hear (.+)$/);
    if (hear) return `${koreanWords[hear[1]] ?? hear[1]} 듣기`;
    const letter = key.match(/^Hear the letter ([A-Z])$/);
    if (letter) return `${letter[1]} 글자 듣기`;
    const letterLabel = key.match(/^Letter ([A-Z])$/);
    if (letterLabel) return `${letterLabel[1]} 글자`;
    const find = key.match(/^Find the letter ([A-Z])$/);
    if (find) return `${find[1]} 글자 찾기`;
    const canFind = key.match(/^Can you find the letter ([A-Z])\?$/);
    if (canFind) return `${canFind[1]} 글자를 찾을 수 있을까요?`;
    const hearLetter = key.match(/^Hear ([A-Z])$/);
    if (hearLetter) return `${hearLetter[1]} 글자 듣기`;
    const hearTheLetter = key.match(/^Hear the letter ([A-Z])$/);
    if (hearTheLetter) return `${hearTheLetter[1]} 글자 듣기`;
    const traceIntro = key.match(/^Let's trace the (small|big) letter ([A-Z]) with your finger\.$/);
    if (traceIntro) return `손가락으로 ${traceIntro[1] === 'small' ? '작은' : '큰'} ${traceIntro[2]} 글자를 따라 써요.`;
    const tracePrompt = key.match(/^Trace the (small|big) letter with your finger to earn a star!$/);
    if (tracePrompt) return `손가락으로 ${tracePrompt[1] === 'small' ? '작은' : '큰'} 글자를 따라 쓰고 별을 받아요!`;
    const joinName = key.match(/^([A-Z]) is for (.+)$/);
    if (joinName) return `${joinName[1]}는 ${koreanWords[joinName[2]] ?? joinName[2]}의 첫 글자예요`;
    const feedPrompt = key.match(/^Can you feed (.+)\?$/);
    if (feedPrompt) return `${koreanWords[feedPrompt[1]] ?? feedPrompt[1]}에게 먹이를 줄 수 있을까요?`;
    const tapToFeed = key.match(/^Tap (\d+) (.+)!$/);
    if (tapToFeed) return `${koreanWords[tapToFeed[2]] ?? tapToFeed[2]} ${tapToFeed[1]}개를 눌러 먹이를 줘요!`;
    const animalHomeQuestion = key.match(/^Where does (.+) live\?$/);
    if (animalHomeQuestion) return `${koreanWords[animalHomeQuestion[1]] ?? animalHomeQuestion[1]}은(는) 어디에 살까요?`;
    const animalHomeAnswer = key.match(/^Yes! The (.+) lives in the (.+)\.$/);
    if (animalHomeAnswer) return `맞아요! ${koreanWords[animalHomeAnswer[1]] ?? animalHomeAnswer[1]}은(는) ${koreanWords[animalHomeAnswer[2]] ?? animalHomeAnswer[2]}에 살아요.`;
    const fullAnimal = key.match(/^Hooray! (.+) is full!$/);
    if (fullAnimal) return `야호! ${koreanWords[fullAnimal[1]] ?? fullAnimal[1]}의 배가 불러요!`;
    const homeQuestion = key.match(/^Where does this friend live\?$/);
    if (homeQuestion) return '이 친구는 어디에 살까요?';
    const friendProgress = key.match(/^FRIEND (\d+) OF (\d+)$/);
    if (friendProgress) return `친구 ${friendProgress[1]} / ${friendProgress[2]}`;
    const tryAnother = key.match(/^([A-Z])\. Try another letter!$/);
    if (tryAnother) return `${tryAnother[1]} 글자예요. 다른 글자를 찾아봐요!`;
    const foundLetter = key.match(/^([A-Z])! You found it! Great job!$/);
    if (foundLetter) return `${foundLetter[1]} 글자예요! 찾았어요! 정말 잘했어요!`;
    const foundLetterShort = key.match(/^([A-Z])! You found it!$/);
    if (foundLetterShort) return `${foundLetterShort[1]} 글자예요! 찾았어요!`;
    const letterCongrats = key.match(/^([A-Z])! (.+)$/);
    if (letterCongrats && korean[letterCongrats[2]]) return `${letterCongrats[1]} 글자예요! ${korean[letterCongrats[2]]}`;
    const firstAnimalIntro = key.match(/^Can you guess which animal starts with ([A-Z])\?$/);
    if (firstAnimalIntro) return `${firstAnimalIntro[1]} 글자로 시작하는 동물 이름을 골라 볼까요?`;
    const helloName = key.match(/^Hello (.+)! Let’s learn and play together\.$/);
    if (helloName) return `안녕, ${helloName[1]}! 함께 배우고 놀아요.`;
    const hiName = key.match(/^Hi, (.+)!$/);
    if (hiName) return `안녕, ${hiName[1]}!`;
    const didYouKnow = key.match(/^Did you know\? (.+)$/);
    if (didYouKnow) return `알고 있었나요? ${didYouKnow[1]}`;
    const feed = key.match(/^Feed (.+?) (.+)$/);
    if (feed) return `${koreanWords[feed[1]] ?? feed[1]}에게 ${koreanWords[feed[2]] ?? feed[2]} 주기`;
    const give = key.match(/^Give (.+) (\d+) (.+)$/);
    if (give) return `${koreanWords[give[1]] ?? give[1]}에게 ${give[3]} ${give[2]}개 주기`;
    const matchingAnimal = key.match(/^Tap the animal whose name starts with this letter$/);
    if (matchingAnimal) return '이 글자로 시작하는 동물을 눌러요';
    const twins = key.match(/^You found the (.+) twins!$/);
    if (twins) return `${koreanWords[twins[1]] ?? twins[1]} 짝을 찾았어요!`;
    const stars = key.match(/^(\d+) stars$/);
    if (stars) return `별 ${stars[1]}개`;
    const plate = key.match(/^Plate: (\d+) of (\d+)$/);
    if (plate) return `접시: ${plate[1]} / ${plate[2]}`;
    const count = key.match(/^(\d+) of (\d+)$/);
    if (count) return `${count[1]} / ${count[2]}`;
    const hungry = key.match(/^(.+) is hungry$/);
    if (hungry) return `${koreanWords[hungry[1]] ?? hungry[1]} 배고파요`;
    const home = key.match(/^(.+) home$/);
    if (home) return `${koreanWords[home[1]] ?? home[1]}의 집`;
    return value;
  }
  if (language !== 'ur') return value;
  const leading = value.match(/^\s*/)?.[0] ?? '';
  const trailing = value.match(/\s*$/)?.[0] ?? '';
  const key = value.trim();
  const natural = naturalUrduTranslations[key];
  if (natural) return `${leading}${natural}${trailing}`;
  const exact = urdu[key] ?? wordTranslations[key];
  if (exact) return `${leading}${exact}${trailing}`;
  const watchLetterVideo = key.match(/^Watch the Letter ([A-Z]) video$/);
  if (watchLetterVideo) return `${leading}حرف ${watchLetterVideo[1]} کی ویڈیو دیکھیں${trailing}`;
  const letterVideo = key.match(/^Letter ([A-Z]) video$/);
  if (letterVideo) return `${leading}حرف ${letterVideo[1]} کی ویڈیو${trailing}`;
  const story = key.match(/^One bright day, (.+) went to (.+)\. There, \1 found (.+)! They shared the surprise with their friends, and everyone danced all the way home\.$/);
  if (story) return `${leading}ایک روشن دن، ${wordTranslations[story[1]] ?? urdu[story[1]] ?? story[1]} ${urdu[story[2]] ?? story[2]} گیا۔ وہاں اسے ${urdu[story[3]] ?? story[3]} ملا! اس نے یہ خوشی اپنے دوستوں کے ساتھ بانٹی اور سب ناچتے ہوئے گھر واپس آئے۔${trailing}`;
  const quietStory = key.match(/^One bright day, (.+) went to (.+)\. There, \1 found (.+)! They kept the surprise safe and told their friends a happy story on the way home\.$/);
  if (quietStory) return `${leading}ایک روشن دن، ${wordTranslations[quietStory[1]] ?? urdu[quietStory[1]] ?? quietStory[1]} ${urdu[quietStory[2]] ?? quietStory[2]} گیا۔ وہاں اسے ${urdu[quietStory[3]] ?? quietStory[3]} ملا! اس نے سرپرائز سنبھال کر رکھا اور گھر جاتے ہوئے دوستوں کو ایک خوش گوار کہانی سنائی۔${trailing}`;
  const lockedChoice = key.match(/^(.+), Premium choice\. Ask a grown-up to unlock\.$/);
  if (lockedChoice) return `${leading}${wordTranslations[lockedChoice[1]] ?? urdu[lockedChoice[1]] ?? lockedChoice[1]}، پریمیم انتخاب۔ اسے کھولنے کے لیے کسی بڑے سے کہیں۔${trailing}`;
  const chapter = key.match(/^CHAPTER (\d+)$/i);
  if (chapter) return `${leading}باب ${chapter[1]}${trailing}`;
  const lionQuestion = key.match(/^([A-Z]) is for (.+)\?$/);
  if (lionQuestion) return `${leading}کیا ${lionQuestion[2]} حرف ${lionQuestion[1]} سے شروع ہوتا ہے؟${trailing}`;
  const lionPrompt = key.match(/^Lion made a silly mistake! Tap the friend whose name starts with ([A-Z])\.$/);
  if (lionPrompt) return `${leading}شیر سے مزاحیہ غلطی ہوئی! اس دوست کو چنیں جس کا نام حرف ${lionPrompt[1]} سے شروع ہوتا ہے۔${trailing}`;
  const lionCorrect = key.match(/^That's right! ([A-Z]) is for (.+)! 🎉$/);
  if (lionCorrect) return `${leading}بالکل درست! ${lionCorrect[2]} حرف ${lionCorrect[1]} سے شروع ہوتا ہے! 🎉${trailing}`;
  const lionTry = key.match(/^Good try! (?:Look for the friend whose name starts with|Find the animal whose name starts with) ([A-Z])\.$/);
  if (lionTry) return `${leading}اچھی کوشش! اس دوست کو تلاش کریں جس کا نام حرف ${lionTry[1]} سے شروع ہوتا ہے۔${trailing}`;
  const lionTaught = key.match(/^You taught me! ([A-Z]) is for (.+)\.$/);
  if (lionTaught) return `${leading}آپ نے مجھے سکھایا! ${lionTaught[2]} حرف ${lionTaught[1]} سے شروع ہوتا ہے۔${trailing}`;
  const decorated = key.match(/^([^A-Za-z0-9]+)([A-Za-z0-9].*)$/);
  if (decorated) {
    const translatedContent = translateText(decorated[2], language);
    if (translatedContent !== decorated[2]) return `${leading}${decorated[1]}${translatedContent}${trailing}`;
  }
  const balloonLetter = key.match(/^Pop the balloon with the letter ([A-Z])$/);
  if (balloonLetter) return `حرف ${balloonLetter[1]} والا غبارہ پھوڑیں`;
  const lowercaseLetter = key.match(/^Tap the lowercase letter for ([A-Z])$/);
  if (lowercaseLetter) return `حرف ${lowercaseLetter[1]} کا چھوٹا حرف چنیں`;
  const namedAnimal = key.match(/^Tap the animal called (.+)$/);
  if (namedAnimal) return `${urdu[namedAnimal[1]] ?? namedAnimal[1]} والے جانور پر دبائیں`;
  const animalSound = key.match(/^Hear the sound of (.+)$/);
  if (animalSound) return `${urdu[animalSound[1]] ?? animalSound[1]} کی آواز سنیں`;
  const feedAction = key.match(/^Feed (.+?) (.+)$/);
  if (feedAction && urdu[feedAction[2]]) return `${urdu[feedAction[1]] ?? feedAction[1]} کو ${urdu[feedAction[2]]} کھلائیں`;
  const giveFeed = key.match(/^Give (.+?) (\d+) (.+)$/);
  if (giveFeed && urdu[giveFeed[3]]) return `${urdu[giveFeed[1]] ?? giveFeed[1]} کو ${giveFeed[2]} ${urdu[giveFeed[3]]} دیں`;
  const feedPrompt = key.match(/^Tap (\d+) (.+)!$/);
  if (feedPrompt && urdu[feedPrompt[2]]) return `${feedPrompt[1]} ${urdu[feedPrompt[2]]} کھلانے کے لیے یہاں دبائیں!`;
  const numbered = key.match(/^(\d+) of (\d+)$/);
  if (numbered) return `${numbered[1]} میں سے ${numbered[2]}`;
  const friendCount = key.match(/^FRIEND (\d+) OF (\d+)$/);
  if (friendCount) return `دوست ${friendCount[1]} میں سے ${friendCount[2]}`;
  const confettiBurst = key.match(/^Make a confetti burst for (.+)$/);
  if (confettiBurst) return `${urdu[confettiBurst[1]] ?? confettiBurst[1]} کے لیے یہاں دبائیں`;
  const factsTitle = key.match(/^(?:Fun|Interesting) facts about (.+)$/);
  if (factsTitle) return `${urdu[factsTitle[1]] ?? factsTitle[1]} کے بارے میں دلچسپ معلومات`;
  const unlockFacts = key.match(/^Collect the (.+) sticker to unlock facts$/);
  if (unlockFacts) return `${urdu[unlockFacts[1]] ?? unlockFacts[1]} کا اسٹیکر جمع کرکے معلومات کھولیں`;
  const stickerChallenge = key.match(/^Find ([A-Z]) in Find the Letter\. Tap it to earn the (.+) sticker\.$/);
  if (stickerChallenge) return `حرف ${stickerChallenge[1]} ڈھونڈیں اور اس پر دبائیں، تو ${urdu[stickerChallenge[2]] ?? stickerChallenge[2]} کا اسٹیکر ملے گا۔`;
  const stickerFeed = key.match(/^Play Count & Feed for a star and a surprise sticker\. Keep playing to collect (.+)\.$/);
  if (stickerFeed) return `گنتی اور کھلانے والا کھیل کھیلیں، ستارہ اور سرپرائز اسٹیکر جیتیں۔ ${urdu[stickerFeed[1]] ?? stickerFeed[1]} کا اسٹیکر پانے کے لیے کھیلتے رہیں۔`;
  const stickerButton = key.match(/^(Ask a grown-up|Play letter challenge|Play Count & Feed) to earn (.+) sticker$/);
  if (stickerButton) return `${urdu[stickerButton[1]] ?? stickerButton[1]}، ${urdu[stickerButton[2]] ?? stickerButton[2]} کا اسٹیکر پانے کے لیے`;
  const hearFindLetter = key.match(/^Hear find ([A-Z])$/);
  if (hearFindLetter) return `حرف ${hearFindLetter[1]} تلاش کرنے کی ہدایت سنیں`;
  const hearLetter = key.match(/^Hear ([A-Z])$/);
  if (hearLetter) return `حرف ${hearLetter[1]} سنیں`;
  const hearTheLetter = key.match(/^Hear the letter ([A-Z])$/);
  if (hearTheLetter) return `حرف ${hearTheLetter[1]} سنیں`;
  const hearAny = key.match(/^Hear (.+)$/);
  if (hearAny) return `${urdu[hearAny[1]] ?? wordTranslations[hearAny[1]] ?? hearAny[1]} سنیں`;
  const letterLabel = key.match(/^Letter ([A-Z])$/);
  if (letterLabel) return `حرف ${letterLabel[1]}`;
  const homeLabel = key.match(/^(.+) home$/);
  if (homeLabel) return `${urdu[homeLabel[1]] ?? homeLabel[1]} کا گھر`;
  const hungryLabel = key.match(/^(.+) is hungry$/);
  if (hungryLabel) return hungryLabel[1] === 'Whale'
    ? 'وہیل بھوکی ہے'
    : `${urdu[hungryLabel[1]] ?? hungryLabel[1]} بھوکا ہے`;
  const plateLabel = key.match(/^Plate: (\d+) of (\d+)$/);
  if (plateLabel) return `پلیٹ: ${plateLabel[1]} میں سے ${plateLabel[2]}`;
  const addFoodLabel = key.match(/^Add one (.+)$/);
  if (addFoodLabel) return `ایک ${urdu[addFoodLabel[1]] ?? addFoodLabel[1]} ڈالیں`;
  const starCount = key.match(/^(\d+) stars$/);
  if (starCount) return `${starCount[1]} ستارے`;
  const findLetter = key.match(/^Find the letter ([A-Z])$/);
  if (findLetter) return `حرف ${findLetter[1]} تلاش کریں`;
  const feedPromptSentence = key.match(/^Can you feed (.+)\?$/);
  if (feedPromptSentence) return `کیا آپ ${urdu[feedPromptSentence[1]] ?? feedPromptSentence[1]} کو کھانا کھلا سکتے ہیں؟`;
  const promptCount = key.match(/^Give (.+) (\d+) (.+)$/);
  if (promptCount) return `${urdu[promptCount[2]] ?? promptCount[2]} ${urdu[promptCount[3]] ?? promptCount[3]} ${urdu[promptCount[1]] ?? promptCount[1]} کو دیں`;
  const matchAnimals = key.match(/^You found the (.+) twins!$/);
  if (matchAnimals) return `آپ نے ${urdu[matchAnimals[1]] ?? matchAnimals[1]} کی جوڑی ڈھونڈ لی!`;
  const numberedStars = key.match(/^(\d+) stars · (\d+) activities$/);
  if (numberedStars) return `${numberedStars[1]} ستارے · ${numberedStars[2]} سرگرمیاں`;
  const joinName = key.match(/^([A-Z]) is for (.+)$/);
  if (joinName) return `${joinName[1]} سے ${urdu[joinName[2]] ?? wordTranslations[joinName[2]] ?? joinName[2]}`;
  const hello = key.match(/^Hello (.+)! Let’s learn and play together\.$/);
  if (hello) return `سلام ${hello[1]}! آئیں ساتھ سیکھیں اور کھیلیں۔`;
  const hi = key.match(/^Hi, (.+)!$/);
  if (hi) return `سلام، ${hi[1]}!`;
  const spokenLetter = key.match(/^([A-Z])\. (.+)\.$/);
  if (spokenLetter) return `${spokenLetter[1]}۔ ${wordTranslations[spokenLetter[2]] ?? urdu[spokenLetter[2]] ?? spokenLetter[2]}۔`;
  const meetAnimalCard = key.match(/^🐾 Meet (.+) 🐾\s+🔊$/);
  if (meetAnimalCard) return `🐾 ${urdu[meetAnimalCard[1]] ?? meetAnimalCard[1]} سے ملیں 🐾  🔊`;
  const homePrompt = key.match(/^Yes! The (.+) lives in the (.+)\.$/);
  if (homePrompt) return homePrompt[1] === 'Whale'
    ? `ہاں! وہیل ${urdu[homePrompt[2]] ?? homePrompt[2]} میں رہتی ہے۔`
    : `ہاں! ${urdu[homePrompt[1]] ?? homePrompt[1]} ${urdu[homePrompt[2]] ?? homePrompt[2]} میں رہتا ہے۔`;
  const feedThanks = key.match(/^Yummy! (.+) says thank you!$/);
  if (feedThanks) return feedThanks[1] === 'Whale'
    ? 'مزے دار! وہیل شکریہ کہتی ہے!'
    : `مزے دار! ${urdu[feedThanks[1]] ?? feedThanks[1]} شکریہ کہتا ہے!`;
  const feedCelebration = key.match(/^Hooray! (.+) is full!$/);
  if (feedCelebration) return `واہ! ${urdu[feedCelebration[1]] ?? feedCelebration[1]} کا پیٹ بھر گیا!`;
  const colorAnnouncement = key.match(/^That’s (.+)! (🌈|✨)$/);
  if (colorAnnouncement) return `یہ ہے ${urdu[colorAnnouncement[1]] ?? colorAnnouncement[1]}! ${colorAnnouncement[2]}`;
  const meetAnimalSpeech = key.match(/^Meet (.+)$/);
  if (meetAnimalSpeech) return `${urdu[meetAnimalSpeech[1]] ?? meetAnimalSpeech[1]} سے ملیں`;
  return value;
}

export function localizeDigits(value: string, language: AppLanguage): string {
  return language === 'ar' ? value.replace(/[0-9]/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]) : value;
}

export function translateText(value: string, language: AppLanguage): string {
  return localizeDigits(translateTextValue(value, language), language);
}

export function isRTL(language: AppLanguage): boolean {
  return language === 'ar' || languageMetadata[language].direction === 'rtl';
}

export function speechLocale(language: AppLanguage): string {
  return languageMetadata[language].speechLocale;
}

export function translateLearningWord(value: string, language: AppLanguage): string {
  if (language === 'ar') return arabicWords[value] ?? translateText(value, language);
  if (language === 'ko') return koreanWords[value] ?? translateText(value, language);
  return language === 'ur' ? wordTranslations[value] ?? urdu[value] ?? translateText(value, language) : value;
}

export function translateColorShapeName(value: string, language: AppLanguage): string {
  if (language === 'ar') return arabicColorShapeNames[value] ?? translateText(value, language);
  if (language === 'ko') return koreanColorShapeNames[value] ?? value;
  return translateText(value, language);
}
