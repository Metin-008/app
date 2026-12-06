import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { AppHeader } from '../../src/components/AppHeader';
import { AppPage } from '../../src/components/AppPage';
import { FormField, FormSection } from '../../src/components/ProfileForm';
import { PrimaryButton } from '../../src/components/Ui';
import { getFirebaseServices, isFirebaseConfigured } from '../../src/lib/firebase';
import { colors } from '../../src/theme';

export default function ChangePassword(){const[current,setCurrent]=useState(''),[next,setNext]=useState(''),[confirm,setConfirm]=useState(''),[saving,setSaving]=useState(false);const save=async()=>{if(next.length<8)return Alert.alert('Şifrə zəifdir','Yeni şifrə ən azı 8 simvol olmalıdır.');if(next!==confirm)return Alert.alert('Şifrələr uyğun deyil','Yeni şifrəni hər iki sahədə eyni yazın.');if(!isFirebaseConfigured)return Alert.alert('Demo rejimi','Real şifrə dəyişikliyi Firebase aktiv olduqda işləyir.');const{auth}=getFirebaseServices(),user=auth.currentUser;if(!user?.email)return Alert.alert('Hesab tapılmadı','Yenidən giriş edin.');setSaving(true);try{await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,current));await updatePassword(user,next);setCurrent('');setNext('');setConfirm('');Alert.alert('Şifrə yeniləndi','Yeni şifrəniz aktivdir.')}catch{Alert.alert('Şifrə dəyişmədi','Cari şifrə yanlışdır və ya əməliyyat tamamlanmadı.')}finally{setSaving(false)}};return <AppPage><AppHeader title="Şifrəni dəyiş" subtitle="Hesab təhlükəsizliyi" back/><Text style={s.info}>Şifrənizi heç kimlə paylaşmayın. Ən azı 8 simvol, hərf və rəqəm kombinasiyası istifadə edin.</Text><FormSection title="Şifrə məlumatları"><FormField label="Cari şifrə" value={current} onChangeText={setCurrent} secureTextEntry/><FormField label="Yeni şifrə" value={next} onChangeText={setNext} secureTextEntry/><FormField label="Yeni şifrəni təkrarla" value={confirm} onChangeText={setConfirm} secureTextEntry/></FormSection><PrimaryButton title={saving?'Yenilənir...':'Şifrəni yenilə'} onPress={save} disabled={saving}/></AppPage>}
const s=StyleSheet.create({info:{backgroundColor:colors.primarySoft,borderRadius:15,padding:13,fontSize:10.5,lineHeight:17,color:colors.primaryDark}});
