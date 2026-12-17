import { Text } from './AppText';
import { ActivityIcon, hasActivityIcon } from './ActivityIcon';
import { AnimalIllustration } from './AnimalIllustration';
import { VisualAsset } from './visualAssets';
import React, { useEffect } from 'react';
import { Alert, Image, type ImageSourcePropType, Modal, Platform, Pressable, ScrollView, StyleSheet, type StyleProp, type ViewStyle, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Animated, { BounceIn, cancelAnimation, Easing, FadeInUp, FadeOut, LinearTransition, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { colors, radius, space } from '../theme/tokens';
import { useAppStore } from '../store/useAppStore';
import { speak, testSpeechVoice } from '../services/audio';
import { gridColumns } from '../domain/access';
import { getLanguageOptions, isRTL, translateText } from '../localization';
import { playUiSound } from '../services/uiSoundEvents';
import { useLanguageSelectorVisibility } from '../hooks/useLanguageSelectorVisibility';

export function Screen({children, scroll=true}:React.PropsWithChildren<{scroll?:boolean}>) {
  const language = useAppStore(state => state.language);
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const direction = isRTL(language) ? 'rtl' : 'ltr';
  return <SafeAreaView style={[s.screen,{direction}]}><View pointerEvents="none" style={s.sun}/><View pointerEvents="none" style={s.cloudA}/><View pointerEvents="none" style={s.cloudB}/>
    {scroll ? <ScrollView contentContainerStyle={[s.content,landscape&&s.landscapeContent]} showsVerticalScrollIndicator={false}>{children}</ScrollView> : <View style={[s.content,landscape&&s.landscapeContent,{flex:1}]}>{children}</View>}
  </SafeAreaView>;
}
export function Header({title, back=true, right, onHome}: {title:string;back?:boolean;right?:React.ReactNode;onHome?:()=>void}) {
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const language = useAppStore(state => state.language);
  const buttonLabel = translateText(back ? 'Back' : 'Home', language);
  const buttonHint = translateText(back ? 'Returns to the previous screen' : 'Returns to the home screen', language);
  return <View style={[s.header,landscape&&s.landscapeHeader]}><Pressable accessibilityRole="button" accessibilityLabel={buttonLabel} accessibilityHint={buttonHint} onPress={()=>back?router.back():onHome?onHome():router.replace(Platform.OS==='web'?'/play':'/')} style={({pressed})=>[s.back,landscape&&s.landscapeBack,{transform:[{scale:pressed?0.96:1}]}]}>{back
    ? <Svg width={24} height={24} viewBox="0 0 24 24"><Path d={isRTL(language)?'M9 5l7 7-7 7':'M15 5l-7 7 7 7'} fill="none" stroke={colors.navy} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" /></Svg>
    : <VisualAsset emoji="🏠" size={26} />}<Text style={s.backText}>{buttonLabel}</Text></Pressable><Text style={s.headerTitle}>{title}</Text><View style={s.headerRight}>{right}</View></View>;
}
export function BigButton({label,emoji,onPress,color=colors.yellow,small=false,attention=false,disabled=false,style}: {label:string;emoji?:string;onPress:()=>void;color?:string;small?:boolean;attention?:boolean;disabled?:boolean;style?:StyleProp<ViewStyle>}) {
  const language = useAppStore(state => state.language);
  const translatedLabel = translateText(label, language);
  const button = <Pressable disabled={disabled} accessibilityState={{disabled}} accessibilityRole="button" accessibilityLabel={translatedLabel} onPress={()=>{playUiSound('pop');onPress();}} style={({pressed})=>[s.button,{backgroundColor:color,minHeight:small?50:64,opacity:disabled?0.5:1,transform:[{scale:pressed?0.97:1}]},style]}>{emoji&&<VisualAsset emoji={emoji} size={small?24:28} />}<Text style={s.buttonText}>{translatedLabel}</Text></Pressable>;
  return attention ? <AttentionPulse>{button}</AttentionPulse> : button;
}
function AttentionPulse({children}:React.PropsWithChildren) {
  const scale = useSharedValue(1);
  useEffect(() => {
    const beat = withRepeat(withSequence(
      withTiming(1.07,{duration:550,easing:Easing.inOut(Easing.ease)}),
      withTiming(1,{duration:550,easing:Easing.inOut(Easing.ease)}),
    ),-1);
    scale.value = beat;
    return () => cancelAnimation(scale);
  },[scale]);
  const pulseStyle = useAnimatedStyle(() => ({transform:[{scale:scale.value}]}));
  return <Animated.View style={pulseStyle}>{children}</Animated.View>;
}
export function ActivityTile({title,subtitle,emoji,color,onPress,index=0,animalName,activityId,backdrop,locked=false,columnCount,lockedHint='Premium animal. Ask a grown-up to unlock.'}: {title:string;subtitle?:string;emoji:string;color:string;onPress:()=>void;index?:number;animalName?:string;activityId?:string;backdrop?:ImageSourcePropType;locked?:boolean;columnCount?:number;lockedHint?:string}) {
  const {width,height}=useWindowDimensions(); const columns=columnCount ?? gridColumns(width); const language=useAppStore(state=>state.language); const landscape=width>height;
  return <Animated.View entering={FadeInUp.delay(Math.min(index, 8)*35).duration(240)} exiting={FadeOut.duration(120)} layout={LinearTransition.duration(180)} style={{width:`${100/columns-2}%`,minHeight:landscape?145:width>600?182:148,margin:'1%'}}>
    <Pressable accessibilityRole="button" accessibilityLabel={translateText(title,language)} accessibilityHint={locked ? translateText(lockedHint,language) : undefined} onPress={()=>{playUiSound('pop');onPress();}} onLongPress={()=>speak(title,true,language)} style={({pressed})=>[s.tile,{backgroundColor:color,flex:1,transform:[{scale:pressed?0.97:1}]}]}>
      <View style={[s.tileArt,Boolean(backdrop) && s.habitatArt]}>{backdrop && <Image accessible={false} source={backdrop} resizeMode="cover" style={s.habitatBackdrop} />}{activityId && hasActivityIcon(activityId) ? <ActivityIcon id={activityId} size={width>600?68:60} /> : animalName ? <AnimalIllustration name={animalName} emoji={emoji} size={backdrop ? 84 : width>600?64:56} /> : <VisualAsset emoji={emoji} size={width>600?68:60} />}</View>{locked && <View pointerEvents="none" accessible={false} style={s.tileLock}><VisualAsset emoji="🔒" size={22} /></View>}<Text style={s.tileTitle}>{title}</Text>{subtitle&&<Text style={s.tileSubtitle}>{subtitle}</Text>}
    </Pressable>
  </Animated.View>;
}
export function SectionTitle({children}:React.PropsWithChildren) {return <Text style={s.section}>{children}</Text>}
export function WrongAnswerMessage({message}: {message:string}) {
  if (!message) return null;
  return <View style={{ width:'100%', padding:14, borderRadius:20, backgroundColor:'#FFE6E3', borderWidth:2, borderColor:'#F6B6AE', alignItems:'center' }}>
    <View style={{ flexDirection:'row', alignItems:'center', gap:8 }}><VisualAsset emoji="🔁" size={22} /><Text accessibilityRole="alert" accessibilityLiveRegion="assertive" style={{ fontSize:17, fontWeight:'900', color:'#8B3D36', textAlign:'center' }}>{message}</Text></View>
  </View>;
}
export function RewardBanner({onPress}: {onPress?:()=>void}) { const stars=useAppStore(state=>state.stars); const language=useAppStore(state=>state.language); return <Pressable accessibilityRole="button" accessibilityLabel={translateText('Sticker Book', language)} onPress={onPress} style={s.reward}><VisualAsset emoji="⭐" size={21} /><Animated.View key={stars} entering={BounceIn.duration(260)}><Text style={s.rewardText}>{stars} stars</Text></Animated.View></Pressable> }
export function Pill({label,active,onPress,locked=false,style,compact=false}: {label:string;active?:boolean;onPress?:()=>void;locked?:boolean;style?:StyleProp<ViewStyle>;compact?:boolean}) {
  const language = useAppStore(state => state.language);
  return <Pressable accessibilityRole="button" accessibilityLabel={translateText(label, language)}
    accessibilityHint={locked ? translateText('Premium activity. Ask a grown-up to unlock.', language) : undefined}
    accessibilityState={{ selected: active }} onPress={onPress?()=>{playUiSound('pop');onPress();}:undefined}
    style={[s.pill,compact&&s.pillCompact,active&&s.pillActive,locked&&s.pillLocked,style]}><Text style={[s.pillText,compact&&s.pillCompactText,active&&s.pillActiveText]}>{label}</Text>{locked && <VisualAsset emoji="🔒" size={16} />}</Pressable>;
}
export function BottomSheet({visible,onClose,title,children}:React.PropsWithChildren<{visible:boolean;onClose:()=>void;title:string}>) {
  const language = useAppStore(state=>state.language);
  const insets = useSafeAreaInsets();
  return <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
    <View style={s.sheetRoot} accessibilityViewIsModal>
      <Pressable accessibilityRole="button" accessibilityLabel={translateText('Close',language)} onPress={onClose} style={s.sheetBackdrop}/>
      <View style={[s.sheetPanel,{direction:isRTL(language)?'rtl':'ltr',paddingBottom:24+insets.bottom}]}>
        <View style={s.sheetHandle}/>
        <View style={s.sheetHeader}><Text style={s.sheetTitle}>{title}</Text><Pressable accessibilityRole="button" accessibilityLabel={translateText('Close',language)} onPress={onClose} style={s.sheetClose}><VisualAsset emoji="✕" size={18} /></Pressable></View>
        {children}
      </View>
    </View>
  </Modal>;
}
export function LanguageSwitcher({ inline=false }: { inline?:boolean }) {
  const { language, patch } = useAppStore();
  const [open,setOpen] = React.useState(false);
  const visible = useLanguageSelectorVisibility();
  const languageOptions = getLanguageOptions();
  const currentLanguage = languageOptions.find(option => option.code === language) ?? languageOptions[0];
  if (!visible) return null;
  return <>
    {languageOptions.length > 1 && <>
      <View style={{ width:'100%', alignItems:inline?'flex-start':'flex-end' }}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${translateText('Language',language)}: ${currentLanguage.nativeLabel}`} accessibilityHint={translateText('Opens language choices',language)} accessibilityState={{ expanded:open }} onPress={()=>setOpen(true)} style={[s.languageButton,inline&&s.inlineLanguageButton]}>
          <VisualAsset emoji="🌐" size={22} /><Text numberOfLines={1} style={[s.languageButtonLabel,inline&&{flexShrink:1}]}>{translateText('Language',language)}</Text><Text numberOfLines={1} translate={false} style={[s.languageCurrent,inline&&{flexShrink:1}]}>{currentLanguage.nativeLabel}</Text>
          <Svg width={16} height={16} viewBox="0 0 16 16" style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
            <Path d="m4 6 4 4 4-4" fill="none" stroke={colors.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </Pressable>
      </View>
      <BottomSheet visible={open} onClose={()=>setOpen(false)} title={translateText('Choose app language',language)}>
        <ScrollView showsVerticalScrollIndicator={false} style={{flexShrink:1}} contentContainerStyle={{ gap:10, paddingBottom:8 }}>
          {languageOptions.map(option => {
            const active = language === option.code;
            return <Pressable key={option.code} accessibilityRole="button" accessibilityState={{ selected:active }} onPress={()=>{
              patch({ language:option.code });
              setOpen(false);
              if (option.code !== language && useAppStore.getState().voice) {
                void testSpeechVoice(option.code).then(result => {
                  if (result !== 'unavailable') return;
                  Alert.alert(
                    translateText('Voice needs a grown-up', option.code),
                    translateText('This device could not start speech in this language. Your app language is saved. Ask a grown-up to install its voice in Android text-to-speech settings.', option.code),
                    [
                      { text:translateText('Later', option.code), style:'cancel' },
                      { text:translateText('Ask a grown-up', option.code), onPress:()=>router.push('/parent-gate?next=voice-settings') },
                    ],
                  );
                });
              }
            }} style={[s.languageOption,active&&s.languageOptionActive]}>
              <View style={{flex:1,gap:3}}><Text translate={false} style={s.languageOptionNative}>{option.nativeLabel}</Text><Text style={s.languageOptionEnglish}>{option.label}</Text></View>
              <Text style={s.languageOptionCheck}>{active?'✓':''}</Text>
            </Pressable>;
          })}
        </ScrollView>
      </BottomSheet>
    </>}
  </>;
}
const s=StyleSheet.create({
  screen:{flex:1,backgroundColor:colors.paper},content:{paddingHorizontal:space.md,paddingTop:12,paddingBottom:38,alignItems:'center',width:'100%',alignSelf:'center',maxWidth:1320,gap:14},landscapeContent:{paddingHorizontal:22,paddingTop:5,paddingBottom:12,gap:8},
  sun:{position:'absolute',top:-65,right:-55,width:170,height:170,borderRadius:100,backgroundColor:'#FFF0B4',opacity:.75},cloudA:{position:'absolute',top:100,left:-32,width:110,height:36,borderRadius:30,backgroundColor:'#fff',opacity:.62},cloudB:{position:'absolute',top:250,right:-40,width:125,height:42,borderRadius:30,backgroundColor:'#fff',opacity:.48},
  header:{flexDirection:'row',alignItems:'center',width:'100%',minHeight:64,marginBottom:5},landscapeHeader:{minHeight:48,marginBottom:0},back:{minWidth:88,height:58,paddingHorizontal:12,borderRadius:18,backgroundColor:'#FFF0C5',borderWidth:2,borderColor:'#F4D979',flexDirection:'row',gap:6,alignItems:'center',justifyContent:'center',shadowColor:'#7698A8',shadowOpacity:.12,shadowRadius:8,elevation:2},landscapeBack:{height:44,minWidth:80},backArrow:{width:28,height:30,fontSize:23,color:colors.navy,lineHeight:28,fontWeight:'900',textAlign:'center',textAlignVertical:'center',includeFontPadding:false},backText:{fontSize:15,color:colors.navy,lineHeight:20,fontWeight:'900',textAlignVertical:'center',includeFontPadding:false},headerTitle:{flex:1,fontSize:22,fontWeight:'900',color:colors.ink,marginLeft:8},headerRight:{minWidth:44,alignItems:'flex-end'},
  button:{paddingHorizontal:22,borderRadius:radius.lg,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:8,minWidth:144,shadowColor:'#5E7F8E',shadowOpacity:.16,shadowRadius:9,elevation:3},buttonText:{flexShrink:1,fontSize:18,fontWeight:'900',color:colors.ink,textAlign:'center'},
  languageButton:{minHeight:48,paddingHorizontal:14,borderRadius:18,backgroundColor:'#fff',borderWidth:1,borderColor:'#E5EDF0',flexDirection:'row',alignItems:'center',gap:8},inlineLanguageButton:{maxWidth:'100%',paddingHorizontal:10,gap:5},languageIcon:{fontSize:17},languageButtonLabel:{fontSize:13,fontWeight:'800',color:colors.muted},languageCurrent:{fontSize:14,fontWeight:'900',color:colors.ink},
  sheetRoot:{flex:1,justifyContent:'flex-end'},sheetBackdrop:{...StyleSheet.absoluteFill,backgroundColor:'rgba(20,40,55,0.42)'},sheetPanel:{width:'100%',maxHeight:'78%',paddingHorizontal:22,paddingTop:12,paddingBottom:24,backgroundColor:colors.paper,borderTopLeftRadius:28,borderTopRightRadius:28,gap:16},sheetHandle:{width:42,height:5,borderRadius:4,backgroundColor:'#C5D6DE',alignSelf:'center'},sheetHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},sheetTitle:{fontSize:21,fontWeight:'900',color:colors.ink},sheetClose:{width:42,height:42,borderRadius:15,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},languageOption:{minHeight:68,paddingHorizontal:16,borderRadius:18,backgroundColor:'#fff',borderWidth:1,borderColor:'#E5EDF0',flexDirection:'row',alignItems:'center'},languageOptionActive:{backgroundColor:'#DDF4FF',borderWidth:2,borderColor:'#5AA6C1'},languageOptionNative:{fontSize:18,fontWeight:'900',color:colors.ink},languageOptionEnglish:{fontSize:12,fontWeight:'700',color:colors.muted},languageOptionCheck:{fontSize:22,fontWeight:'900',color:'#23708D',minWidth:24,textAlign:'center'},
  tileLock:{position:'absolute',top:space.xs,end:space.xs,padding:space.xs,backgroundColor:colors.cream,borderColor:colors.yellow,borderWidth:2,borderRadius:radius.pill},
  tile:{borderRadius:radius.lg,padding:13,alignItems:'center',justifyContent:'center',margin:'1%',shadowColor:'#6B8D9C',shadowOpacity:.15,shadowRadius:10,elevation:3},habitatArt:{width:'100%',borderRadius:radius.md,overflow:'hidden',marginBottom:space.xs,minHeight:96},habitatBackdrop:{...StyleSheet.absoluteFill,width:'100%',height:'100%'},tileArt:{flex:1,minHeight:65,alignItems:'center',justifyContent:'center'},tileTitle:{width:'100%',flexShrink:1,fontSize:14,lineHeight:19,fontWeight:'900',color:colors.ink,textAlign:'center'},tileSubtitle:{width:'100%',flexShrink:1,fontSize:10,lineHeight:14,fontWeight:'700',color:'#405E72',marginTop:3,textAlign:'center'},section:{fontSize:19,fontWeight:'900',color:colors.ink,alignSelf:'flex-start',marginTop:9},reward:{minHeight:44,flexDirection:'row',backgroundColor:'#fff',paddingHorizontal:14,paddingVertical:8,borderRadius:20,alignItems:'center',gap:6},rewardEmoji:{fontSize:18},rewardText:{fontSize:14,fontWeight:'900',color:colors.ink},pill:{paddingHorizontal:19,paddingVertical:11,borderRadius:20,backgroundColor:'#fff',borderWidth:2,borderColor:'#E6EFF3'},pillCompact:{minHeight:48,paddingHorizontal:space.sm,justifyContent:'center',alignItems:'center'},pillCompactText:{fontSize:14,flexShrink:1,textAlign:'center'},pillLocked:{flexDirection:'row',alignItems:'center',gap:space.xs},pillActive:{backgroundColor:colors.ink,borderColor:colors.ink},pillText:{fontSize:18,fontWeight:'900',color:colors.ink},pillActiveText:{color:'#fff'},
});
export const uiStyles=s;
