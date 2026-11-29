import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PlaygroundBackground } from '@/components/playground-background';

import { PressScale } from '@/components/ui/press-scale';
import { SoundToggle } from '@/components/ui/sound-toggle';
import { SettingsButton } from '@/components/ui/settings-button';
import { playSfx } from '@/lib/sfx';
import { Brand, Radius, SCREEN_BG, StickerShadow, tint } from '@/constants/kidsTheme';
import { Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ColorByNumberCanvas } from '@/components/ColorByNumberCanvas';
import { CBN_PAGES, CBN_PALETTE, type CbnCategory } from '@/data/colorByNumberPages';

const CATEGORIES: CbnCategory[] = ['Animals', 'Birds', 'Fruits', 'Flowers'];
const CONFETTI = Array.from({ length: 24 }, (_, i) => ({
  x: Math.round((i / 24) * 300 + (i % 3) * 6),
  color: ['#FF6B9D', '#FDCB6E', '#26DE81', '#4A69FB', '#A55EEA', '#FF9F43'][i % 6],
  spin: 360 + (i % 5) * 180,
  drift: (i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10),
}));

export default function ColorByNumberScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const params = useLocalSearchParams<{ category?: string }>();
  const [pageIndex, setPageIndex] = useState(0);
  const page = CBN_PAGES[pageIndex] ?? CBN_PAGES[0];
  const category = page.category;

  useEffect(() => {
    if (params.category) {
      const idx = CBN_PAGES.findIndex((p) => p.category === params.category);
      if (idx >= 0) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPageIndex(idx);
      }
    }
  }, [params.category]);

  const [selected, setSelected] = useState<number>(1);
  const [fills, setFills] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const shownRef = useRef(false);
  const [confettiAnim] = useState(() => new Animated.Value(0));

  const colorFor = (n: number) => CBN_PALETTE.find((c) => c.n === n)!.hex;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFills({});
     
    setDone(false);
    shownRef.current = false;
  }, [pageIndex]);

  const total = page.regions.length;
  const painted = Object.keys(fills).length;
  const progress = total > 0 ? Math.round((painted / total) * 100) : 0;

  useEffect(() => {
    if (total > 0 && painted === total && !shownRef.current) {
      shownRef.current = true;
      setDone(true);
      playSfx('reward');
      confettiAnim.setValue(0);
      Animated.timing(confettiAnim, { toValue: 1, duration: 1800, useNativeDriver: true }).start();
    }
    if (painted === 0) {
      shownRef.current = false;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDone(false);
    }
  }, [painted, total, confettiAnim]);

  const tapRegion = (region: (typeof page.regions)[number]) => {
    if (fills[region.id]) return;
    if (region.n !== selected) {
      playSfx('back');
      setFeedback(`Oops! That's number ${region.n}`);
      setTimeout(() => setFeedback(null), 1200);
      return;
    }
    playSfx('pop');
    setFills((prev) => ({ ...prev, [region.id]: colorFor(selected) }));
  };

  const reset = () => {
    setFills({});
    setDone(false);
    shownRef.current = false;
    playSfx('back');
  };

  const nextDrawing = () => {
    setPageIndex((prev) => (prev + 1) % CBN_PAGES.length);
    playSfx('select');
  };

  const goHome = () => router.push('/home');

  const canvasSize = Math.max(260, Math.min(width - 24, height * 0.5, 640));

  return (
    <View style={[styles.container, { backgroundColor: dark ? SCREEN_BG.dark : SCREEN_BG.light, paddingTop: insets.top }]}>
      <PlaygroundBackground />

      <View style={styles.header}>
          <PressScale
            accessibilityRole="button"
            accessibilityLabel="Back"
            sound="back"
            onPress={() => router.push('/explore')}
            scaleTo={0.86}
            hitSlop={12}
            style={styles.backBtn}>
            <Text style={styles.backText}>⬅️</Text>
          </PressScale>
        <View style={styles.titleWrap}>
          <View style={styles.titlePill}>
            <Text style={styles.titleEmoji}>🔢</Text>
            <Text style={styles.titleText}>Color by Number</Text>
          </View>
        </View>
        <SoundToggle />
        <SettingsButton />
        <PressScale
          accessibilityRole="button"
          accessibilityLabel="Reset"
          sound="back"
          onPress={() => { setFills({}); setDone(false); }}
          scaleTo={0.86}
          style={styles.resetBtn}>
          <Text style={styles.resetText}>↺</Text>
        </PressScale>
      </View>

      <View style={styles.progressWrap}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressLabel}>{progress}%  •  {painted}/{total} colored</Text>
      </View>

      <View style={styles.catRow}>
        {CATEGORIES.map((cat) => {
          const active = cat === category;
          return (
            <PressScale
              key={cat}
              sound="select"
              onPress={() => {
                const idx = CBN_PAGES.findIndex((p) => p.category === cat);
                if (idx >= 0) setPageIndex(idx);
              }}
              scaleTo={0.92}
              style={[styles.catChip, active && styles.catChipActive]}>
              <Text style={[styles.catText, active && styles.catTextActive]}>{cat}</Text>
            </PressScale>
          );
        })}
      </View>

      <View style={styles.canvasWrap}>
        <View style={[styles.canvasCard, { width: canvasSize, height: canvasSize }]}>
          <ColorByNumberCanvas page={page} fills={fills} onRegionPress={tapRegion} />
        </View>
        <Text style={styles.pageTitle}>{page.title}</Text>
      </View>

      {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}

      <View style={styles.paletteRow}>
        {CBN_PALETTE.map((col) => (
          <PressScale
            key={col.n}
            accessibilityRole="button"
            accessibilityLabel={`Color ${col.n}`}
            sound="select"
            onPress={() => setSelected(col.n)}
            scaleTo={0.9}
            style={[styles.colorBtn, selected === col.n && styles.colorBtnActive, { backgroundColor: col.hex }]}>
            <Text style={styles.colorNum}>{col.n}</Text>
          </PressScale>
        ))}
      </View>

      <View style={styles.toolbar}>
        <PressScale accessibilityRole="button" sound="back" onPress={reset} scaleTo={0.9} style={styles.toolBtn}>
          <Text style={styles.toolText}>Reset</Text>
        </PressScale>
        <PressScale accessibilityRole="button" sound="select" onPress={nextDrawing} scaleTo={0.9} style={styles.toolBtn}>
          <Text style={styles.toolText}>Next</Text>
        </PressScale>
        <PressScale accessibilityRole="button" sound="back" onPress={goHome} scaleTo={0.9} style={styles.toolBtn}>
          <Text style={styles.toolText}>Home</Text>
        </PressScale>
      </View>

      <Modal visible={done} transparent animationType="fade" onRequestClose={() => setDone(false)}>
        <View style={styles.modalBackdrop} />
        <View style={styles.modalCenter}>
          <View style={styles.celebrationCard}>
            <View style={styles.confettiLayer} pointerEvents="none">
              {CONFETTI.map((c, i) => {
                const translateY = confettiAnim.interpolate({ inputRange: [0, 1], outputRange: [-30, 360] });
                const opacity = confettiAnim.interpolate({ inputRange: [0, 0.15, 0.85, 1], outputRange: [0, 1, 1, 0] });
                const rotate = confettiAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${c.spin}deg`] });
                return (
                  <Animated.View
                    key={i}
                    style={[styles.confettiPiece, { left: c.x, backgroundColor: c.color, opacity, transform: [{ translateY }, { translateX: Animated.multiply(c.drift, confettiAnim) }, { rotate }] }]}
                  />
                );
              })}
            </View>
            <Text style={styles.trophy}>🏆</Text>
            <Text style={styles.celebrationTitle}>Hooray! You did it! 🎉</Text>
            <Text style={styles.celebrationSubtitle}>{page.title} is complete!</Text>
            <View style={styles.buttonRow}>
              <PressScale accessibilityRole="button" sound="select" onPress={() => { setDone(false); nextDrawing(); }} scaleTo={0.92} outerStyle={[styles.celebBtnOuter, { backgroundColor: Brand.mint }]} style={styles.celebBtn}>
                <Text style={styles.celebBtnText}>Next Drawing</Text>
              </PressScale>
              <PressScale accessibilityRole="button" sound="back" onPress={goHome} scaleTo={0.92} outerStyle={[styles.celebBtnOuter, { backgroundColor: Brand.primary }]} style={styles.celebBtn}>
                <Text style={styles.celebBtnText}>Home</Text>
              </PressScale>
            </View>
          </View>
        </View>
      </Modal>

      <View style={{ height: insets.bottom }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two },
  titleWrap: { flex: 1, alignItems: 'center' },
  titlePill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Brand.card, borderWidth: 2, borderColor: tint(Brand.primary, 0.25), borderRadius: Radius.pill, paddingVertical: 6, paddingHorizontal: 12, ...StickerShadow },
  titleEmoji: { fontSize: 14 },
  titleText: { fontSize: 14, fontWeight: '800', color: Brand.ink },
  backBtn: { width: 52, height: 52, borderRadius: Radius.pill, backgroundColor: '#FFF3D6', justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: '#F0BE4F', ...StickerShadow },
  backText: { fontSize: 22, color: '#4A3F8F', fontWeight: '900' },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.one },
  catChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.pill, backgroundColor: Brand.card, borderWidth: 2, borderColor: '#E7E2F7', ...StickerShadow },
  catChipActive: { backgroundColor: Brand.primary, borderColor: Brand.primaryDark },
  catText: { fontSize: 13, fontWeight: '700', color: Brand.ink },
  catTextActive: { color: '#FFFFFF' },
  resetBtn: { width: 44, height: 44, borderRadius: Radius.pill, backgroundColor: Brand.card, borderWidth: 2, borderColor: '#E7E2F7', justifyContent: 'center', alignItems: 'center', ...StickerShadow },
  resetText: { fontSize: 18, fontWeight: '800', color: Brand.ink },
  progressWrap: { paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, gap: 6 },
  progressTrack: { height: 12, borderRadius: Radius.pill, backgroundColor: '#E7E2F7', overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Brand.mint, borderRadius: Radius.pill },
  progressLabel: { fontSize: 13, fontWeight: '800', color: Brand.ink, textAlign: 'center' },
  paletteRow: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, flexWrap: 'wrap' },
  colorBtn: { width: 46, height: 46, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFFFFF', ...StickerShadow },
  colorBtnActive: { borderColor: Brand.ink, transform: [{ scale: 1.1 }] },
  colorNum: { fontSize: 18, fontWeight: '900', color: '#FFFFFF' },
  feedback: { textAlign: 'center', color: '#FF5252', fontWeight: '800', paddingHorizontal: Spacing.three },
  canvasWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.three, gap: Spacing.two },
  canvasCard: { backgroundColor: Brand.card, borderWidth: 2, borderColor: tint(Brand.primary, 0.15), borderRadius: 20, overflow: 'hidden', ...StickerShadow },
  pageTitle: { fontSize: 16, fontWeight: '800', color: Brand.ink },
  toolbar: { flexDirection: 'row', gap: Spacing.two, paddingHorizontal: Spacing.three, paddingBottom: Spacing.two },
  toolBtn: { flex: 1, height: 46, borderRadius: Radius.pill, backgroundColor: Brand.card, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#E7E2F7', ...StickerShadow },
  toolText: { fontSize: 14, fontWeight: '800', color: Brand.ink },
  modalBackdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(22, 27, 61, 0.6)' },
  modalCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.three },
  celebrationCard: { width: '100%', maxWidth: 360, backgroundColor: Brand.card, borderRadius: 28, paddingVertical: Spacing.three, paddingHorizontal: Spacing.four, alignItems: 'center', gap: Spacing.one, overflow: 'hidden', borderWidth: 3, borderColor: tint(Brand.primary, 0.25), ...StickerShadow },
  confettiLayer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  confettiPiece: { position: 'absolute', top: 0, width: 10, height: 10, borderRadius: 3 },
  trophy: { fontSize: 46 },
  celebrationTitle: { fontSize: 24, fontWeight: '900', color: Brand.primaryDark, textAlign: 'center' },
  celebrationSubtitle: { fontSize: 14, fontWeight: '600', color: '#6A6E7C', textAlign: 'center' },
  buttonRow: { flexDirection: 'row', gap: Spacing.two, width: '100%', marginTop: Spacing.two },
  celebBtnOuter: { flex: 1, minHeight: 48, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center', paddingVertical: 4, ...StickerShadow },
  celebBtn: { flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center' },
  celebBtnText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
});
