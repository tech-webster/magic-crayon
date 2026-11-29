import { useRouter, useFocusEffect } from 'expo-router';
import { ColoringCanvas } from '@/components/ColoringCanvas';
import { FlatList, Modal, Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View, Alert } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { AliveArtwork } from '@/components/art/AliveArtwork';
import { PlaygroundBackground } from '@/components/playground-background';

import { PressScale } from '@/components/ui/press-scale';
import { SoundToggle } from '@/components/ui/sound-toggle';
import { useMusicEnabled, playSfx } from '@/lib/sfx';
import { hideTabBar, showTabBar } from '@/lib/tabBar';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { Brand, CATEGORY_META, Radius, SCREEN_BG, StickerShadow, tint } from '@/constants/kidsTheme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { PAGES } from '@/data/pages';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';import AsyncStorage from '@react-native-async-storage/async-storage';

type PageCardProps = {
  item: (typeof PAGES)[number];
  dark: boolean;
  onPress: (id: string) => void;
};

const PageCard = memo(function PageCard({ item, dark, onPress }: PageCardProps) {
  const meta = CATEGORY_META[item.category];
  return (
    <PressScale
      outerStyle={styles.cardOuter}
      style={[
        styles.card,
        { borderColor: tint(meta.color, dark ? 0.5 : 0.35) },
      ]}
      onPress={() => onPress(item.id)}>
      <View style={[styles.artBox, { backgroundColor: tint(meta.color, dark ? 0.25 : 0.12) }]}>
        <AliveArtwork page={item} />
      </View>
      <View style={styles.footer}>
        <Text style={dark ? [styles.cardTitle, styles.cardTitleDark] : styles.cardTitle}>
          {item.title}
        </Text>
        <View style={[styles.chip, { backgroundColor: tint(meta.color, dark ? 0.3 : 0.16) }]}>
          <Text style={[styles.chipText, { color: meta.color }]}>
            {meta.emoji} {item.category}
          </Text>
        </View>
      </View>
    </PressScale>
  );
});

export default function HomeScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  const { width } = useWindowDimensions();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [musicEnabled, setMusicEnabled] = useMusicEnabled();
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [unfinished, setUnfinished] = useState<{ id: string; progress: number; fills: Record<string, string> }[]>([]);

  const loadUnfinished = useCallback(async () => {
    const keys = await AsyncStorage.getAllKeys();
    const progressKeys = keys.filter((k) => k.startsWith('colorjoy.progress.'));
    const items: { id: string; progress: number; fills: Record<string, string> }[] = [];
    for (const key of progressKeys) {
      const id = key.replace('colorjoy.progress.', '');
      const page = PAGES.find((p) => p.id === id);
      if (!page) continue;
      const raw = await AsyncStorage.getItem(key);
      if (!raw) continue;
      try {
        const fills = JSON.parse(raw) as Record<string, string>;
        const painted = Object.keys(fills).length;
        const total = page.regions.length || 1;
        const progress = Math.round((painted / total) * 100);
        if (progress > 0 && progress < 100) {
          items.push({ id, progress, fills });
        }
        if (progress >= 100) {
          await AsyncStorage.removeItem(key);
        }
      } catch {
        void 0;
      }
    }
    setUnfinished(items);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      loadUnfinished();
    }, 0);
    return () => clearTimeout(t);
  }, [loadUnfinished]);

  useFocusEffect(
    useCallback(() => {
      loadUnfinished();
    }, [loadUnfinished])
  );

  const handleOpen = useCallback((id: string) => {
    router.push({ pathname: '/coloring', params: { page: id } });
  }, [router]);

  const columns = width >= 1060 ? 4 : width >= 720 ? 3 : 2;
  const isWide = columns >= 3;
  const topBarOffset = Platform.OS === 'web' && isWide ? (Spacing.six + Spacing.three) : Spacing.five;

  const categories = useMemo(() => ['All', ...Array.from(new Set(PAGES.map((p) => p.category)))], []);
  const filteredPages = useMemo(
    () => (categoryFilter && categoryFilter !== 'All' ? PAGES.filter((p) => p.category === categoryFilter) : PAGES),
    [categoryFilter],
  );

  const handleMoreSettings = () => {
    Alert.alert(
      'More Settings',
      'Choose an option',
      [
        {
          text: 'Reset rewards',
          onPress: async () => {
            await AsyncStorage.removeItem('colorjoy.coins');
            await AsyncStorage.removeItem('colorjoy.stars');
            Alert.alert('Done', 'Rewards have been reset.');
          },
        },
        { text: 'About MagicCrayon', onPress: () => Alert.alert('MagicCrayon', 'Paint • Play • Learn ✨\nVersion 1.0') },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: dark ? SCREEN_BG.dark : SCREEN_BG.light }]}>
      <PlaygroundBackground />
      <FlatList
        key={columns}
        data={filteredPages}
        keyExtractor={(item) => item.id}
        numColumns={columns}
        columnWrapperStyle={styles.column}
        initialNumToRender={6}
        maxToRenderPerBatch={4}
        windowSize={5}
        removeClippedSubviews={false}
        onScrollBeginDrag={() => hideTabBar()}
        onScrollEndDrag={() => setTimeout(showTabBar, 500)}
        onMomentumScrollEnd={() => setTimeout(showTabBar, 500)}
        contentInsetAdjustmentBehavior="automatic"
    contentContainerStyle={[
      styles.content,
      { paddingTop: topBarOffset },
    ]}
    style={{ overflow: 'hidden' }}
        ListHeaderComponent={
          <View style={[styles.header, isWide && styles.headerWide]}>
            <View style={styles.brandRow}>
              <View style={[styles.logoBadge, { backgroundColor: Brand.primary }]}>
                <SymbolView tintColor="#FFFFFF" name={{ ios: 'paintpalette.fill', android: 'palette', web: 'palette' }} size={20} />
              </View>
              <Text style={[styles.appName, dark && styles.appNameDark]}>MagicCrayon</Text>
              <PressScale
                accessibilityRole="button"
                accessibilityLabel="Open gallery"
                sound="select"
                onPress={() => router.push('/gallery')}
                scaleTo={0.86}
                style={styles.settingsBtn}>
                <Text style={{ fontSize: 20 }}>🏞️</Text>
              </PressScale>
              <PressScale
                accessibilityRole="button"
                accessibilityLabel="Open settings"
                sound="select"
                onPress={() => setSettingsOpen(true)}
                scaleTo={0.86}
                style={styles.settingsBtn}>
                <SymbolView
                  tintColor={dark ? '#C9CFF4' : Brand.ink}
                  name={{ ios: 'gearshape.fill', android: 'settings', web: 'settings' }}
                  size={20}
                />
              </PressScale>
            </View>
            <Text style={[styles.cbnHeading, dark && styles.cbnHeadingDark, { fontSize: width < 320 ? 16 : width < 380 ? 19 : 22, textAlign: 'center' }]}>Choose Your Coloring Adventure!</Text>
            <Text style={[styles.cbnSub, dark && styles.cbnSubDark, { textAlign: 'center', fontSize: width < 320 ? 12 : 14 }]}>Pick your favorite category and start coloring!</Text>
             <View style={[styles.cbnRow, width < 600 && { maxWidth: '100%', paddingHorizontal: Spacing.two, justifyContent: 'center' }]}>
               {[
                 { cat: 'Animals', emoji: '🐱', bg: '#E8F7F1' },
                 { cat: 'Birds', emoji: '🐦', bg: '#E6F0FB' },
                 { cat: 'Fruits', emoji: '🍎', bg: '#FDECEA' },
                 { cat: 'Flowers', emoji: '🌸', bg: '#FCE7F3' },
               ].map((item) => (
                 <PressScale
                   key={item.cat}
                   sound="select"
                   onPress={() => { playSfx('select'); router.push({ pathname: '/color-by-number', params: { category: item.cat } }); }}
                   scaleTo={0.96}
                   style={[styles.cbnCard, { backgroundColor: item.bg }]}>
                   <Text style={[styles.cbnCardEmoji, { fontSize: width < 360 ? 26 : 34 }]}>{item.emoji}</Text>
                   <Text style={[styles.cbnCardText, { fontSize: width < 360 ? 12 : 15 }]} numberOfLines={1} adjustsFontSizeToFit>{item.cat}</Text>
                 </PressScale>
               ))}
             </View>
   {unfinished.length > 0 ? (
                <View style={styles.unfinishedSection}>
                  <Text style={[styles.cbnHeading, dark && styles.cbnHeadingDark, { fontSize: 18, marginTop: 0 }]}>My Unfinished Drawings</Text>
                  <View style={styles.unfinishedGrid}>
                   {unfinished.map((u) => {
                     const page = PAGES.find((p) => p.id === u.id);
                     if (!page) return null;
                     return (
                       <View key={u.id} style={styles.unfinishedCard}>
                         <View style={styles.unfinishedThumb}>
                           <ColoringCanvas page={page} fills={u.fills} interactive={false} style={{ width: '100%', height: 70 } as any} />
                         </View>
                         <Text style={styles.unfinishedTitle} numberOfLines={1}>{page.title}</Text>
                         <View style={styles.progressTrack}>
                           <View style={[styles.progressFill, { width: `${u.progress}%` }]} />
                         </View>
                         <Text style={styles.progressLabel}>{u.progress}%</Text>
                         <View style={styles.unfinishedBtnRow}>
                           <PressScale sound="select" onPress={() => router.push({ pathname: '/coloring', params: { page: u.id } })} scaleTo={0.92} style={styles.unfinishedIconBtn}>
                             <Text style={styles.unfinishedIconText}>▶</Text>
                           </PressScale>
                           <PressScale sound="back" onPress={async () => { await AsyncStorage.removeItem(`colorjoy.progress.${u.id}`); loadUnfinished(); }} scaleTo={0.92} style={styles.unfinishedIconBtn}>
                             <Text style={styles.unfinishedIconText}>🗑</Text>
                           </PressScale>
                         </View>
                       </View>
                     );
                   })}
                 </View>
               </View>
            ) : null}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} bounces={false} contentContainerStyle={[styles.filterRow, { justifyContent: 'center', flexGrow: 1 }]}>
              {categories.map((cat) => {
                const active = (categoryFilter ?? 'All') === cat;
                return (
                  <PressScale
                    key={cat}
                    sound="select"
                    onPress={() => setCategoryFilter(cat === 'All' ? null : cat)}
                    scaleTo={0.92}
                    style={[styles.filterChip, active && styles.filterChipActive]}>
                    <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                      {cat === 'All' ? 'All' : `${CATEGORY_META[cat as keyof typeof CATEGORY_META]?.emoji ?? ''} ${cat}`}
                    </Text>
                  </PressScale>
                );
              })}
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => <PageCard item={item} dark={dark} onPress={handleOpen} />}
      />
      <Modal
        visible={settingsOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSettingsOpen(false)}>
        <PressScale
          style={styles.modalBackdrop}
          sound={false}
          onPress={() => setSettingsOpen(false)}>
          <View />
        </PressScale>
        <View style={styles.modalCardWrap}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Settings</Text>
              <PressScale
                accessibilityRole="button"
                accessibilityLabel="Close settings"
                sound={false}
                onPress={() => setSettingsOpen(false)}
                scaleTo={0.86}
                style={styles.modalClose}>
                <Text style={styles.modalCloseText}>✕</Text>
              </PressScale>
            </View>
            <View style={styles.modalRow}>
              <Text style={styles.modalRowLabel}>🔊 Sound</Text>
              <SoundToggle />
            </View>
            <View style={styles.modalRow}>
              <Text style={styles.modalRowLabel}>🎵 Music / BGM</Text>
              <PressScale
                accessibilityRole="button"
                accessibilityLabel={musicEnabled ? 'Turn music off' : 'Turn music on'}
                sound={false}
                onPress={() => setMusicEnabled(!musicEnabled)}
                scaleTo={0.86}
                style={[styles.musicToggle, { backgroundColor: musicEnabled ? Brand.yellow : Brand.card }]}>
                <Text style={styles.musicToggleText}>{musicEnabled ? 'ON' : 'OFF'}</Text>
              </PressScale>
            </View>
            <PressScale
              accessibilityRole="button"
              accessibilityLabel="More settings"
              sound="select"
              onPress={handleMoreSettings}
              scaleTo={0.96}
              style={styles.moreSettingsBtn}>
              <Text style={styles.moreSettingsText}>⚙️ More Settings</Text>
              <Text style={styles.moreSettingsChevron}>›</Text>
            </PressScale>
            <PressScale
              accessibilityRole="link"
              accessibilityLabel="Privacy Policy"
              sound="select"
              onPress={() => {
                setSettingsOpen(false);
                router.push('/privacy');
              }}
              scaleTo={0.96}
              style={styles.moreSettingsBtn}>
              <Text style={styles.moreSettingsText}>Privacy Policy</Text>
              <Text style={styles.moreSettingsChevron}>›</Text>
            </PressScale>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  content: {
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.five,
    paddingBottom: BottomTabInset + Spacing.six + 90,
    gap: Spacing.two,
    overflow: 'hidden',
  },
  header: {
    gap: Spacing.one,
    paddingBottom: Spacing.two,
  },
  headerWide: {
    alignItems: 'stretch',
    paddingBottom: Spacing.three,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    ...StickerShadow,
  },
  appName: {
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
    color: Brand.primaryDark,
  },
  appNameDark: {
    color: '#C9C6FF',
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: 'rgba(45, 52, 54, 0.6)',
  },
  textLight: {
    color: '#C9CFF4',
  },
  column: {
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: Brand.card,
    borderWidth: 3,
    borderRadius: 28,
    overflow: 'hidden',
    ...StickerShadow,
  },
  cardOuter: {
    flex: 1,
    maxWidth: '100%',
  },
  artBox: {
    aspectRatio: 1,
    padding: Spacing.two,
  },
  footer: {
    padding: Spacing.two + 4,
    gap: 6,
    alignItems: 'flex-start',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Brand.ink,
  },
  cardTitleDark: {
    color: Brand.ink,
  },
  chip: {
    borderRadius: Radius.pill,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(22, 27, 61, 0.45)',
  },
  modalCardWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: Brand.card,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.three,
    ...StickerShadow,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Brand.ink,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1EEFA',
  },
  modalCloseText: {
    fontSize: 16,
    fontWeight: '800',
    color: Brand.ink,
  },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  modalRowLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: Brand.ink,
  },
  musicToggle: {
    minWidth: 64,
    height: 36,
    borderRadius: Radius.pill,
    borderWidth: 2,
    borderColor: '#F0BE4F',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
    ...StickerShadow,
  },
  musicToggleText: {
    fontSize: 14,
    fontWeight: '800',
    color: Brand.ink,
  },
  moreSettingsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: '#F1EEFA',
    paddingHorizontal: Spacing.three,
    ...StickerShadow,
  },
  moreSettingsText: {
    fontSize: 16,
    fontWeight: '700',
    color: Brand.ink,
  },
  moreSettingsChevron: {
    fontSize: 24,
    fontWeight: '800',
    color: Brand.ink,
  },
  filterRow: {
    gap: Spacing.one,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  cbnHeading: {
    marginTop: Spacing.four,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    color: Brand.primaryDark,
  },
  cbnHeadingDark: {
    color: '#C9C6FF',
  },
  cbnSub: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(45, 52, 54, 0.6)',
    marginBottom: Spacing.one,
  },
  cbnSubDark: {
    color: '#C9CFF4',
  },
  cbnGrid: {
    gap: Spacing.two,
  },
  cbnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'stretch',
    gap: Spacing.two,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  cbnCard: {
    flex: 1,
    minWidth: 0,
    aspectRatio: 1,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.one,
    ...StickerShadow,
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.05)',
    padding: Spacing.two,
    overflow: 'hidden',
  },
  cbnCardEmoji: {
    fontSize: 38,
  },
  cbnCardText: {
    fontSize: 18,
    fontWeight: '800',
    color: Brand.ink,
  },
  unfinishedSection: {
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  unfinishedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.two,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  unfinishedCard: {
    flex: 1,
    minWidth: 140,
    maxWidth: 200,
    backgroundColor: Brand.card,
    borderRadius: Radius.lg,
    padding: Spacing.two,
    gap: Spacing.half,
    ...StickerShadow,
    borderWidth: 2,
    borderColor: '#E7E2F7',
  },
  unfinishedThumb: {
    width: '100%',
    height: 70,
    borderRadius: Radius.md,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    marginBottom: Spacing.half,
  },
  unfinishedThumbEmoji: {
    fontSize: 42,
  },
  unfinishedTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Brand.ink,
  },
  unfinishedBtnRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  unfinishedIconBtn: {
    flex: 1,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: Brand.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...StickerShadow,
  },
  unfinishedIconText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  progressTrack: {
    height: 10,
    borderRadius: Radius.pill,
    backgroundColor: '#E7E2F7',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Brand.mint,
    borderRadius: Radius.pill,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Brand.ink,
    textAlign: 'right',
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: Brand.card,
    borderWidth: 2,
    borderColor: '#E7E2F7',
    ...StickerShadow,
  },
  filterChipActive: {
    backgroundColor: Brand.primary,
    borderColor: Brand.primaryDark,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: Brand.ink,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
});
