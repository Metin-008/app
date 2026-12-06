import { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export function Card({ children }: PropsWithChildren) { return <View style={styles.card}>{children}</View>; }
export function SectionTitle({ children, action }: PropsWithChildren<{ action?: string }>) { return <View style={styles.sectionRow}><Text style={styles.sectionTitle}>{children}</Text>{action && <Text style={styles.action}>{action}</Text>}</View>; }
export function Badge({ children, tone = 'primary' }: PropsWithChildren<{ tone?: 'primary' | 'success' | 'warning' | 'danger' }>) { return <View style={[styles.badge, styles[`${tone}Badge`]]}><Text style={[styles.badgeText, styles[`${tone}Text`]]}>{children}</Text></View>; }
export function PrimaryButton({ title, onPress, disabled = false }: { title: string; onPress?: () => void; disabled?: boolean }) { return <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, (pressed || disabled) && { opacity: 0.6 }]}><Text style={styles.buttonText}>{title}</Text></Pressable>; }
export function EmptyState({ icon, title, text }: { icon: string; title: string; text: string }) { return <View style={styles.empty}><Text style={styles.emptyIcon}>{icon}</Text><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyText}>{text}</Text></View>; }

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 18, padding: 18, borderWidth: 1, borderColor: colors.border, gap: 8 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  sectionTitle: { color: colors.text, fontSize: 19, fontWeight: '700' },
  action: { color: colors.primary, fontSize: 14, fontWeight: '600' },
  badge: { alignSelf: 'flex-start', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  primaryBadge: { backgroundColor: colors.primarySoft }, primaryText: { color: colors.primaryDark },
  successBadge: { backgroundColor: '#E8F6EF' }, successText: { color: colors.success },
  warningBadge: { backgroundColor: '#FFF4DF' }, warningText: { color: colors.warning },
  dangerBadge: { backgroundColor: '#FEECEB' }, dangerText: { color: colors.danger },
  button: { backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 44, paddingHorizontal: 24 },
  emptyIcon: { fontSize: 42, marginBottom: 12 }, emptyTitle: { color: colors.text, fontSize: 19, fontWeight: '700' },
  emptyText: { color: colors.muted, textAlign: 'center', lineHeight: 21, marginTop: 6 },
});
