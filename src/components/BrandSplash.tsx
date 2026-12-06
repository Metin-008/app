import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';

export function BrandSplash({ onFinish }: { onFinish: () => void }) {
  const entrance = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const exit = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulseLoop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 950, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 950, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]));
    Animated.parallel([
      Animated.spring(entrance, { toValue: 1, speed: 11, bounciness: 7, useNativeDriver: true }),
      Animated.timing(progress, { toValue: 1, duration: 1900, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
    pulseLoop.start();

    const timer = setTimeout(() => {
      Animated.timing(exit, { toValue: 0, duration: 320, easing: Easing.in(Easing.quad), useNativeDriver: true })
        .start(({ finished }) => finished && onFinish());
    }, 2050);
    return () => { clearTimeout(timer); pulseLoop.stop(); };
  }, [entrance, exit, onFinish, progress, pulse]);

  const contentY = entrance.interpolate({ inputRange: [0, 1], outputRange: [22, 0] });
  const contentScale = entrance.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] });
  const haloScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  const haloOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.32, 0.1] });
  const width = progress.interpolate({ inputRange: [0, 1], outputRange: ['5%', '100%'] });

  return <Animated.View style={[styles.page, { opacity: exit }]}>
    <View style={[styles.orb, styles.orbTop]} />
    <View style={[styles.orb, styles.orbBottom]} />
    <View style={styles.grid}>{Array.from({ length: 18 }).map((_, index) => <View key={index} style={styles.gridDot} />)}</View>

    <Animated.View style={[styles.content, { opacity: entrance, transform: [{ translateY: contentY }, { scale: contentScale }] }]}>
      <View style={styles.logoStage}>
        <Animated.View style={[styles.halo, { opacity: haloOpacity, transform: [{ scale: haloScale }] }]} />
        <View style={styles.logoCard}><Image source={require('../../assets/clinic-logo.png')} style={styles.logo} /></View>
        <View style={styles.liveBadge}><Ionicons name="pulse" size={15} color="#087A75" /></View>
      </View>
      <View style={styles.brandRow}><Text style={styles.name}>Klinika</Text><View style={styles.plus}><Text style={styles.plusText}>+</Text></View></View>
      <Text style={styles.tagline}>Sağlamlığınız üçün ağıllı qayğı</Text>
      <View style={styles.trustRow}>
        <View style={styles.trustItem}><Ionicons name="shield-checkmark" size={13} color="#A5DCD4" /><Text style={styles.trustText}>Təhlükəsiz</Text></View>
        <View style={styles.divider} />
        <View style={styles.trustItem}><Ionicons name="heart" size={13} color="#A5DCD4" /><Text style={styles.trustText}>Etibarlı</Text></View>
        <View style={styles.divider} />
        <View style={styles.trustItem}><Ionicons name="flash" size={13} color="#A5DCD4" /><Text style={styles.trustText}>Sürətli</Text></View>
      </View>
    </Animated.View>

    <View style={styles.loadingArea}>
      <View style={styles.track}><Animated.View style={[styles.progress, { width }]} /></View>
      <Text style={styles.loadingText}>SİZİN ÜÇÜN HAZIRLANIR</Text>
    </View>
  </Animated.View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#075C58', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  orb: { position: 'absolute', borderRadius: 999, backgroundColor: '#0D7B75' },
  orbTop: { width: 310, height: 310, top: -145, right: -120, opacity: .7 },
  orbBottom: { width: 380, height: 380, bottom: -230, left: -170, opacity: .54 },
  grid: { position: 'absolute', top: 74, left: 32, width: 90, flexDirection: 'row', flexWrap: 'wrap', gap: 12, opacity: .18 },
  gridDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: '#D8FFF8' },
  content: { alignItems: 'center', paddingHorizontal: 24 },
  logoStage: { width: 150, height: 150, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 148, height: 148, borderRadius: 74, borderWidth: 1, borderColor: '#BDEBE4', backgroundColor: 'rgba(255,255,255,.08)' },
  logoCard: { width: 112, height: 112, borderRadius: 34, padding: 7, backgroundColor: '#FFFFFF', shadowColor: '#003E3A', shadowOpacity: .3, shadowRadius: 24, shadowOffset: { width: 0, height: 13 }, elevation: 16 },
  logo: { width: '100%', height: '100%', borderRadius: 27 },
  liveBadge: { position: 'absolute', right: 13, bottom: 18, width: 35, height: 35, borderRadius: 18, backgroundColor: '#E7FAF6', borderWidth: 4, borderColor: '#075C58', alignItems: 'center', justifyContent: 'center' },
  brandRow: { marginTop: 21, flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { color: '#FFFFFF', fontSize: 37, fontWeight: '900', letterSpacing: -1.4 },
  plus: { width: 22, height: 22, borderRadius: 7, backgroundColor: '#8EE1BD', alignItems: 'center', justifyContent: 'center' },
  plusText: { color: '#075954', fontSize: 18, lineHeight: 21, fontWeight: '900' },
  tagline: { color: '#C9E9E4', fontSize: 14, marginTop: 8, letterSpacing: .1 },
  trustRow: { flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 26, backgroundColor: 'rgba(255,255,255,.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,.1)', borderRadius: 99, paddingHorizontal: 14, paddingVertical: 9 },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  trustText: { color: '#D8F0EC', fontSize: 9.5, fontWeight: '700' },
  divider: { width: 1, height: 12, backgroundColor: 'rgba(255,255,255,.16)' },
  loadingArea: { position: 'absolute', bottom: 54, alignItems: 'center' },
  track: { width: 122, height: 4, borderRadius: 3, backgroundColor: 'rgba(255,255,255,.14)', overflow: 'hidden' },
  progress: { height: 4, borderRadius: 3, backgroundColor: '#8EE1BD' },
  loadingText: { color: '#91C6BE', fontSize: 8, fontWeight: '800', letterSpacing: 1.35, marginTop: 12 },
});
