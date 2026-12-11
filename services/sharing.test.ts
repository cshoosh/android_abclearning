import { Share } from 'react-native';
import { googlePlayStoreUrl, shareCelebration, shareInvite } from './sharing';
import { getSupportedLanguages, translateText } from '../localization';

it('uses the selected language in the native share sheet and preserves the store link and star count', async () => {
  const share = jest
    .spyOn(Share, 'share')
    .mockResolvedValue({ action: Share.sharedAction });
  try {
    for (const language of getSupportedLanguages()) {
      await shareInvite(language);
      const [invite, inviteOptions] = share.mock.calls.at(-1)!;
      expect(invite.message).toContain(googlePlayStoreUrl);
      expect(inviteOptions?.dialogTitle).toBe(
        translateText('Invite a friend to ABC Friends', language),
      );
      await shareCelebration(12, language);
      const [celebration] = share.mock.calls.at(-1)!;
      expect(celebration.message).toContain(googlePlayStoreUrl);
      expect(celebration.message).toContain(language === 'ar' ? '١٢' : '12');
      if (language !== 'en') {
        expect(invite.message).not.toMatch(/^Try ABC Friends/);
        expect(celebration.message).not.toMatch(/^We earned/);
      }
    }
  } finally {
    share.mockRestore();
  }
});
