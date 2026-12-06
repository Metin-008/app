import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../src/context/AuthContext';
import { useState } from 'react';
import { BrandSplash } from '../src/components/BrandSplash';

export default function RootLayout() {
  const [showBrandSplash, setShowBrandSplash] = useState(true);
  const [fontsLoaded, fontError] = useFonts(Ionicons.font);
  if (!fontsLoaded && !fontError) return null;
  if (showBrandSplash) return <BrandSplash onFinish={() => setShowBrandSplash(false)} />;
  return <SafeAreaProvider><AuthProvider><StatusBar style="dark" /><Stack screenOptions={{ headerShown: false }} /></AuthProvider></SafeAreaProvider>;
}
