import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';

import { Brand } from '@/constants/kidsTheme';

const HOLD = 5000;
const FADE = 500;

export function AnimatedSplashOverlay() {
  const [visible, setVisible] = useState(true);
  const fade = useMemo(() => new Animated.Value(1), []);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    SplashScreen.hideAsync().then(() => {
      setTimeout(() => {
        Animated.timing(fade, {
          toValue: 0,
          duration: FADE,
          useNativeDriver: false,
        }).start(({ finished }) => {
          if (finished) setVisible(false);
        });
      }, HOLD);
    });
  }, [fade]);

  if (!visible) return null;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[styles.splashOverlay, { opacity: fade }]}>
      <Image style={styles.image} source={require('@/assets/images/icon.png')} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  image: {
    width: 100,
    height: 100,
  },
  splashOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
});
