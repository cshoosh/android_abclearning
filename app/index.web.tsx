import Head from 'expo-router/head';
import { Link } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '../components/AppText';
import { googlePlayStoreUrl } from '../services/sharing';
import { colors, radius } from '../theme/tokens';
import { VisualAsset } from '../components/visualAssets';

const features = [
  { icon: '🔤', title: 'Meet the alphabet', copy: 'Explore letters, hear them aloud and discover a friendly word for each one.', color: '#FFF0C5' },
  { icon: '✍️', title: 'Trace with a finger', copy: 'Practice uppercase and lowercase letters with simple, child-friendly tracing.', color: '#E9E0FF' },
  { icon: '🦁', title: 'Make animal friends', copy: 'Meet an A–Z animal crew and listen to their playful sounds.', color: '#DDF5E5' },
  { icon: '🎨', title: 'Learn through play', copy: 'Match, find, count, remember and explore colors and shapes.', color: '#FFE1E7' },
];

function ActionLink({ href, label, primary = false }: { href: string; label: string; primary?: boolean }) {
  return (
    <Link href={href as never} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={label}
        style={({ pressed }) => [styles.action, primary ? styles.primaryAction : styles.secondaryAction, pressed && styles.pressed]}
      >
        <Text style={[styles.actionText, primary && styles.primaryActionText]}>{label}</Text>
        <Text aria-hidden style={[styles.actionArrow, primary && styles.primaryActionText]}>→</Text>
      </Pressable>
    </Link>
  );
}

export default function WelcomePage() {
  const { width } = useWindowDimensions();
  const compact = width < 760;

  return (
    <>
      <Head>
        <title>ABC Friends | ABC Learning Games for Kids</title>
        <meta name="description" content="Explore letters, trace the alphabet and play animal learning games with ABC Friends. A joyful, offline-first learning app for young children." />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <link rel="canonical" href="https://abcfriends.021labs.online/" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ABC Friends" />
        <meta property="og:title" content="ABC Friends | ABC Learning Games for Kids" />
        <meta property="og:description" content="Letters, tracing, animal sounds and happy little games for young learners." />
        <meta property="og:url" content="https://abcfriends.021labs.online/" />
        <meta property="og:image" content="https://abcfriends.021labs.online/abc-friends-share.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="ABC Friends | ABC Learning Games for Kids" />
        <meta name="twitter:description" content="Letters, tracing, animal sounds and happy little games for young learners." />
        <meta name="twitter:image" content="https://abcfriends.021labs.online/abc-friends-share.png" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'ABC Friends',
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Android',
          description: 'An offline-first alphabet and animal learning app for young children, with letter tracing and playful learning games.',
          url: 'https://abcfriends.021labs.online/',
          image: 'https://abcfriends.021labs.online/abc-friends-share.png',
          isAccessibleForFree: true,
        })}</script>
      </Head>
      <View style={styles.page}>
        <View style={styles.skyBlob} />
        <View style={styles.pinkBlob} />
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.shell}>
            <View style={styles.nav}>
              <View style={styles.brand}>
                <Image source={require('../assets/icon.png')} style={styles.brandIcon} accessibilityLabel="ABC Friends lion mascot" />
                <Text style={styles.brandName}>ABC Friends</Text>
              </View>
              {!compact && <View style={styles.navLinks}>
                <Link href="#activities" style={styles.navLink}>Activities</Link>
                <Link href="#parents" style={styles.navLink}>For parents</Link>
                <Link href="/privacy.html" style={styles.navLink}>Privacy</Link>
              </View>}
              <Link href="/play" asChild>
                <Pressable accessibilityRole="link" accessibilityLabel="Open ABC Friends in your browser" style={styles.navButton}>
                  <Text style={styles.navButtonText}>Play now</Text>
                </Pressable>
              </Link>
            </View>

            <View style={[styles.hero, compact && styles.heroCompact]}>
              <View style={[styles.heroCopy, compact && styles.heroCopyCompact]}>
                <View style={styles.eyebrow}><Text style={styles.eyebrowText}>A LITTLE LEARNING, A LOT OF JOY</Text></View>
                <Text accessibilityRole="header" style={[styles.headline, compact && styles.headlineCompact]}>Letters, animals & happy little games</Text>
                <Text style={styles.heroDescription}>A playful place for little learners to explore the alphabet, trace letters and meet animal friends—at their own pace.</Text>
                <View style={[styles.heroActions, compact && styles.heroActionsCompact]}>
                  <ActionLink href="/play" label="Play ABC Friends in your browser" primary />
                  <ActionLink href={googlePlayStoreUrl} label="Get ABC Friends on Google Play" />
                </View>
                <View style={styles.trustRow}>
                  <View style={styles.trustItem}><VisualAsset emoji="📶" size={23} /><Text style={styles.trustText}>Offline-friendly play</Text></View>
                  <View style={styles.trustItem}><VisualAsset emoji="👪" size={23} /><Text style={styles.trustText}>Made for little hands</Text></View>
                </View>
              </View>
              <View style={[styles.heroArt, compact && styles.heroArtCompact]}>
                <View style={styles.sun} />
                <View style={styles.sparkleOne}><Text style={styles.sparkleText}>✦</Text></View>
                <View style={styles.sparkleTwo}><Text style={styles.sparkleText}>✦</Text></View>
                <Image source={require('../assets/play-store/screenshots/02-learn-abc.png')} style={[styles.screenImage, compact && styles.screenImageCompact]} resizeMode="contain" accessibilityLabel="ABC Friends letter learning screen" />
                <View style={[styles.animalBadge, { flexDirection: 'row', alignItems: 'center', gap: 7 }]}><Text style={styles.animalBadgeText}>A–Z animal friends</Text><VisualAsset emoji="🐾" size={23} /></View>
              </View>
            </View>

            <View style={styles.sectionIntro} nativeID="activities">
              <Text style={styles.kicker}>EXPLORE & PLAY</Text>
              <Text accessibilityRole="header" style={styles.sectionHeading}>Little activities. Big discoveries.</Text>
              <Text style={styles.sectionDescription}>Short, joyful ways to build early letter and learning skills.</Text>
            </View>
            <View style={[styles.featureGrid, compact && styles.featureGridCompact]}>
              {features.map(feature => (
                <View key={feature.title} style={[styles.featureCard, { backgroundColor: feature.color }, compact && styles.featureCardCompact]}>
                  <View style={styles.featureIcon}><VisualAsset emoji={feature.icon} size={33} /></View>
                  <Text accessibilityRole="header" style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureCopy}>{feature.copy}</Text>
                </View>
              ))}
            </View>

            <View style={[styles.parentPanel, compact && styles.parentPanelCompact]} nativeID="parents">
              <View style={styles.parentText}>
                <Text style={styles.kicker}>A LITTLE PEACE OF MIND</Text>
                <Text accessibilityRole="header" style={styles.parentHeading}>Made for curious kids. Considered for parents.</Text>
                <Text style={styles.parentCopy}>No child account is needed. Learning progress stays on the device, and parent settings sit behind a parent gate. Children can play learning activities without ads.</Text>
                <ActionLink href="/play" label="Start exploring ABC Friends" primary />
              </View>
              <View style={styles.parentArt}><Text style={styles.parentStars}>✦ ✦ ✦</Text><Image source={require('../assets/animals/lion.png')} style={styles.lionImage} resizeMode="contain" accessibilityLabel="ABC Friends friendly lion mascot" /><Text style={styles.parentArtCaption}>Learn • Trace • Play</Text></View>
            </View>

            <View style={styles.bottomCta}>
              <Text accessibilityRole="header" style={[styles.bottomHeading, compact && styles.bottomHeadingCompact]}>Ready for a little learning adventure?</Text>
              <Text style={styles.bottomCopy}>Open ABC Friends and explore together.</Text>
              <ActionLink href="/play" label="Play ABC Friends in your browser" primary />
            </View>

            <View style={styles.footer}>
              <View style={styles.footerBrand}><Image source={require('../assets/icon.png')} style={styles.footerIcon} accessibilityLabel="" /><Text style={styles.footerName}>ABC Friends</Text></View>
              <Text style={styles.footerNote}>Little learners, happy discoveries.</Text>
              <View style={styles.footerLinks}>
                <Link href="/privacy.html" style={styles.footerLink}>Privacy policy</Link>
                <Link href="mailto:info@021labs.online" style={styles.footerLink}>Contact</Link>
                <Link href={googlePlayStoreUrl} style={styles.footerLink}>Google Play</Link>
              </View>
              <Text style={styles.copyright}>© 2026 ABC Friends</Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, minHeight: '100vh' as never, backgroundColor: colors.paper, overflow: 'hidden' },
  scroll: { flexGrow: 1, alignItems: 'center' },
  shell: { width: '100%', maxWidth: 1160, paddingHorizontal: 28, alignSelf: 'center' },
  skyBlob: { position: 'absolute', width: 560, height: 560, borderRadius: 280, backgroundColor: '#E3F6FF', top: 110, right: -240 },
  pinkBlob: { position: 'absolute', width: 340, height: 340, borderRadius: 170, backgroundColor: '#F5ECFF', bottom: 650, left: -210 },
  nav: { minHeight: 86, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, borderBottomWidth: 1, borderBottomColor: '#DFEBF1' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandIcon: { width: 46, height: 46, borderRadius: 15 },
  brandName: { color: colors.ink, fontSize: 21, fontWeight: '900' },
  navLinks: { flexDirection: 'row', alignItems: 'center', gap: 30 },
  navLink: { color: colors.navy, fontSize: 14, fontWeight: '800', textDecorationLine: 'none' },
  navButton: { minHeight: 46, paddingHorizontal: 22, borderRadius: radius.pill, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center' },
  navButtonText: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  hero: { minHeight: 650, paddingVertical: 66, flexDirection: 'row', alignItems: 'center', gap: 28 },
  heroCompact: { minHeight: undefined, paddingVertical: 40, flexDirection: 'column', alignItems: 'stretch', gap: 20 },
  heroCopy: { flex: 1, alignItems: 'flex-start', gap: 20, zIndex: 1 },
  heroCopyCompact: { gap: 16 },
  eyebrow: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.pill, backgroundColor: '#E0F4FF' },
  eyebrowText: { color: '#286783', fontSize: 11, fontWeight: '900', letterSpacing: 1.2 },
  headline: { color: colors.ink, fontSize: 58, lineHeight: 66, letterSpacing: -1.7, fontWeight: '900', maxWidth: 570 },
  headlineCompact: { fontSize: 42, lineHeight: 48, letterSpacing: -1 },
  heroDescription: { maxWidth: 520, color: '#536E7D', fontSize: 18, lineHeight: 29, fontWeight: '600' },
  heroActions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginTop: 4 },
  heroActionsCompact: { flexDirection: 'column', alignItems: 'stretch', width: '100%' },
  action: { minHeight: 56, paddingHorizontal: 20, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, borderWidth: 1 },
  primaryAction: { backgroundColor: colors.ink, borderColor: colors.ink },
  secondaryAction: { backgroundColor: '#FFFFFF', borderColor: '#DDE9EF' },
  actionText: { color: colors.ink, fontSize: 15, fontWeight: '900' },
  primaryActionText: { color: '#FFFFFF' },
  actionArrow: { color: colors.navy, fontSize: 19, fontWeight: '900' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  trustRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, marginTop: 8 },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  trustIcon: { fontSize: 17 },
  trustText: { color: colors.muted, fontSize: 12, fontWeight: '800' },
  heroArt: { width: '43%', minHeight: 520, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  heroArtCompact: { width: '100%', minHeight: 490, maxHeight: 580, backgroundColor: '#E7F6FC', borderRadius: 38 },
  sun: { position: 'absolute', width: 330, height: 330, borderRadius: 180, backgroundColor: '#FFE58E', top: 55, right: 5, opacity: 0.75 },
  sparkleOne: { position: 'absolute', top: 48, left: 22 },
  sparkleTwo: { position: 'absolute', bottom: 74, right: 4 },
  sparkleText: { color: '#F5B922', fontSize: 46 },
  screenImage: { width: '82%', height: 510, maxWidth: 350, zIndex: 1, borderRadius: 32 },
  screenImageCompact: { height: 465 },
  animalBadge: { position: 'absolute', bottom: 10, left: 0, zIndex: 2, backgroundColor: '#FFFFFF', borderRadius: radius.pill, paddingHorizontal: 18, paddingVertical: 13, shadowColor: '#4D6F80', shadowOpacity: 0.14, shadowRadius: 14, elevation: 3 },
  animalBadgeText: { color: colors.ink, fontSize: 13, fontWeight: '900' },
  sectionIntro: { alignItems: 'center', paddingTop: 64, paddingBottom: 28, gap: 10 },
  kicker: { color: '#377A98', fontSize: 11, fontWeight: '900', letterSpacing: 1.5 },
  sectionHeading: { maxWidth: 680, color: colors.ink, textAlign: 'center', fontSize: 36, lineHeight: 44, fontWeight: '900' },
  sectionDescription: { color: colors.muted, textAlign: 'center', fontSize: 16, lineHeight: 24 },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginHorizontal: -10 },
  featureGridCompact: { flexDirection: 'column', marginHorizontal: 0, gap: 12 },
  featureCard: { flexBasis: '45%', flexGrow: 1, minHeight: 215, margin: 10, padding: 24, borderRadius: 28, alignItems: 'flex-start', gap: 11 },
  featureCardCompact: { flexBasis: 'auto', minHeight: 180, margin: 0, padding: 22 },
  featureIcon: { width: 50, height: 50, borderRadius: 17, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  featureEmoji: { fontSize: 25 },
  featureTitle: { color: colors.ink, fontSize: 21, lineHeight: 27, fontWeight: '900' },
  featureCopy: { maxWidth: 440, color: '#536E7D', fontSize: 14, lineHeight: 22, fontWeight: '600' },
  parentPanel: { marginTop: 82, padding: 36, borderRadius: 36, backgroundColor: '#E2F5FC', flexDirection: 'row', alignItems: 'center', gap: 20, overflow: 'hidden' },
  parentPanelCompact: { marginTop: 48, padding: 24, flexDirection: 'column', alignItems: 'stretch' },
  parentText: { flex: 1, alignItems: 'flex-start', gap: 15 },
  parentHeading: { color: colors.ink, fontSize: 34, lineHeight: 41, fontWeight: '900', maxWidth: 550 },
  parentCopy: { color: '#4E6E7D', fontSize: 15, lineHeight: 25, fontWeight: '600', maxWidth: 600 },
  parentArt: { width: 310, minHeight: 270, borderRadius: 30, backgroundColor: '#C9EBF8', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  parentStars: { color: '#EDB728', fontSize: 22, letterSpacing: 8 },
  lionImage: { width: 230, height: 190 },
  parentArtCaption: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  bottomCta: { marginTop: 82, paddingVertical: 56, paddingHorizontal: 24, borderRadius: 36, backgroundColor: '#FFF0C5', alignItems: 'center', gap: 14 },
  bottomHeading: { maxWidth: 700, color: colors.ink, fontSize: 38, lineHeight: 46, fontWeight: '900', textAlign: 'center' },
  bottomHeadingCompact: { fontSize: 30, lineHeight: 37 },
  bottomCopy: { color: '#526D7D', fontSize: 16, lineHeight: 24, textAlign: 'center', fontWeight: '600', marginBottom: 7 },
  footer: { paddingVertical: 36, alignItems: 'center', gap: 14 },
  footerBrand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footerIcon: { width: 28, height: 28, borderRadius: 9 },
  footerName: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  footerNote: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  footerLinks: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 22 },
  footerLink: { color: colors.navy, fontSize: 12, fontWeight: '800', textDecorationLine: 'none' },
  copyright: { color: '#8597A2', fontSize: 11, fontWeight: '600' },
});
