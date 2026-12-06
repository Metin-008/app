import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { AppHeader } from '../../src/components/AppHeader';
import { AppPage } from '../../src/components/AppPage';
import { FormField, FormSection, PhoneField, ProfileCompletion } from '../../src/components/ProfileForm';
import { PrimaryButton } from '../../src/components/Ui';
import { defaultDoctorProfile, EditableDoctorProfile, loadEditableDoctorProfile, saveEditableDoctorProfile } from '../../src/lib/doctor-profile-data';
import { colors } from '../../src/theme';
import { deleteDoctorProfileFile, uploadDoctorProfileFile } from '../../src/lib/doctor-profile-media';
import { ActionSuccessModal } from '../../src/components/ActionSuccessModal';
import { useAuth } from '../../src/context/AuthContext';

const languageOptions=['Azərbaycan','İngilis','Rus','Türk'];

export default function EditDoctorProfile(){
  const auth=useAuth();
  const[data,setData]=useState<EditableDoctorProfile>(defaultDoctorProfile);
  const[loading,setLoading]=useState(true);
  const[saving,setSaving]=useState(false);
  const[originalAvatar,setOriginalAvatar]=useState('');
  const[saved,setSaved]=useState(false);
  const setString=(key:'name'|'experience'|'education'|'clinic'|'clinicAddress'|'room'|'phone'|'bio',value:string)=>setData(current=>({...current,[key]:value}));
  useEffect(()=>{loadEditableDoctorProfile().then(profile=>{setData(profile);setOriginalAvatar(profile.avatarUrl)}).catch(()=>Alert.alert('Profil yüklənmədi','Profil məlumatlarını yükləmək mümkün olmadı.')).finally(()=>setLoading(false))},[]);
  const completion=useMemo(()=>{const checks=[data.name,data.specialty,data.experience,data.license,data.education,data.clinic,data.clinicAddress,data.room,data.phone,data.bio,data.languages.length,data.consultationModes.length];return Math.round(checks.filter(Boolean).length/checks.length*100)},[data]);
  const toggleLanguage=(language:string)=>setData(current=>({...current,languages:current.languages.includes(language)?current.languages.filter(x=>x!==language):[...current.languages,language]}));
  const toggleMode=(mode:'clinic'|'online')=>setData(current=>({...current,consultationModes:current.consultationModes.includes(mode)?current.consultationModes.filter(x=>x!==mode):[...current.consultationModes,mode]}));
  const choosePhoto=async()=>{const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:.8});if(result.canceled)return;setSaving(true);try{const url=await uploadDoctorProfileFile(result.assets[0].uri,result.assets[0].fileName??'profile.jpg','avatar');setData(current=>({...current,avatarUrl:url}))}catch{Alert.alert('Şəkil yüklənmədi','Profil şəklini yükləmək mümkün olmadı.')}finally{setSaving(false)}};
  const addCredential=async()=>{const result=await DocumentPicker.getDocumentAsync({type:['application/pdf','image/*'],copyToCacheDirectory:true});if(result.canceled)return;const asset=result.assets[0];if((asset.size??0)>10*1024*1024)return Alert.alert('Fayl çox böyükdür','Sənəd ən çox 10 MB ola bilər.');setSaving(true);try{const url=await uploadDoctorProfileFile(asset.uri,asset.name,'credentials');setData(current=>({...current,credentials:[...current.credentials,{name:asset.name,url,type:asset.mimeType??'application/octet-stream',uploadedAt:new Date().toISOString()}]}))}catch{Alert.alert('Sənəd yüklənmədi','Sənədi yükləmək mümkün olmadı.')}finally{setSaving(false)}};
  const removeCredential=(index:number)=>{const credential=data.credentials[index];Alert.alert('Sənədi sil',`“${credential.name}” faylı profil və yaddaşdan silinsin?`,[{text:'Geri',style:'cancel'},{text:'Sil',style:'destructive',onPress:async()=>{setSaving(true);try{const next={...data,credentials:data.credentials.filter((_,i)=>i!==index)};await saveEditableDoctorProfile(next);await deleteDoctorProfileFile(credential.url);setData(next)}catch{Alert.alert('Sənəd silinmədi','Faylı yaddaşdan silmək mümkün olmadı.')}finally{setSaving(false)}}}])};
  const save=async()=>{
    if(!data.name.trim()||data.name.trim().split(/\s+/).length<2)return Alert.alert('Ad və soyadı yoxlayın','Profil üçün ad və soyadı tam yazın.');
    if(data.phone.replace(/\D/g,'').length<12)return Alert.alert('Telefonu yoxlayın','Telefon nömrəsini tam yazın.');
    const experience=Number(data.experience);
    if(!Number.isInteger(experience)||experience<0||experience>70)return Alert.alert('Təcrübəni yoxlayın','Təcrübə ili 0–70 arasında tam rəqəm olmalıdır.');
    if(!data.consultationModes.length)return Alert.alert('Qəbul formatını seçin','Ən azı bir qəbul formatı aktiv olmalıdır.');
    if(!data.languages.length)return Alert.alert('Dil seçin','Ən azı bir ünsiyyət dili seçin.');
    if(data.bio.trim().length<40)return Alert.alert('Haqqımda bölməsini tamamlayın','Pasiyentlər üçün ən azı 40 simvolluq peşəkar məlumat yazın.');
    setSaving(true);
    try{await saveEditableDoctorProfile({...data,name:data.name.trim(),bio:data.bio.trim()});await auth.refreshProfile();if(originalAvatar&&originalAvatar!==data.avatarUrl)await deleteDoctorProfileFile(originalAvatar).catch(()=>undefined);setOriginalAvatar(data.avatarUrl);setSaved(true)}catch{Alert.alert('Yadda saxlanılmadı','Profil məlumatlarını saxlamaq mümkün olmadı.')}finally{setSaving(false)}
  };

  return <AppPage>
    <AppHeader title="Profili redaktə et" subtitle="Pasiyentlərə görünən peşəkar məlumatlar" back/>
    <ProfileCompletion value={completion}/>
    {loading?<View style={s.loading}><Ionicons name="hourglass-outline" size={28} color={colors.primary}/><Text style={s.loadingText}>Profil məlumatları yüklənir...</Text></View>:<>
      <View style={s.photoCard}><View style={s.photo}>{data.avatarUrl?<Image source={{uri:data.avatarUrl}} style={s.photoImage}/>:<Text style={s.photoInitial}>{data.name.split(' ').filter(Boolean).map(x=>x[0]).join('').slice(0,2)}</Text>}<View style={s.photoBadge}><Ionicons name="camera" size={12} color="#fff"/></View></View><View style={s.flex}><Text style={s.photoTitle}>Profil şəkli</Text><Text style={s.photoSub}>Kvadrat və aydın portret şəkli seçin</Text></View><Pressable disabled={saving} onPress={choosePhoto} style={s.photoButton}><Text style={s.photoButtonText}>Dəyiş</Text></Pressable></View>
      <View style={s.availability}><View style={[s.statusIcon,!data.acceptingNewPatients&&s.statusOff]}><Ionicons name={data.acceptingNewPatients?'checkmark-circle':'pause-circle'} size={23} color={data.acceptingNewPatients?colors.success:colors.warning}/></View><View style={s.flex}><Text style={s.availabilityTitle}>{data.acceptingNewPatients?'Yeni qəbullara açıq':'Yeni qəbullar dayandırılıb'}</Text><Text style={s.availabilitySub}>Pasiyentlərin profilinizdən qəbul götürə bilməsini idarə edir</Text></View><Switch value={data.acceptingNewPatients} onValueChange={value=>setData(current=>({...current,acceptingNewPatients:value}))} trackColor={{false:'#DCE5E3',true:'#91CDC4'}} thumbColor={data.acceptingNewPatients?colors.primary:'#fff'}/></View>
      <FormSection title="Şəxsi və peşəkar məlumat">
        <FormField label="Ad və soyad" required value={data.name} onChangeText={value=>setString('name',value)} placeholder="Ad və soyad" autoCapitalize="words"/>
        <FormField label="İxtisas" value={data.specialty} editable={false} hint="İxtisas dəyişikliyi admin təsdiqi tələb edir." style={s.locked}/>
        <FormField label="Təcrübə (il)" required value={data.experience} onChangeText={value=>setString('experience',value.replace(/[^0-9]/g,'').slice(0,2))} keyboardType="number-pad"/>
        <FormField label="Lisenziya nömrəsi" value={data.license} editable={false} hint="Təsdiqlənmiş lisenziya nömrəsi qorunur." style={s.locked}/>
        <FormField label="Təhsil və ixtisaslaşma" value={data.education} onChangeText={value=>setString('education',value)} placeholder="Universitet, rezidentura və ixtisaslaşma"/>
        <FormField label="Haqqımda" required value={data.bio} onChangeText={value=>setString('bio',value)} multiline maxLength={600} placeholder="Təcrübə, yanaşma və əsas fəaliyyət istiqamətləriniz" hint={`${data.bio.length}/600 simvol · minimum 40`}/>
      </FormSection>
      <FormSection title="Qəbul formatı">
        <Text style={s.fieldLabel}>Pasiyentlər sizi necə seçə bilər?</Text><View style={s.options}><Option icon="business-outline" label="Klinikada" active={data.consultationModes.includes('clinic')} onPress={()=>toggleMode('clinic')}/><Option icon="videocam-outline" label="Onlayn" active={data.consultationModes.includes('online')} onPress={()=>toggleMode('online')}/></View>
      </FormSection>
      <FormSection title="Ünsiyyət dilləri">
        <Text style={s.fieldLabel}>Qəbul apara bildiyiniz dilləri seçin</Text><View style={s.languages}>{languageOptions.map(language=><Pressable key={language} onPress={()=>toggleLanguage(language)} style={[s.language,data.languages.includes(language)&&s.languageOn]}><Ionicons name={data.languages.includes(language)?'checkmark-circle':'ellipse-outline'} size={16} color={data.languages.includes(language)?'#fff':colors.muted}/><Text style={[s.languageText,data.languages.includes(language)&&s.languageTextOn]}>{language}</Text></Pressable>)}</View>
      </FormSection>
      <FormSection title="İş yeri və əlaqə">
        <FormField label="Klinika" required value={data.clinic} onChangeText={value=>setString('clinic',value)} placeholder="Klinikanın adı"/>
        <FormField label="Ünvan" value={data.clinicAddress} onChangeText={value=>setString('clinicAddress',value)} placeholder="Şəhər, küçə və bina"/>
        <FormField label="Otaq" value={data.room} onChangeText={value=>setString('room',value)} placeholder="Məsələn, 204"/>
        <PhoneField label="Əlaqə telefonu" required value={data.phone} onChange={value=>setString('phone',value)}/>
      </FormSection>
      <FormSection title="Diplom və sertifikatlar">
        <Text style={s.fieldLabel}>PDF və ya şəkil formatında, maksimum 10 MB</Text>{data.credentials.map((item,index)=><View key={item.url} style={s.credential}><View style={s.credentialIcon}><Ionicons name="document-text-outline" size={19} color={colors.primary}/></View><Text numberOfLines={1} style={s.credentialName}>{item.name}</Text><Pressable disabled={saving} onPress={()=>removeCredential(index)}><Ionicons name="trash-outline" size={18} color={colors.danger}/></Pressable></View>)}<Pressable disabled={saving} onPress={addCredential} style={s.addDocument}><Ionicons name="cloud-upload-outline" size={20} color={colors.primary}/><Text style={s.addDocumentText}>Sənəd əlavə et</Text></Pressable>
      </FormSection>
      <View style={s.info}><Ionicons name="shield-checkmark-outline" size={20} color={colors.primary}/><Text style={s.infoText}>İxtisas və lisenziya məlumatları təsdiqlənmiş profilinizin bir hissəsidir. Onların dəyişdirilməsi üçün klinika administratoruna müraciət edin.</Text></View>
      <PrimaryButton title={saving?'Yadda saxlanılır...':'Profili yadda saxla'} onPress={save} disabled={saving}/><ActionSuccessModal visible={saved} eyebrow="PROFİL TƏSDİQLƏNDİ" title="Profil yeniləndi" text="Dəyişikliklər pasiyentlərin gördüyü peşəkar profilinizdə yadda saxlanıldı." detail={`Profil tamamlanması: ${completion}%`} primary="Profilə qayıt" onPrimary={()=>{setSaved(false);router.back()}}/>
    </>}
  </AppPage>;
}

function Option({icon,label,active,onPress}:{icon:React.ComponentProps<typeof Ionicons>['name'];label:string;active:boolean;onPress:()=>void}){return <Pressable onPress={onPress} style={[s.option,active&&s.optionOn]}><View style={[s.optionIcon,active&&s.optionIconOn]}><Ionicons name={icon} size={20} color={active?'#fff':colors.primary}/></View><Text style={[s.optionText,active&&s.optionTextOn]}>{label}</Text><Ionicons name={active?'checkmark-circle':'ellipse-outline'} size={18} color={active?'#fff':colors.muted}/></Pressable>}
const s=StyleSheet.create({flex:{flex:1},loading:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:20,padding:28,alignItems:'center'},loadingText:{fontSize:10.5,color:colors.muted,marginTop:9},locked:{backgroundColor:'#EEF2F1',color:colors.muted},photoCard:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:19,padding:14,flexDirection:'row',alignItems:'center',gap:12},photo:{width:62,height:62,borderRadius:20,backgroundColor:colors.primary,alignItems:'center',justifyContent:'center'},photoImage:{width:'100%',height:'100%',borderRadius:20},photoInitial:{fontSize:17,fontWeight:'900',color:'#fff'},photoBadge:{position:'absolute',right:-4,bottom:-3,width:22,height:22,borderRadius:11,backgroundColor:colors.success,borderWidth:2,borderColor:'#fff',alignItems:'center',justifyContent:'center'},photoTitle:{fontSize:13,fontWeight:'800',color:colors.text},photoSub:{fontSize:9,color:colors.muted,marginTop:4},photoButton:{backgroundColor:colors.primarySoft,borderRadius:10,paddingHorizontal:11,paddingVertical:8},photoButtonText:{fontSize:9.5,fontWeight:'800',color:colors.primary},availability:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:19,padding:14,flexDirection:'row',alignItems:'center',gap:11},statusIcon:{width:43,height:43,borderRadius:14,backgroundColor:'#EAF7F0',alignItems:'center',justifyContent:'center'},statusOff:{backgroundColor:'#FFF3E3'},availabilityTitle:{fontSize:12.5,fontWeight:'800',color:colors.text},availabilitySub:{fontSize:9,lineHeight:14,color:colors.muted,marginTop:3},fieldLabel:{fontSize:11,fontWeight:'700',color:colors.muted},options:{flexDirection:'row',gap:8},option:{flex:1,minHeight:91,borderWidth:1,borderColor:colors.border,borderRadius:16,padding:11,alignItems:'center',justifyContent:'center'},optionOn:{backgroundColor:colors.primary,borderColor:colors.primary},optionIcon:{width:38,height:38,borderRadius:12,backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},optionIconOn:{backgroundColor:'rgba(255,255,255,.16)'},optionText:{fontSize:10.5,fontWeight:'800',color:colors.text,marginTop:7},optionTextOn:{color:'#fff'},languages:{flexDirection:'row',flexWrap:'wrap',gap:8},language:{height:39,borderRadius:12,borderWidth:1,borderColor:colors.border,backgroundColor:'#F8FAF9',paddingHorizontal:11,flexDirection:'row',alignItems:'center',gap:6},languageOn:{backgroundColor:colors.primary,borderColor:colors.primary},languageText:{fontSize:10,fontWeight:'700',color:colors.text},languageTextOn:{color:'#fff'},credential:{height:48,borderWidth:1,borderColor:colors.border,borderRadius:13,paddingHorizontal:10,flexDirection:'row',alignItems:'center',gap:9},credentialIcon:{width:32,height:32,borderRadius:10,backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},credentialName:{flex:1,fontSize:10.5,fontWeight:'700',color:colors.text},addDocument:{height:48,borderRadius:13,backgroundColor:colors.primarySoft,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7},addDocumentText:{fontSize:10.5,fontWeight:'800',color:colors.primary},info:{backgroundColor:colors.primarySoft,borderRadius:15,padding:13,flexDirection:'row',gap:9},infoText:{flex:1,fontSize:9.5,lineHeight:15,color:colors.primaryDark}});
