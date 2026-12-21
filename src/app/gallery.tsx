import { useRouter, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Image, Modal, Platform, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library/legacy';
import * as Sharing from 'expo-sharing';

import { PressScale } from '@/components/ui/press-scale';
import { PlaygroundBackground } from '@/components/playground-background';
import { Brand, Radius, SCREEN_BG, StickerShadow } from '@/constants/kidsTheme';

import { Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type GalleryEntry = {
  key: string;
  id: string;
  pageId: string;
  title: string;
  imageUri: string;
  fills: Record<string, string>;
  createdAt: number;
};

export default function GalleryScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  const [items, setItems] = useState<GalleryEntry[]>([]);
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  const load = async () => {
    const keys = await AsyncStorage.getAllKeys();
    const galleryKeys = keys.filter((k) => k.startsWith('colorjoy.gallery.'));
    const list: GalleryEntry[] = [];
    for (const key of galleryKeys) {
      const raw = await AsyncStorage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw) as Omit<GalleryEntry, 'key'>;
        if (!parsed.imageUri) continue;
        if (Platform.OS !== 'web' && !parsed.imageUri.startsWith('data:') && !parsed.imageUri.startsWith('http')) {
          const info = await FileSystem.getInfoAsync(parsed.imageUri);
          if (!info.exists) continue;
        }
        list.push({ key, ...parsed });
      } catch (err) {
        console.error('Gallery load failed:', err);
      }
    }
    list.sort((a, b) => b.createdAt - a.createdAt);
    setItems(list);
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const remove = async (item: GalleryEntry) => {
    await AsyncStorage.removeItem(item.key);
    await FileSystem.deleteAsync(item.imageUri, { idempotent: true }).catch(() => void 0);
    load();
  };

  const handleShare = async (uri: string) => {
    try {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share your artwork' });
      }
    } catch {
      Alert.alert('Oops', 'Could not share your artwork.');
    }
  };

  const handleDownload = async (uri: string) => {
    try {
      // Save-only: never request read access to the user's photos/videos.
      const perm = await MediaLibrary.requestPermissionsAsync(true, []);
      if (perm.status !== 'granted') {
        Alert.alert('Permission needed', 'Allow saving artwork to your photos.');
        return;
      }
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert('Saved!', 'Your artwork is in your photos.');
    } catch {
      Alert.alert('Oops', 'Could not download your artwork.');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: dark ? SCREEN_BG.dark : SCREEN_BG.light }]}>
      <PlaygroundBackground />
      <View style={styles.header}>
        <PressScale sound="back" onPress={() => (router.canGoBack() ? router.back() : router.push('/home'))} scaleTo={0.92} style={styles.backBtn}>
          <Text style={styles.backText}>Back</Text>
        </PressScale>
        <Text style={[styles.title, dark && styles.titleDark]}>My Gallery</Text>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.empty}>No saved drawings yet</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.key}
          numColumns={2}
          contentContainerStyle={styles.content}
          columnWrapperStyle={styles.column}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <PressScale onPress={() => setPreviewUri(item.imageUri)} scaleTo={0.96} style={styles.thumbWrap}>
                <Image source={{ uri: item.imageUri }} style={styles.thumb} resizeMode="cover" />
              </PressScale>
              <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
              <View style={styles.btnRow}>
                <PressScale sound="select" onPress={() => router.push({ pathname: '/coloring', params: { page: item.pageId, galleryKey: item.key } })} scaleTo={0.92} style={styles.btn}>
                  <Text style={styles.btnText}>Edit</Text>
                </PressScale>
                <PressScale sound="select" onPress={() => router.push({ pathname: '/coloring', params: { page: item.pageId, recolor: '1' } })} scaleTo={0.92} style={styles.btn}>
                  <Text style={styles.btnText}>Recolor</Text>
                </PressScale>
              </View>
              <View style={styles.btnRow}>
                <PressScale sound="select" onPress={() => handleShare(item.imageUri)} scaleTo={0.92} style={styles.btn}>
                  <Text style={styles.btnText}>Share</Text>
                </PressScale>
                <PressScale sound="select" onPress={() => handleDownload(item.imageUri)} scaleTo={0.92} style={styles.btn}>
                  <Text style={styles.btnText}>Download</Text>
                </PressScale>
              </View>
              <PressScale sound="back" onPress={() => remove(item)} scaleTo={0.92} style={styles.deleteBtn}>
                <Text style={styles.deleteText}>Delete</Text>
              </PressScale>
            </View>
          )}
        />
      )}

      <Modal visible={!!previewUri} transparent animationType="fade" onRequestClose={() => setPreviewUri(null)}>
        <View style={styles.previewBackdrop}>
          <PressScale sound="back" onPress={() => setPreviewUri(null)} scaleTo={0.92} style={styles.previewClose}>
            <Text style={styles.previewCloseText}>Close</Text>
          </PressScale>
          {previewUri ? <Image source={{ uri: previewUri }} style={styles.previewImage} resizeMode="contain" /> : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, padding: Spacing.four },
  backBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.pill, backgroundColor: '#FFF3D6', borderWidth: 1.5, borderColor: '#F0BE4F' },
  backText: { color: '#4A3F8F', fontWeight: '800' },
  title: { fontSize: 22, fontWeight: '900', color: Brand.primaryDark },
  titleDark: { color: '#C9C6FF' },
  content: { padding: Spacing.four, gap: Spacing.three },
  column: { gap: Spacing.three },
  card: { flex: 1, backgroundColor: Brand.card, borderRadius: Radius.lg, padding: Spacing.three, gap: Spacing.two, ...StickerShadow, borderWidth: 2, borderColor: '#E7E2F7' },
  thumbWrap: { width: '100%', aspectRatio: 1, borderRadius: Radius.md, overflow: 'hidden', backgroundColor: '#FFFFFF' },
  thumb: { width: '100%', height: '100%' },
  cardTitle: { fontSize: 16, fontWeight: '800', color: Brand.ink },
  btnRow: { flexDirection: 'row', gap: Spacing.two },
  btn: { flex: 1, height: 36, borderRadius: Radius.pill, backgroundColor: Brand.primary, justifyContent: 'center', alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  deleteBtn: { height: 32, borderRadius: Radius.pill, backgroundColor: '#FFE0E0', justifyContent: 'center', alignItems: 'center' },
  deleteText: { color: '#B00020', fontSize: 13, fontWeight: '800' },
  emptyWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { textAlign: 'center', fontSize: 16, fontWeight: '700', color: Brand.ink },
  previewBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center', padding: Spacing.four },
  previewClose: { position: 'absolute', top: 40, right: 20, paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.pill, backgroundColor: '#FFFFFF' },
  previewCloseText: { color: '#4A3F8F', fontWeight: '800' },
  previewImage: { width: '100%', height: '80%' },
});
