import { useActivityAnalytics } from '../hooks/useActivityAnalytics';
import { LocaleProvider, Stack } from 'expo-router';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { useAppStore } from '../store/useAppStore';
import { colors } from '../theme/tokens';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { isRTL } from '../localization';
import { BackgroundMusic } from '../components/BackgroundMusic';
import { UiSoundEffects } from '../components/UiSoundEffects';
import { StickerRewardToast } from '../components/StickerRewardToast';
import { addPurchaseStatusListener, getPremiumStatus, initializePurchases } from '../services/purchases';
import { prepareSpeechVoice } from '../services/audio';
import { AppState as NativeAppState } from 'react-native';
import { fetchPremiumTrialCampaignCutoff } from '../services/firebase/premiumTrialCampaignConfig';
import { restoreReviewerPremiumAccess } from '../services/firebase/reviewerPremiumAccess';

export default function RootLayout() {
  useActivityAnalytics();
  const hydrate=useAppStore(s=>s.hydrate);
  const language=useAppStore(s=>s.language);
  useEffect(()=>{
    prepareSpeechVoice(language);
  },[language]);
  useEffect(()=>{
    let active=true;
    let removeListener: () => void = () => {};
    void fetchPremiumTrialCampaignCutoff().catch(()=>0).then(async cutoffAt=>{
      await hydrate(cutoffAt);
      const reviewerPremium=await restoreReviewerPremiumAccess().catch(()=>null);
      if(reviewerPremium!==null)useAppStore.getState().setReviewerPremium(reviewerPremium);
      return initializePurchases();
    }).then(async ready=>{
      if(!active)return;
      if(!ready){useAppStore.getState().setPurchaseStatusChecked();return;}
      removeListener=addPurchaseStatusListener(isPremium=>useAppStore.getState().setVerifiedPremium(isPremium));
      const isPremium=await getPremiumStatus();
      if(active&&isPremium!==null)useAppStore.getState().setVerifiedPremium(isPremium);
    });
    return()=>{active=false;removeListener();};
  },[]);
  useEffect(()=>{
    const refreshTrial=()=>useAppStore.getState().refreshPremiumTrial();
    const appStateListener=NativeAppState.addEventListener('change',state=>{
      if(state==='active') refreshTrial();
      else useAppStore.getState().lockParent();
    });
    const timer=setInterval(refreshTrial,60_000);
    return()=>{appStateListener.remove();clearInterval(timer);};
  },[]);
  return <SafeAreaProvider><StatusBar style="dark"/><BackgroundMusic/><UiSoundEffects/><LocaleProvider direction={isRTL(language)?'rtl':'ltr'}><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:colors.paper},animation:'fade'}} /><StickerRewardToast /></LocaleProvider></SafeAreaProvider>;
}
