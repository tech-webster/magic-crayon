import { useRouter } from 'expo-router';
import { Alert, Modal, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState } from 'react';

import { PressScale } from '@/components/ui/press-scale';
import { SoundToggle } from '@/components/ui/sound-toggle';
import { useMusicEnabled } from '@/lib/sfx';
import { Brand, Radius, StickerShadow } from '@/constants/kidsTheme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function SettingsButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [musicEnabled, setMusicEnabled] = useMusicEnabled();
  const dark = useColorScheme() === 'dark';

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
    <>
      <PressScale
        accessibilityRole="button"
        accessibilityLabel="Open settings"
        sound="select"
        onPress={() => setOpen(true)}
        scaleTo={0.86}
        style={styles.settingsBtn}>
        <SymbolView
          tintColor={dark ? '#C9CFF4' : Brand.ink}
          name={{ ios: 'gearshape.fill', android: 'settings', web: 'settings' }}
          size={20}
        />
      </PressScale>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <PressScale style={styles.modalBackdrop} sound={false} onPress={() => setOpen(false)}>
          <View />
        </PressScale>
        <View style={styles.modalCardWrap}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Settings</Text>
              <PressScale accessibilityRole="button" accessibilityLabel="Close settings" sound={false} onPress={() => setOpen(false)} scaleTo={0.86} style={styles.modalClose}>
                <Text style={styles.modalCloseText}>✕</Text>
              </PressScale>
            </View>
            <View style={styles.modalRow}>
              <Text style={styles.modalRowLabel}>🔊 Sound</Text>
              <SoundToggle />
            </View>
            <View style={styles.modalRow}>
              <Text style={styles.modalRowLabel}>🎵 Music / BGM</Text>
              <PressScale accessibilityRole="button" accessibilityLabel={musicEnabled ? 'Turn music off' : 'Turn music on'} sound={false} onPress={() => setMusicEnabled(!musicEnabled)} scaleTo={0.86} style={[styles.musicToggle, { backgroundColor: musicEnabled ? Brand.yellow : Brand.card }]}>
                <Text style={styles.musicToggleText}>{musicEnabled ? 'ON' : 'OFF'}</Text>
              </PressScale>
            </View>
            <PressScale accessibilityRole="button" accessibilityLabel="More settings" sound="select" onPress={handleMoreSettings} scaleTo={0.96} style={styles.moreSettingsBtn}>
              <Text style={styles.moreSettingsText}>⚙️ More Settings</Text>
              <Text style={styles.moreSettingsChevron}>›</Text>
            </PressScale>
            <PressScale
              accessibilityRole="link"
              accessibilityLabel="Privacy Policy"
              sound="select"
              onPress={() => {
                setOpen(false);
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
    </>
  );
}

const styles = StyleSheet.create({
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  modalBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(22, 27, 61, 0.45)' },
  modalCardWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  modalCard: { width: '100%', maxWidth: 360, backgroundColor: Brand.card, borderRadius: Radius.lg, padding: 16, gap: 12, ...StickerShadow },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: 18, fontWeight: '800', color: Brand.ink },
  modalClose: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F1EEFA' },
  modalCloseText: { fontSize: 16, fontWeight: '800', color: Brand.ink },
  modalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  modalRowLabel: { fontSize: 16, fontWeight: '700', color: Brand.ink },
  musicToggle: { minWidth: 64, height: 36, borderRadius: 18, borderWidth: 2, borderColor: '#F0BE4F', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 14, ...StickerShadow },
  musicToggleText: { fontSize: 14, fontWeight: '800', color: Brand.ink },
  moreSettingsBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 48, borderRadius: Radius.md, backgroundColor: '#F1EEFA', paddingHorizontal: 12, ...StickerShadow },
  moreSettingsText: { fontSize: 16, fontWeight: '700', color: Brand.ink },
  moreSettingsChevron: { fontSize: 24, fontWeight: '800', color: Brand.ink },
});
