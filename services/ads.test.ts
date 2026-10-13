jest.mock('react-native-google-mobile-ads', () => ({
  AdsConsent: { gatherConsent: jest.fn(), getConsentInfo: jest.fn() },
  AgeRestrictedTreatment: { CHILD: 'child' },
  MaxAdContentRating: { G: 'G' },
  TestIds: { BANNER: 'test-banner' },
  default: jest.fn(() => ({ setRequestConfiguration: jest.fn(), initialize: jest.fn() })),
}));

import { showParentAreaTransitionAd } from './ads';

describe('ads service', () => {
  it('never shows an ad without a reviewed provider', async () => {
    await expect(showParentAreaTransitionAd()).resolves.toBe(false);
  });
});
