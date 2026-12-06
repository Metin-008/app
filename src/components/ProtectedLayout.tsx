import { Redirect, Slot } from 'expo-router';
import { PropsWithChildren, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/models';
import { loadAdminSettings } from '../lib/admin-settings';
import { registerPushToken } from '../lib/push-notifications';

export function ProtectedLayout({ role, children }: PropsWithChildren<{ role: UserRole }>) {
  const { user, profile, loading } = useAuth();
  const [checkingSystem,setCheckingSystem]=useState(role!=='admin');
  const [maintenance,setMaintenance]=useState(false);
  useEffect(()=>{if(role==='admin'||!user){setCheckingSystem(false);return}loadAdminSettings().then(value=>setMaintenance(value.maintenanceMode)).catch(()=>setMaintenance(false)).finally(()=>setCheckingSystem(false))},[role,user]);
  useEffect(()=>{if(user)registerPushToken().catch(()=>{})},[user]);
  if (loading||checkingSystem) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color="#087e8b" /></View>;
  if (!user || !profile) return <Redirect href="/(auth)/role-select" />;
  if (profile.status === 'blocked') return <Redirect href="/(auth)/blocked" />;
  if (profile.role === 'doctor' && profile.status === 'pending') return <Redirect href="/(auth)/pending" />;
  if (profile.role !== role) return <Redirect href="/" />;
  if (maintenance&&role!=='admin') return <Redirect href="/(auth)/maintenance" />;
  return children ?? <Slot />;
}
