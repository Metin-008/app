import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '../../src/components/AppHeader';
import { AppPage } from '../../src/components/AppPage';
import { ChoiceField, FormField, FormSection, ProfileCompletion } from '../../src/components/ProfileForm';
import { PrimaryButton } from '../../src/components/Ui';
import { defaultPatientProfile, loadPatientProfile, savePatientProfile } from '../../src/lib/patient-profile';
import { colors } from '../../src/theme';

export default function MedicalProfile() {
  const [data,setData]=useState(defaultPatientProfile); useEffect(()=>{loadPatientProfile().then(setData)},[]);
  const set=(key:keyof typeof data,value:string)=>setData(x=>({...x,[key]:value}));
  const validEmail=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim());
  const required=[data.fullName,data.birthDate,data.gender,data.phone,validEmail?data.email:'',data.emergencyContact,data.emergencyPhone,data.bloodType,data.height,data.weight];
  const completion=Math.round(required.filter(x=>x.trim()).length/required.length*100);
  const save=async()=>{const height=Number(data.height),weight=Number(data.weight);if(!data.bloodType.trim())return Alert.alert('Qan qrupunu yazın','Tibbi kart üçün qan qrupu vacibdir.');if(!height||height<50||height>250)return Alert.alert('Boy məlumatını yoxlayın','Boy santimetrlə düzgün daxil edilməlidir.');if(!weight||weight<10||weight>400)return Alert.alert('Çəki məlumatını yoxlayın','Çəki kiloqramla düzgün daxil edilməlidir.');await savePatientProfile(data);Alert.alert('Tibbi kart yeniləndi','Məlumatlar yadda saxlanıldı.',[{text:'Oldu',onPress:()=>router.back()}])};
  return <AppPage><AppHeader title="Tibbi məlumatlar" subtitle="Həkimlər üçün vacib sağlamlıq məlumatları" back />
    <View style={s.warning}><Text style={s.warningTitle}>Vacib qeyd</Text><Text style={s.warningText}>Dəqiq məlumat yazın. Bu məlumatlar müalicə və təcili yardım zamanı nəzərə alına bilər.</Text></View>
    <ProfileCompletion value={completion}/>
    <FormSection title="Fiziki göstəricilər"><ChoiceField required label="Qan qrupu" value={data.bloodType} options={['A Rh+','A Rh−','B Rh+','B Rh−','AB Rh+','AB Rh−','O Rh+','O Rh−']} onChange={v=>set('bloodType',v)} columns={4}/><FormField required label="Boy (sm)" value={data.height} onChangeText={v=>set('height',v.replace(/\D/g,'').slice(0,3))} keyboardType="number-pad" maxLength={3} placeholder="Məsələn: 175"/><FormField required label="Çəki (kq)" value={data.weight} onChangeText={v=>set('weight',v.replace(/\D/g,'').slice(0,3))} keyboardType="number-pad" maxLength={3} placeholder="Məsələn: 70"/></FormSection>
    <FormSection title="Sağlamlıq tarixçəsi"><FormField label="Allergiyalar" value={data.allergies} onChangeText={v=>set('allergies',v)} multiline placeholder="Yoxdursa, 'Yoxdur' yazın" hint="Könüllü sahə"/><FormField label="Xroniki xəstəliklər" value={data.chronicConditions} onChangeText={v=>set('chronicConditions',v)} multiline hint="Könüllü sahə"/><FormField label="Daimi qəbul edilən dərmanlar" value={data.regularMedicines} onChangeText={v=>set('regularMedicines',v)} multiline hint="Könüllü sahə"/></FormSection>
    <PrimaryButton title="Tibbi kartı yadda saxla" onPress={save} />
  </AppPage>;
}
const s=StyleSheet.create({warning:{backgroundColor:'#FFF5E5',borderRadius:16,padding:14,borderWidth:1,borderColor:'#F2D8A7'},warningTitle:{fontWeight:'800',color:colors.warning},warningText:{fontSize:11,lineHeight:17,color:'#735D34',marginTop:4}});
