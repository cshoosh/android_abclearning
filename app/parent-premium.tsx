import { Text } from '../components/AppText';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ParentPage } from '../components/ParentPage';
import { BigButton, Header } from '../components/ui';
import { VisualAsset } from '../components/visualAssets';
import { useAppStore } from '../store/useAppStore';
import { translateText } from '../localization';
import {
  getLifetimePurchase,
  isPurchaseConfigured,
  purchasePremium,
  restorePremium,
  type LifetimePurchase,
} from '../services/purchases';
import { redeemReviewerPremiumCode } from '../services/firebase/reviewerPremiumAccess';

export default function Premium() {
  const state = useAppStore();
  const [lifetimePurchase, setLifetimePurchase] = useState<LifetimePurchase | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reviewerCode, setReviewerCode] = useState('');
  const [reviewerCodeError, setReviewerCodeError] = useState('');
  const [holdingPurchase, setHoldingPurchase] = useState(false);
  const purchaseHoldTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const configured = isPurchaseConfigured();
  const trialHoursLeft = state.premiumTrialEndsAt
    ? Math.max(1, Math.ceil((state.premiumTrialEndsAt - Date.now()) / (60 * 60 * 1000)))
    : 0;
  useEffect(() => {
    let active = true;
    void getLifetimePurchase().then(availablePurchase => {
      if (!active) return;
      setLifetimePurchase(availablePurchase);
      if (!availablePurchase) setLoadError('The one-time Premium purchase is not set up for this build yet.');
    }).catch(() => {
      if (active) setLoadError('The purchase price could not be loaded. Check your connection and try again.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);
  useEffect(() => () => {
    if (purchaseHoldTimer.current) clearTimeout(purchaseHoldTimer.current);
  }, []);

  async function buy() {
    if (!lifetimePurchase || busy) return;
    setBusy(true);
    try {
      const result = await purchasePremium(lifetimePurchase.product);
      if (result.cancelled) return;
      if (result.active) state.setVerifiedPremium(true);
      Alert.alert(translateText(result.active ? 'Premium unlocked' : 'Not completed', state.language), translateText(result.message, state.language));
    } catch {
      Alert.alert(translateText('Please try again', state.language), translateText('Google Play could not complete this purchase. Premium was not unlocked.', state.language));
    } finally {
      setBusy(false);
    }
  }

  async function restore() {
    if (busy) return;
    setBusy(true);
    try {
      const result = await restorePremium();
      state.setVerifiedPremium(result.active);
      Alert.alert(translateText(result.active ? 'Purchase restored' : 'No purchase found', state.language), translateText(result.message, state.language));
    } catch {
      Alert.alert(translateText('Please try again', state.language), translateText('Google Play could not check your purchases right now.', state.language));
    } finally {
      setBusy(false);
    }
  }

  async function unlockReviewerAccess() {
    if (busy || !reviewerCode.trim()) return;
    setBusy(true);
    setReviewerCodeError('');
    try {
      const valid = await redeemReviewerPremiumCode(reviewerCode);
      if (!valid) {
        setReviewerCodeError(translateText('That reviewer code could not be verified. Check the code and try again.', state.language));
        return;
      }
      state.setReviewerPremium(true);
      setReviewerCode('');
    } catch {
      setReviewerCodeError(translateText('Could not check the code. Connect to the internet and try again.', state.language));
    } finally {
      setBusy(false);
    }
  }

  function startPurchaseHold() {
    if (!lifetimePurchase || busy || purchaseHoldTimer.current) return;
    setHoldingPurchase(true);
    purchaseHoldTimer.current = setTimeout(() => {
      purchaseHoldTimer.current = null;
      setHoldingPurchase(false);
      void buy();
    }, 1800);
  }

  function cancelPurchaseHold() {
    if (purchaseHoldTimer.current) clearTimeout(purchaseHoldTimer.current);
    purchaseHoldTimer.current = null;
    setHoldingPurchase(false);
  }

  return (
    <ParentPage>
      <Header title="ABC Friends Premium" />
      <View style={{ width: '100%', borderRadius: 28, backgroundColor: '#FFF0C4', padding: 24, alignItems: 'center', gap: 11 }}>
        <VisualAsset emoji="🌟" size={76} />
        <Text style={{ fontSize: 26, fontWeight: '900', color: '#19334D', textAlign: 'center' }}>Open the whole jungle</Text>
        {['All 26 letters and tracing', '26 animal friends', 'All games, colors and shapes', 'Every sticker', 'Every Story Quest adventure', 'All Animal Band sounds', 'Bonus Teach the Lion lessons'].map(row => (
          <View key={row} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><VisualAsset emoji="✓" size={18} /><Text style={{ fontSize: 15, fontWeight: '700', color: '#4D687A' }}>{translateText(row, state.language)}</Text></View>
        ))}
      </View>

      <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 20, backgroundColor: '#E8F8FF' }}>
        <Image
          source={require('../assets/branding/payment-secure.png')}
          accessibilityLabel={translateText('Wallet and lock payment illustration', state.language)}
          style={{ width: 68, height: 68 }}
          resizeMode="contain"
        />
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ fontSize: 15, fontWeight: '900', color: '#19334D' }}>Google Play checkout</Text>
          <Text style={{ fontSize: 12, lineHeight: 17, color: '#4D687A' }}>One secure payment through Google Play. No subscription or renewal.</Text>
        </View>
      </View>

      {state.premium && !state.premiumTrialEndsAt ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Text style={{ fontSize: 18, fontWeight: '900', color: '#4D9865', textAlign: 'center' }}>Premium is unlocked</Text><VisualAsset emoji="⭐" size={23} /></View>
          <Text style={{ fontSize: 13, color: '#687B89', textAlign: 'center' }}>{state.reviewerPremium ? 'Reviewer access is verified for this device.' : 'This Google Play account has access to the full learning library.'}</Text>
        </>
      ) : (
        <>
          {state.premiumTrialEndsAt ? (
            <View style={{ width: '100%', padding: 16, borderRadius: 20, backgroundColor: '#E9F8E8', gap: 5 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }}><Text style={{ fontSize: 17, fontWeight: '900', color: '#356C48', textAlign: 'center' }}>Your free 3-day Premium preview is active</Text><VisualAsset emoji="⭐" size={22} /></View>
              <Text style={{ fontSize: 13, lineHeight: 19, color: '#4D687A', textAlign: 'center' }}>{trialHoursLeft} hours left. No payment is taken and it will not renew automatically. After the preview, choose whether to buy Lifetime Premium.</Text>
            </View>
          ) : null}
          <View style={{ width: '100%', padding: 17, borderRadius: 20, backgroundColor: '#E8F8FF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={{ fontSize: 17, fontWeight: '900', color: '#19334D' }}>Lifetime Premium</Text>
              <Text style={{ fontSize: 12, color: '#687B89', marginTop: 3 }}>Pay once · Keep it forever</Text>
            </View>
            {lifetimePurchase && (
              <View style={{ alignItems: 'flex-end', gap: 2 }}>
                {lifetimePurchase.promotional && lifetimePurchase.regularPrice ? (
                  <Text style={{ fontSize: 12, color: '#687B89', textDecorationLine: 'line-through' }}>{lifetimePurchase.regularPrice}</Text>
                ) : null}
                <Text style={{ fontSize: 18, fontWeight: '900', color: '#19334D' }}>{lifetimePurchase.price}</Text>
                {lifetimePurchase.promotional ? <Text style={{ fontSize: 11, fontWeight: '800', color: '#D17B00' }}>Launch offer</Text> : null}
              </View>
            )}
          </View>

          {loading ? <ActivityIndicator accessibilityLabel={translateText('Loading one-time purchase', state.language)} /> : null}
          {!!loadError && !loading ? <Text accessibilityLiveRegion="polite" style={{ fontSize: 13, color: '#8A4C3E', textAlign: 'center' }}>{loadError}</Text> : null}
          {lifetimePurchase && configured ? (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={translateText(busy ? 'Please wait…' : `Press and hold to continue to Google Play · ${lifetimePurchase.price}`, state.language)}
                accessibilityState={{ disabled: busy, busy: holdingPurchase || busy }}
                disabled={busy}
                onPressIn={startPurchaseHold}
                onPressOut={cancelPurchaseHold}
                style={{ minHeight: 66, width: '100%', paddingHorizontal: 18, borderRadius: 26, backgroundColor: holdingPurchase ? '#F5BF3E' : '#FFD34F', alignItems: 'center', justifyContent: 'center', opacity: busy ? 0.6 : 1, borderWidth: 2, borderColor: '#E4B52F' }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><VisualAsset emoji="💎" size={23} /><Text style={{ fontSize: 16, fontWeight: '900', color: '#19334D', textAlign: 'center' }}>{busy ? 'Please wait…' : holdingPurchase ? 'Keep holding…' : `Hold to continue · ${lifetimePurchase.price}`}</Text></View>
              </Pressable>
              <Text style={{ fontSize: 12, color: '#687B89', textAlign: 'center', lineHeight: 18 }}>A grown-up must hold to open Google Play checkout. Google Play asks you to confirm the purchase before charging.</Text>
              <Text style={{ fontSize: 12, color: '#687B89', textAlign: 'center', lineHeight: 18 }}>
                One payment through Google Play unlocks Premium for this account. No renewal or recurring charge. The store shows the final price before you confirm.
              </Text>
            </>
          ) : null}
        </>
      )}

      {!state.paidPremium && !state.reviewerPremium ? (
        <View style={{ width: '100%', padding: 16, borderRadius: 20, backgroundColor: '#F1F5F7', gap: 10 }}>
          <Text style={{ fontSize: 15, fontWeight: '900', color: '#19334D' }}>Google Play reviewer access</Text>
          <Text style={{ fontSize: 12, lineHeight: 17, color: '#687B89' }}>Enter the reviewer code supplied in the Play Console review instructions.</Text>
          <TextInput
            accessibilityLabel={translateText('Google Play reviewer access code', state.language)}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!busy}
            maxLength={64}
            onChangeText={setReviewerCode}
            placeholder={translateText('Reviewer access code', state.language)}
            placeholderTextColor="#748391"
            returnKeyType="done"
            secureTextEntry
            style={{ width: '100%', backgroundColor: '#fff', padding: 14, borderRadius: 15, fontSize: 15, letterSpacing: 1.2, color: '#19334D' }}
            value={reviewerCode}
          />
          {!!reviewerCodeError && <Text accessibilityRole="alert" accessibilityLiveRegion="assertive" style={{ fontSize: 12, color: '#8A4C3E' }}>{reviewerCodeError}</Text>}
          <BigButton label={busy ? 'Checking code…' : 'Verify reviewer code'} emoji="🔐" onPress={() => void unlockReviewerAccess()} color="#DFF3FC" small />
        </View>
      ) : null}

      <BigButton label={busy ? 'Please wait…' : 'Restore purchases'} emoji="↻" onPress={() => void restore()} color="#DFF3FC" />
      <Pressable accessibilityRole="link" onPress={() => router.push('/privacy-policy')}>
        <Text style={{ color: '#276E8B', fontSize: 13, textDecorationLine: 'underline' }}>Privacy policy</Text>
      </Pressable>
      <Text style={{ fontSize: 12, color: '#687B89', textAlign: 'center' }}>Google Play securely processes your purchase. If Premium isn't showing, restore purchases for this account.</Text>
      <BigButton label="Back to parent area" onPress={() => router.replace('/parent')} color="#EAF2F5" small />
    </ParentPage>
  );
}
