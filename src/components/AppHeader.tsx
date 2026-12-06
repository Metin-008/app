import { router } from 'expo-router';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { DoctorAccountMenu, PatientAccountMenu } from './DoctorAccountMenu';
import { ReportExportActions } from './ReportExportActions';

export function AppHeader({ title, subtitle, back = false, profileHref, doctorAccount = false, action }: { title: string; subtitle?: string; back?: boolean; profileHref?: string; doctorAccount?: boolean; action?:ReactNode }) {
  return <View style={styles.header}>
    {back && <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable>}
    <View style={styles.copy}><Text style={styles.title}>{title}</Text>{subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}</View>
    {action??(title==='Hesabatlar'?<ReportExportActions/>:doctorAccount ? <DoctorAccountMenu /> : profileHref ? <PatientAccountMenu /> : null)}
  </View>;
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  copy: { flex: 1 },
  title: { color: colors.text, fontSize: 27, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: 4 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.primary, fontWeight: '800', fontSize: 17 },
  avatarPressed: { opacity: .65, transform: [{ scale: .94 }] },
  back: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 30, color: colors.text, lineHeight: 32 },
});
