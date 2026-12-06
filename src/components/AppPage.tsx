import { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { reportNavigationScroll } from '../lib/nav-bar-motion';
import { colors } from '../theme';

export function AppPage({ children }: PropsWithChildren) {
  return <SafeAreaView style={styles.safe} edges={['top']}><ScrollView scrollEventThrottle={16} onScroll={event=>reportNavigationScroll(event.nativeEvent.contentOffset.y)} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">{children}</ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: 20, paddingBottom: 110, gap: 16 },
});
