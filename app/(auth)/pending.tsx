import { router } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { Screen, styles } from '../../src/components/Screen';
import { useAuth } from '../../src/context/AuthContext';

export default function Pending() {
  const { logout } = useAuth();
  async function leave() { await logout(); router.replace('/(auth)/role-select'); }
  return <Screen title="Təsdiq gözlənilir" description="Həkim hesabınız yaradıldı. Admin məlumatlarınızı yoxladıqdan sonra panelə giriş açılacaq.">
    <Text style={styles.notice}>Təsdiqdən sonra hesabınıza yenidən daxil ola bilərsiniz.</Text>
    <Pressable onPress={leave} style={styles.button}><Text style={styles.buttonText}>Çıxış et</Text></Pressable>
  </Screen>;
}
