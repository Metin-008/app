import { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function Screen({ title, description, children }: PropsWithChildren<{ title: string; description: string }>) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brand}><Text style={styles.brandText}>+ Klinika</Text></View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f4f8f8' },
  content: { padding: 24, gap: 16, width: '100%', maxWidth: 600, alignSelf: 'center' },
  brand: { marginTop: 20, marginBottom: 28 },
  brandText: { color: '#087e8b', fontSize: 24, fontWeight: '800' },
  title: { color: '#16343b', fontSize: 30, fontWeight: '700' },
  description: { color: '#566e75', fontSize: 16, lineHeight: 25, marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 22, borderWidth: 1, borderColor: '#dbe8e9', gap: 8 },
  cardTitle: { fontSize: 20, fontWeight: '600', color: '#16343b' },
  cardText: { fontSize: 15, color: '#566e75', lineHeight: 23 },
  link: { color: '#087e8b', fontWeight: '600', fontSize: 16, paddingVertical: 12 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbdcde', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, color: '#16343b' },
  button: { backgroundColor: '#087e8b', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 4 },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  error: { color: '#b42318', backgroundColor: '#fef3f2', padding: 12, borderRadius: 12, lineHeight: 20 },
  notice: { color: '#365b63', backgroundColor: '#e8f4f4', padding: 14, borderRadius: 12, lineHeight: 21 },
  label: { color: '#294c54', fontSize: 14, fontWeight: '600', marginBottom: -8 },
});
