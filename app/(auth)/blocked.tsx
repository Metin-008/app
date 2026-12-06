import { router } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { Screen, styles } from '../../src/components/Screen';
import { useAuth } from '../../src/context/AuthContext';

export default function Blocked() {
  const { logout } = useAuth();
  async function leave() { await logout(); router.replace('/(auth)/role-select'); }
  return <Screen title="Giriş məhdudlaşdırılıb" description="Bu hesab bloklanıb. Klinika administratoru ilə əlaqə saxlayın.">
    <Pressable onPress={leave} style={styles.button}><Text style={styles.buttonText}>Çıxış et</Text></Pressable>
  </Screen>;
}
