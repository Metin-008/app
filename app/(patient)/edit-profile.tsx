import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { AppHeader } from '../../src/components/AppHeader';
import { AppPage } from '../../src/components/AppPage';
import { ChoiceField, DateField, FormField, FormSection, PhoneField, ProfileCompletion } from '../../src/components/ProfileForm';
import { PrimaryButton } from '../../src/components/Ui';
import { defaultPatientProfile, loadPatientProfile, savePatientProfile } from '../../src/lib/patient-profile';
import { useAuth } from '../../src/context/AuthContext';
import { isValidEmail } from '../../src/lib/input-format';

export default function EditProfile() {
  const auth=useAuth();
  const [data, setData] = useState(defaultPatientProfile);
  const [saving, setSaving] = useState(false);
  useEffect(() => { loadPatientProfile().then(setData); }, []);
  const set = (key: keyof typeof data, value: string) => setData(x => ({ ...x, [key]: value }));
  const validEmail=isValidEmail(data.email);
  const phoneDigits=(value:string)=>{const digits=value.replace(/\D/g,'');return digits.startsWith('994')?digits.slice(3):digits};
  const validPhone=phoneDigits(data.phone).length===9,validEmergencyPhone=phoneDigits(data.emergencyPhone).length===9;
  const validBirth=/^(0[1-9]|[12]\d|3[01])\.(0[1-9]|1[0-2])\.(19|20)\d{2}$/.test(data.birthDate.trim());
  const required=[data.fullName,validBirth?data.birthDate:'',data.gender,validPhone?data.phone:'',validEmail?data.email:'',data.emergencyContact,validEmergencyPhone?data.emergencyPhone:'',data.bloodType,data.height,data.weight];
  const completion=Math.round(required.filter(x=>x.trim()).length/required.length*100);
  async function save() {
    if(!data.fullName.trim()||data.fullName.trim().split(/\s+/).length<2)return Alert.alert('Ad və soyadı yazın','Ad və soyad tam şəkildə daxil edilməlidir.');
    if(!data.birthDate.trim()||!data.gender.trim()||!data.emergencyContact.trim())return Alert.alert('Məcburi sahələri doldurun','Ulduzla işarələnmiş bütün sahələr tələb olunur.');
    if(!validBirth)return Alert.alert('Doğum tarixini yoxlayın','Tarixi GG.AA.İİİİ formatında yazın. Məsələn: 14.05.2008');
    if(phoneDigits(data.phone).length===0)return Alert.alert('Telefon nömrəsini daxil edin','+994-dən sonra mobil nömrənin 9 rəqəmini yazın.');
    if(!validPhone)return Alert.alert('Telefon nömrəsi natamamdır','+994-dən sonra 9 rəqəm tam yazılmalıdır.');
    if(phoneDigits(data.emergencyPhone).length===0)return Alert.alert('Təcili əlaqə nömrəsini daxil edin','Yaxın şəxsin telefon nömrəsini yazın.');
    if(!validEmergencyPhone)return Alert.alert('Təcili əlaqə nömrəsi natamamdır','+994-dən sonra 9 rəqəm tam yazılmalıdır.');
    if(!validEmail)return Alert.alert('E-poçtu yoxlayın','Məsələn: ad@example.com formatında düzgün e-poçt ünvanı yazın.');
    setSaving(true); await savePatientProfile(data); await auth.refreshProfile(); setSaving(false); Alert.alert('Yadda saxlanıldı', 'Şəxsi məlumatlarınız yeniləndi.', [{ text: 'Oldu', onPress: () => router.back() }]);
  }
  return <AppPage><AppHeader title="Şəxsi məlumatlar" subtitle="Əlaqə və əsas profil məlumatları" back />
    <ProfileCompletion value={completion}/>
    <FormSection title="Əsas məlumatlar"><FormField required label="Ad və soyad" value={data.fullName} onChangeText={v=>set('fullName',v)} autoCapitalize="words" error={data.fullName.length>0&&data.fullName.trim().split(/\s+/).length<2?'Ad və soyadı tam yazın':undefined}/><DateField required label="Doğum tarixi" value={data.birthDate} onChange={v=>set('birthDate',v)}/><ChoiceField required label="Cins" value={data.gender} options={['Kişi','Qadın']} onChange={v=>set('gender',v)}/></FormSection>
    <FormSection title="Əlaqə"><PhoneField required label="Telefon" value={data.phone} onChange={v=>set('phone',v)}/><FormField required label="E-poçt" value={data.email} editable={false} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} hint="E-poçt təsdiqlənmiş hesab ünvanıdır."/><FormField label="Yaşayış ünvanı" value={data.address} onChangeText={v=>set('address',v)} multiline autoCapitalize="sentences" hint="Könüllü sahə"/></FormSection>
    <FormSection title="Təcili əlaqə"><FormField required label="Yaxın şəxsin adı" value={data.emergencyContact} onChangeText={v=>set('emergencyContact',v)} autoCapitalize="words"/><PhoneField required label="Telefon nömrəsi" value={data.emergencyPhone} onChange={v=>set('emergencyPhone',v)}/></FormSection>
    <PrimaryButton title={saving ? 'Yadda saxlanılır...' : 'Dəyişiklikləri yadda saxla'} onPress={save} disabled={saving} />
  </AppPage>;
}
