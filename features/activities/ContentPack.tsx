import { Fragment, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../components/AppText';
import { LaunchSplash } from '../../components/LaunchSplash';
import { VisualAsset } from '../../components/visualAssets';
import { contentPacks, type ContentPackFamily } from '../../domain/contentAccess';
import { useContentPack } from '../../hooks/useContentPack';
import { isRTL, translateText } from '../../localization';
import { colors, radius, space } from '../../theme/tokens';

export function ContentPack({ family, children }: { family: ContentPackFamily; children(fullContent: boolean, openMore: () => void): ReactNode }) {
  const pack = useContentPack();
  if (!pack.hydrated) return <LaunchSplash />;
  const config = contentPacks[family];
  return <>
    <View style={styles.panel}>
      <View style={[styles.options, { direction: isRTL(pack.language) ? 'rtl' : 'ltr' }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={translateText(config.freeTitle, pack.language)} accessibilityState={{ selected: !pack.fullContent }} onPress={pack.selectStarter} style={[styles.option, !pack.fullContent && styles.active]}>
          <Text style={[styles.label, !pack.fullContent && styles.activeLabel]}>{config.freeTitle}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={translateText(config.title, pack.language)} accessibilityHint={!pack.premium ? translateText('Ask a grown-up to open more.', pack.language) : undefined} accessibilityState={{ selected: pack.fullContent, disabled: pack.restoring, busy: pack.restoring }} disabled={pack.restoring} onPress={pack.selectFull} style={[styles.option, pack.fullContent && styles.active, pack.restoring && styles.disabled]}>
          <Text style={[styles.label, pack.fullContent && styles.activeLabel]}>{config.title}</Text>
          {!pack.premium && <View accessible={false}><VisualAsset emoji="🔒" size={16} /></View>}
        </Pressable>
      </View>
    </View>
    <Fragment key={`${family}-${pack.language}-${pack.fullContent}`}>{children(pack.fullContent, pack.selectFull)}</Fragment>
  </>;
}
const styles = StyleSheet.create({
  panel: { width: '100%', gap: space.xs },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  option: { flexGrow: 1, minHeight: 48, paddingHorizontal: space.sm, paddingVertical: space.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs, backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line },
  active: { backgroundColor: colors.ink, borderColor: colors.ink },
  label: { flexShrink: 1, fontSize: 14, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  activeLabel: { color: colors.white },
  disabled: { opacity: 0.5 },
});
