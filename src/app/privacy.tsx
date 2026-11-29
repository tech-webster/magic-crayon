import { Stack, useRouter } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { type ReactNode } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PlaygroundBackground } from '@/components/playground-background';
import { PressScale } from '@/components/ui/press-scale';
import { Brand, Radius, SCREEN_BG, StickerShadow } from '@/constants/kidsTheme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const CONTACT_EMAIL = 'info@techwebster.com';
const WEBSITE = 'https://www.techwebster.com';

export function generateMetadata(): Metadata {
  return {
    title: 'Privacy Policy — MagicCrayon',
    description:
      'Privacy policy for MagicCrayon (ColorJoy Kids): what stays on the device, children\'s privacy, and how to contact Tech Webster.',
  };
}

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const dark = useColorScheme() === 'dark';
  const ink = dark ? '#E6E8FF' : Brand.ink;
  const muted = dark ? 'rgba(230, 232, 255, 0.75)' : 'rgba(45, 52, 54, 0.72)';
  const heading = dark ? '#C9C6FF' : Brand.primaryDark;
  const card = dark ? '#252A54' : Brand.card;

  return (
    <>
      <Stack.Screen options={{ title: 'Privacy Policy' }} />
      <View style={[styles.screen, { backgroundColor: dark ? SCREEN_BG.dark : SCREEN_BG.light }]}>
        <PlaygroundBackground />
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 },
          ]}>
          <View style={styles.column}>
            <PressScale
              accessibilityRole="button"
              accessibilityLabel="Back"
              sound="back"
              onPress={() => (router.canGoBack() ? router.back() : router.push('/'))}
              scaleTo={0.96}
              style={styles.backBtn}>
              <Text style={styles.backText}>← Back</Text>
            </PressScale>

            <View style={[styles.card, { backgroundColor: card }]}>
              <Text accessibilityRole="header" style={[styles.title, { color: heading }]}>
                Privacy Policy
              </Text>
              <Text style={[styles.kicker, { color: muted }]}>MagicCrayon · ColorJoy Kids</Text>
              <Text style={[styles.effective, { color: ink }]}>Effective date: 29 November 2026</Text>
              <Text style={[styles.body, { color: ink }]}>
                This policy explains how the MagicCrayon app (shown in the app as ColorJoy Kids) and the website
                at magic-crayon.vercel.app handle information. It is written for parents and guardians.
              </Text>

              <Section title="Who we are" color={heading}>
                <Text style={[styles.body, { color: ink }]}>
                  MagicCrayon is made by Tech Webster in Bhubaneswar, Odisha, India.
                </Text>
                <Text style={[styles.body, { color: ink }]}>
                  Website:{' '}
                  <Text style={styles.link} onPress={() => Linking.openURL(WEBSITE)}>
                    {WEBSITE}
                  </Text>
                </Text>
                <Text style={[styles.body, { color: ink }]} selectable>
                  Email:{' '}
                  <Text style={styles.link} onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)}>
                    {CONTACT_EMAIL}
                  </Text>
                </Text>
              </Section>

              <Section title="What the app does" color={heading}>
                <Text style={[styles.body, { color: ink }]}>
                  MagicCrayon is a coloring app for children. A child can color pages, try color-by-number, doodle
                  on a free-drawing screen, hear sound effects and music, earn stars and coins, and save a finished
                  coloring page into an in-app gallery. There is no account and no sign-in.
                </Text>
              </Section>

              <Section title="Information stored on the device" color={heading}>
                <Text style={[styles.body, { color: ink }]}>
                  The app keeps the items below on the device, or in this browser when you use the website. Tech
                  Webster does not receive them.
                </Text>
                <Bullet color={ink}>
                  Coloring progress. While a coloring page is unfinished, the app remembers which areas are filled
                  and which colors were used, so the child can continue later. After a page is finished, that
                  in-progress copy is removed the next time the home screen loads. An unfinished page can also be
                  removed from the home screen.
                </Bullet>
                <Bullet color={ink}>
                  Rewards. Stars and coins earned by finishing a coloring page stay on the device. Settings includes
                  a control to reset them.
                </Bullet>
                <Bullet color={ink}>
                  Sound choices. Whether sound effects and background music are switched on or off.
                </Bullet>
                <Bullet color={ink}>
                  Gallery. When Save is tapped on a coloring page, the app keeps the picture, the page name, the
                  colors used, and the time it was saved. On a phone or tablet the picture file is stored in
                  private app storage. On the website the picture is stored in browser local storage with
                  the gallery entry. A picture can be deleted from My Gallery.
                </Bullet>
                <Text style={[styles.body, { color: ink }]}>
                  Doodles on the Free Drawing screen, and fills on a color-by-number page, stay on that screen while
                  it is open. They are not written to the gallery.
                </Text>
                <Text style={[styles.body, { color: ink }]}>
                  The app does not ask for a name, email address, phone number, age, contacts, or location,
                  and it does not read photos that are already on the device.
                </Text>
              </Section>

              <Section title="How long information is kept" color={heading}>
                <Text style={[styles.body, { color: ink }]}>
                  Drawings, rewards, and settings are not uploaded, so we do not keep a copy on a server. They stay
                  on the device or in the browser until you remove them:
                </Text>
                <Bullet color={ink}>Delete one drawing in My Gallery.</Bullet>
                <Bullet color={ink}>Reset stars and coins in Settings.</Bullet>
                <Bullet color={ink}>Remove an unfinished coloring page from the home screen.</Bullet>
                <Bullet color={ink}>
                  Uninstall the app, or clear saved site data for this website in the browser, to remove
                  everything stored locally.
                </Bullet>
                <Text style={[styles.body, { color: ink }]}>
                  A picture saved into the device photo library stays there under your photo app until you delete
                  it. That copy is on your device, not on our servers.
                </Text>
              </Section>

              <Section title="Photo library, sound, and sharing" color={heading}>
                <Text style={[styles.body, { color: ink }]}>
                  On the mobile app, saving or downloading a picture can ask permission to add that new picture to
                  the photo library. The permission is for saving artwork. The app writes the picture just made. It
                  does not browse the photos already on the device. If permission is declined, the picture is not
                  added to the photo library. It can still remain in My Gallery inside the app.
                </Text>
                <Text style={[styles.body, { color: ink }]}>
                  The app does not ask for camera or microphone access. Sound effects and music are audio files
                  included with the app and are played on the device.
                </Text>
                <Text style={[styles.body, { color: ink }]}>
                  Share opens the device share sheet and passes the picture to the app you pick, such as a messages
                  app. Tech Webster does not receive that picture.
                </Text>
              </Section>

              <Section title="Children's privacy" color={heading}>
                <Text style={[styles.body, { color: ink }]}>
                  MagicCrayon is directed at children. This section is written to meet COPPA, the US
                  Children&apos;s Online Privacy Protection Act, and the Google Play Families policy.
                </Text>
                <Bullet color={ink}>We do not require an account.</Bullet>
                <Bullet color={ink}>We do not ask children for personal information.</Bullet>
                <Bullet color={ink}>We do not show advertisements.</Bullet>
                <Bullet color={ink}>
                  We do not use activity in the app to build a profile or to choose ads.
                </Bullet>
                <Bullet color={ink}>
                  Drawings, colors, stars, coins, and sound settings stay on the device or in the browser.
                </Bullet>
                <Bullet color={ink}>
                  A parent can delete a drawing, reset rewards, or clear all local data as described above.
                </Bullet>
                <Bullet color={ink}>A picture is shared only when someone taps Share and picks an app.</Bullet>
                <Text style={[styles.body, { color: ink }]}>
                  We do not knowingly collect personal information from children. If you believe a child has sent
                  personal information to us, email {CONTACT_EMAIL} and we will delete it.
                </Text>
              </Section>

              <Section title="Third-party services" color={heading}>
                <Text style={[styles.body, { color: ink }]}>
                  The app does not include advertising, analytics, or crash-reporting tools, and it does not send
                  information about children to a service like that.
                </Text>
                <Bullet color={ink}>
                  Website hosting. This website is hosted by Vercel. Opening a page means Vercel receives ordinary
                  connection details needed to deliver it, such as IP address, browser type, and the page address.
                  We do not use that information to identify a child. Vercel describes its practices at
                  vercel.com/legal/privacy-policy.
                </Bullet>
                <Bullet color={ink}>
                  App stores. Installing the mobile app from Google Play or the Apple App Store is handled by that
                  store under its own privacy policy. The app does not send the store drawings, rewards, or
                  settings.
                </Bullet>
                <Bullet color={ink}>
                  Docs link. On a wide screen the tab bar has a Docs link that opens the public Expo
                  documentation at docs.expo.dev in the browser. The link does not include drawings or settings.
                  That website has its own privacy policy.
                </Bullet>
              </Section>

              <Section title="Your choices" color={heading}>
                <Text style={[styles.body, { color: ink }]}>
                  Saved drawings are visible in My Gallery. Stars and coins are visible in the app. You can delete
                  drawings, reset rewards, and turn sound and music off in Settings. Uninstalling the app, or
                  clearing site data for this website, removes the information stored locally.
                </Text>
                <Text style={[styles.body, { color: ink }]}>We do not sell personal information.</Text>
                <Text style={[styles.body, { color: ink }]}>
                  To ask a question or make a request about this policy, email {CONTACT_EMAIL}. A parent may write
                  to us about how a child uses the app.
                </Text>
              </Section>

              <Section title="Changes" color={heading}>
                <Text style={[styles.body, { color: ink }]}>
                  If this policy changes, the new version will be posted on this page and the effective date at the
                  top will be updated.
                </Text>
              </Section>

              <Section title="Contact" color={heading}>
                <Text style={[styles.body, { color: ink }]}>Tech Webster</Text>
                <Text style={[styles.body, { color: ink }]}>Bhubaneswar, Odisha, India</Text>
                <Text style={[styles.body, { color: ink }]}>
                  Website:{' '}
                  <Text style={styles.link} onPress={() => Linking.openURL(WEBSITE)}>
                    {WEBSITE}
                  </Text>
                </Text>
                <Text style={[styles.body, { color: ink }]} selectable>
                  Email:{' '}
                  <Text style={styles.link} onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)}>
                    {CONTACT_EMAIL}
                  </Text>
                </Text>
              </Section>
            </View>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

function Section({ title, color, children }: { title: string; color: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.sectionTitle, { color }]}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function Bullet({ color, children }: { color: string; children: ReactNode }) {
  return (
    <View style={styles.bulletRow}>
      <Text style={[styles.bulletMark, { color }]}>•</Text>
      <Text style={[styles.body, styles.bulletText, { color }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: 16 },
  column: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: 14 },
  backBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: '#FFF3D6',
    borderWidth: 1.5,
    borderColor: '#F0BE4F',
  },
  backText: { color: '#4A3F8F', fontWeight: '800', fontSize: 16 },
  card: {
    borderRadius: Radius.lg,
    padding: 20,
    gap: 14,
    borderWidth: 2,
    borderColor: '#E7E2F7',
    ...StickerShadow,
  },
  title: { fontSize: 28, fontWeight: '800', lineHeight: 34 },
  kicker: { fontSize: 15, fontWeight: '700', marginTop: -6 },
  effective: { fontSize: 16, fontWeight: '800' },
  section: { gap: 8, marginTop: 6 },
  sectionTitle: { fontSize: 18, fontWeight: '800', lineHeight: 24 },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  link: { color: Brand.sky, fontWeight: '700', textDecorationLine: 'underline' },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  bulletMark: { fontSize: 16, lineHeight: 24, fontWeight: '800' },
  bulletText: { flex: 1 },
});
