import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '../../src/components/AppHeader';
import { AppPage } from '../../src/components/AppPage';
import { Badge } from '../../src/components/Ui';
import { defaultPatientProfile, loadPatientProfile, LocalPatientProfile } from '../../src/lib/patient-profile';
import { colors } from '../../src/theme';
import { useAuth } from '../../src/context/AuthContext';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const menu: { title: string; subtitle: string; icon: IconName; color: string; route: string }[] = [
  { title: 'Şəxsi məlumatlar', subtitle: 'Ad, telefon, ünvan və təcili əlaqə', icon: 'person-outline', color: '#E6F4F1', route: '/(patient)/edit-profile' },
  { title: 'Tibbi məlumatlar', subtitle: 'Qan qrupu, allergiya və xəstəliklər', icon: 'medical-outline', color: '#FBEDEA', route: '/(patient)/medical-profile' },
  { title: 'Dərmanlarım', subtitle: 'Doza, saat və qəbul xatırlatmaları', icon: 'medkit-outline', color: '#EAF6F1', route: '/(patient)/medications' },
  { title: 'Tibbi sənədlər', subtitle: 'Analiz, resept və həkim rəyləri', icon: 'folder-open-outline', color: '#EAF0FA', route: '/(patient)/documents' },
  { title: 'Ödənişlər və qəbzlər', subtitle: 'Əməliyyat tarixçəsi və elektron qəbzlər', icon: 'wallet-outline', color: '#F4EEFA', route: '/(patient)/payments' },
  { title: 'Sığorta məlumatları', subtitle: 'Polis və etibarlılıq müddəti', icon: 'shield-checkmark-outline', color: '#EAF0FA', route: '/(patient)/insurance' },
  { title: 'Bildiriş seçimləri', subtitle: 'Qəbul və analiz xatırlatmaları', icon: 'notifications-outline', color: '#FFF3DF', route: '/(patient)/notification-settings' },
  { title: 'Təhlükəsizlik', subtitle: 'Şifrə və cihaz təhlükəsizliyi', icon: 'lock-closed-outline', color: '#EEEAF8', route: '/(patient)/security' },
  { title: 'Məxfilik və icazələr', subtitle: 'Tibbi məlumatlara giriş nəzarəti', icon: 'finger-print-outline', color: '#EAF5F3', route: '/(patient)/privacy' },
  { title: 'Kömək və dəstək', subtitle: 'Tez-tez verilən suallar və əlaqə', icon: 'help-circle-outline', color: '#E8F4FA', route: '/(patient)/help' },
];

export default function PatientProfile() {
  const auth=useAuth();
  const [profile, setProfile] = useState<LocalPatientProfile>(()=>({...defaultPatientProfile,fullName:auth.profile?.fullName??'',email:auth.profile?.email??auth.user?.email??'',phone:auth.profile?.phone??''}));
  useFocusEffect(useCallback(() => { loadPatientProfile().then(setProfile); }, []));
  const validEmail=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(profile.email.trim());
  const required=[profile.fullName,profile.birthDate,profile.gender,profile.phone,validEmail?profile.email:'',profile.emergencyContact,profile.emergencyPhone,profile.bloodType,profile.height,profile.weight];
  const completion=Math.round(required.filter(x=>x.trim()).length/required.length*100);
  const logout = () => Alert.alert('Hesabdan çıxış', 'Pasiyent hesabından çıxmaq istədiyinizə əminsiniz?', [
    { text: 'Ləğv et', style: 'cancel' },
    { text: 'Çıxış et', style: 'destructive', onPress: async () => {if(auth.user)await auth.logout();router.replace('/(auth)/role-select');} },
  ]);

  return <AppPage><AppHeader title="Profilim" subtitle="Sağlamlıq məlumatlarınız bir yerdə" />
    <View style={s.hero}><View style={s.avatar}><Text style={s.avatarText}>{profile.fullName.split(' ').map(x => x[0]).join('').slice(0, 2)}</Text><View style={s.verified}><Ionicons name="checkmark" size={11} color="#fff" /></View></View><View style={s.heroCopy}><Text style={s.name}>{profile.fullName}</Text><Text style={s.phone}>{profile.phone}</Text><View style={s.badges}><Badge tone="success">Təsdiqlənmiş profil</Badge><Badge>{profile.bloodType}</Badge></View></View><Pressable onPress={() => router.push('/(patient)/edit-profile')} style={s.edit}><Ionicons name="pencil-outline" size={18} color={colors.primary} /></Pressable></View>
    <View style={s.healthCard}><View style={s.healthItem}><Ionicons name="water-outline" size={20} color="#EE8881" /><Text style={s.healthValue}>{profile.bloodType}</Text><Text style={s.healthLabel}>Qan qrupu</Text></View><View style={s.separator} /><View style={s.healthItem}><Ionicons name="resize-outline" size={20} color="#8DD0C7" /><Text style={s.healthValue}>{profile.height} sm</Text><Text style={s.healthLabel}>Boy</Text></View><View style={s.separator} /><View style={s.healthItem}><Ionicons name="scale-outline" size={20} color="#8EB1E8" /><Text style={s.healthValue}>{profile.weight} kq</Text><Text style={s.healthLabel}>Çəki</Text></View></View>
    <View style={s.completion}><View style={s.completionHead}><View><Text style={s.completionTitle}>Profilin tamamlanması</Text><Text style={s.completionText}>{completion===100?'Bütün vacib məlumatlar əlavə edilib.':'Vacib məlumatları tamamlayaraq həkimə kömək edin.'}</Text></View><Text style={s.completionValue}>{completion}%</Text></View><View style={s.progress}><View style={[s.progressFill,{width:`${completion}%`}]}/></View></View>
    <Text style={s.sectionTitle}>Hesab və sağlamlıq</Text>
    <View style={s.menu}>{menu.map((item, index) => <Pressable key={item.title} onPress={() => router.push(item.route as never)} style={({ pressed }) => [s.row, pressed && s.pressed, index < menu.length - 1 && s.rowBorder]}><View style={[s.menuIcon, { backgroundColor: item.color }]}><Ionicons name={item.icon} size={21} color={colors.primaryDark} /></View><View style={s.rowCopy}><Text style={s.rowTitle}>{item.title}</Text><Text style={s.rowSubtitle}>{item.subtitle}</Text></View><Ionicons name="chevron-forward" size={19} color="#9AABA8" /></Pressable>)}</View>
    <View style={s.info}><Ionicons name="shield-checkmark" size={20} color={colors.primary} /><Text style={s.infoText}>Tibbi məlumatlarınız məxfi saxlanılır və yalnız icazə verdiyiniz tibb işçiləri tərəfindən görünür.</Text></View>
    <Pressable onPress={logout} style={s.logout}><Ionicons name="log-out-outline" size={20} color={colors.danger} /><Text style={s.logoutText}>Hesabdan çıxış</Text></Pressable><Text style={s.version}>Klinika v1.0.0</Text>
  </AppPage>;
}

const s = StyleSheet.create({
  hero:{flexDirection:'row',alignItems:'center',gap:14,backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:23,padding:17},avatar:{width:66,height:66,borderRadius:22,backgroundColor:colors.primary,alignItems:'center',justifyContent:'center'},avatarText:{color:'#fff',fontSize:21,fontWeight:'800'},verified:{position:'absolute',right:-3,bottom:-3,width:20,height:20,borderRadius:10,backgroundColor:'#35A776',borderWidth:2,borderColor:'#fff',alignItems:'center',justifyContent:'center'},heroCopy:{flex:1},name:{fontSize:18,fontWeight:'800',color:colors.text},phone:{fontSize:12,color:colors.muted,marginTop:4},badges:{flexDirection:'row',flexWrap:'wrap',gap:6,marginTop:9},edit:{width:38,height:38,borderRadius:13,backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},
  healthCard:{flexDirection:'row',alignItems:'center',backgroundColor:colors.primaryDark,borderRadius:21,paddingVertical:16},healthItem:{flex:1,alignItems:'center',gap:3},healthValue:{color:'#fff',fontWeight:'800',fontSize:14},healthLabel:{color:'#BFDCD8',fontSize:10},separator:{width:1,height:43,backgroundColor:'rgba(255,255,255,.17)'},sectionTitle:{fontSize:19,fontWeight:'800',color:colors.text,marginTop:4},menu:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:22,overflow:'hidden'},row:{minHeight:76,paddingHorizontal:15,flexDirection:'row',alignItems:'center',gap:12},rowBorder:{borderBottomWidth:1,borderBottomColor:colors.border},pressed:{backgroundColor:'#F4F9F8'},menuIcon:{width:43,height:43,borderRadius:14,alignItems:'center',justifyContent:'center'},rowCopy:{flex:1},rowTitle:{fontSize:14,fontWeight:'700',color:colors.text},rowSubtitle:{fontSize:10.5,color:colors.muted,marginTop:4},info:{flexDirection:'row',gap:10,padding:14,borderRadius:16,backgroundColor:'#EDF7F5'},infoText:{flex:1,color:'#52706C',fontSize:11,lineHeight:17},logout:{height:53,borderRadius:16,borderWidth:1,borderColor:'#F1C6C3',backgroundColor:'#FFF5F4',flexDirection:'row',alignItems:'center',justifyContent:'center',gap:9},logoutText:{color:colors.danger,fontWeight:'700'},version:{textAlign:'center',fontSize:10,color:'#9AABA8'},
  completion:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:17,padding:14},completionHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},completionTitle:{fontSize:12,fontWeight:'800',color:colors.text},completionText:{fontSize:9.5,color:colors.muted,marginTop:3},completionValue:{fontSize:16,fontWeight:'800',color:colors.primary},progress:{height:6,borderRadius:3,backgroundColor:'#DCEBE8',marginTop:11,overflow:'hidden'},progressFill:{height:'100%',borderRadius:3,backgroundColor:colors.primary},
});
