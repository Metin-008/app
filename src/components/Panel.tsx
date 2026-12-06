import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Screen, styles } from './Screen';

export function Panel({ title, sections }: { title: string; sections: string[] }) {
  const { profile, logout } = useAuth();
  async function leave() { await logout(); router.replace('/(auth)/role-select'); }
  return <Screen title={title} description="Panelin ilkin strukturu. Funksiyalar növbəti mərhələlərdə əlavə ediləcək.">
    {profile && <Text style={styles.notice}>Xoş gəldiniz, {profile.fullName}</Text>}
    {sections.map(section => <View style={styles.card} key={section}><Text style={styles.cardTitle}>{section}</Text><Text style={styles.cardText}>Hazırlanır</Text></View>)}
    <Pressable onPress={leave} style={styles.button}><Text style={styles.buttonText}>Çıxış et</Text></Pressable>
  </Screen>;
}
