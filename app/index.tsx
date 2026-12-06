import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../src/context/AuthContext';
import { useEffect,useState } from 'react';
import { loadAdminSettings } from '../src/lib/admin-settings';

export default function Index() {
  const { user, profile, loading } = useAuth();
  const[checking,setChecking]=useState(true),[maintenance,setMaintenance]=useState(false);
  useEffect(()=>{if(!user){setChecking(false);return}loadAdminSettings().then(x=>setMaintenance(x.maintenanceMode)).catch(()=>setMaintenance(false)).finally(()=>setChecking(false))},[user]);
  if (loading||checking) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color="#087e8b" /></View>;
  if (!user || !profile) return <Redirect href="/(auth)/role-select" />;
  if (profile.status === 'blocked') return <Redirect href="/(auth)/blocked" />;
  if (profile.role === 'doctor' && profile.status === 'pending') return <Redirect href="/(auth)/pending" />;
  if (maintenance&&profile.role!=='admin') return <Redirect href="/(auth)/maintenance" />;
  if (profile.role === 'patient') return <Redirect href="/(patient)/home" />;
  if (profile.role === 'doctor') return <Redirect href="/(doctor)/dashboard" />;
  return <Redirect href="/(admin)/overview" />;
}
