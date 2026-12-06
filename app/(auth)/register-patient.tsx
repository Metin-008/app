import { router } from 'expo-router';
import { createUserWithEmailAndPassword, deleteUser, sendEmailVerification as sendFirebaseEmailVerification, signOut, User } from 'firebase/auth';
import { doc, writeBatch } from 'firebase/firestore';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FormError, FormField, FormHeading, FormSection, RegistrationShell, SubmitButton } from '../../src/components/RegistrationUi';
import { getAuthErrorMessage } from '../../src/lib/auth-errors';
import { getFirebaseServices, isFirebaseConfigured } from '../../src/lib/firebase';
import { formatAzerbaijanPhone, formatBirthDate, getBirthDateValidationMessage, getEmailValidationMessage, isCompleteAzerbaijanPhone, isCompleteBirthDate, isValidEmail, normalizeEmail } from '../../src/lib/input-format';
import { useAuth } from '../../src/context/AuthContext';
import { defaultPatientProfile, savePatientProfile } from '../../src/lib/patient-profile';

const theme={color:'#0A847D',dark:'#075C58',soft:'#DFF5F0',icon:'person-add-outline' as const,eyebrow:'PASİYENT QEYDİYYATI',title:'Sağlamlıq yolunuz burada başlayır',description:'Bir neçə məlumatla şəxsi kabinetinizi yaradın və klinika xidmətlərinə rahat keçid əldə edin.',steps:['Məlumatlar','Təhlükəsizlik','Hazırdır']};
const sendEmailVerification=(user:User)=>sendFirebaseEmailVerification(user).catch(()=>undefined);

export default function RegisterPatient(){
  const authContext=useAuth();
  const[fullName,setFullName]=useState(''),[email,setEmail]=useState(''),[phone,setPhone]=useState('+994 '),[birthDate,setBirthDate]=useState(''),[password,setPassword]=useState(''),[accepted,setAccepted]=useState(false),[error,setError]=useState(''),[submitting,setSubmitting]=useState(false),[attempted,setAttempted]=useState(false);
  const personalComplete=fullName.trim().length>=3&&isValidEmail(email)&&isCompleteAzerbaijanPhone(phone)&&isCompleteBirthDate(birthDate);
  const securityComplete=password.length>=6&&accepted;
  const currentStep=personalComplete?(securityComplete?2:1):0;
  const fieldErrors={fullName:attempted&&fullName.trim().length<3?'Ad və soyadı tam yazın.':'',email:attempted?getEmailValidationMessage(email):'',phone:attempted&&!isCompleteAzerbaijanPhone(phone)?'Mobil nömrənin 9 rəqəmini tam yazın.':'',birthDate:attempted?getBirthDateValidationMessage(birthDate):'',password:attempted&&password.length<6?'Şifrə ən azı 6 simvol olmalıdır.':''};
  async function register(){setError('');if(!fullName.trim()||!email.trim()||!password)return setError('Ulduzla işarələnmiş bütün xanaları doldurun.');if(!isValidEmail(email))return setError(getEmailValidationMessage(email));if(!isCompleteAzerbaijanPhone(phone))return setError('Mobil nömrəni tam daxil edin.');if(!isCompleteBirthDate(birthDate))return setError('Doğum tarixini düzgün GG.AA.İİİİ formatında daxil edin.');if(password.length<6)return setError('Şifrə ən azı 6 simvol olmalıdır.');if(!accepted)return setError('Davam etmək üçün məxfilik şərtlərini qəbul edin.');setSubmitting(true);try{await authContext.register({fullName,email:normalizeEmail(email),phone,password,role:'patient'});await savePatientProfile({...defaultPatientProfile,fullName:fullName.trim(),email:normalizeEmail(email),phone:phone.trim(),birthDate});router.replace('/(patient)/home')}catch(caught){setError(getAuthErrorMessage(caught))}finally{setSubmitting(false)}}
  return <RegistrationShell theme={theme} loginHref="/(auth)/login?role=patient" loginText="Artıq hesabınız var?" currentStep={currentStep}>
    <FormHeading title="Sizi daha yaxından tanıyaq" text="Şəxsi sağlamlıq kabinetiniz bir dəqiqədən az müddətdə hazır olacaq."/>
    <View style={s.features}><Feature icon="calendar" title="Rahat qəbul"/><View style={s.featureLine}/><Feature icon="folder-open" title="Tibbi tarixçə"/><View style={s.featureLine}/><Feature icon="notifications" title="Xatırlatmalar"/></View>
    <FormSection icon="person-outline" title="Şəxsi məlumatlar" color={theme.color} soft={theme.soft}>
      <FormField required error={fieldErrors.fullName} label="AD VƏ SOYAD" icon="person-outline" color={theme.color} soft={theme.soft} value={fullName} onChangeText={setFullName} autoComplete="name" textContentType="name" autoCapitalize="words" returnKeyType="next" placeholder="Məsələn, Aysel Məmmədova"/>
      <FormField required error={fieldErrors.email} label="E-POÇT ÜNVANI" icon="mail-outline" color={theme.color} soft={theme.soft} value={email} onChangeText={value=>setEmail(value.replace(/\s/g,'').toLowerCase())} autoCapitalize="none" autoCorrect={false} spellCheck={false} keyboardType="email-address" inputMode="email" autoComplete="email" textContentType="emailAddress" returnKeyType="next" placeholder="ad@gmail.com"/>
      <FormField required error={fieldErrors.phone} label="MOBİL NÖMRƏ" icon="call-outline" color={theme.color} soft={theme.soft} value={phone} onChangeText={value=>setPhone(formatAzerbaijanPhone(value))} keyboardType="phone-pad" autoComplete="tel" placeholder="+994 50 000 00 00" maxLength={17}/>
      <FormField required error={fieldErrors.birthDate} label="DOĞUM TARİXİ" icon="calendar-outline" color={theme.color} soft={theme.soft} value={birthDate} onChangeText={value=>setBirthDate(formatBirthDate(value))} keyboardType="number-pad" inputMode="numeric" placeholder="GG.AA.İİİİ" maxLength={10}/>
    </FormSection>
    <FormSection icon="lock-closed-outline" title="Hesab təhlükəsizliyi" color={theme.color} soft={theme.soft}>
      <FormField required error={fieldErrors.password} label="ŞİFRƏ" icon="key-outline" color={theme.color} soft={theme.soft} value={password} onChangeText={setPassword} password autoComplete="new-password" placeholder="Ən azı 6 simvol"/>
      <View style={s.passwordInfo}><View style={s.strength}><View style={[s.strengthFill,{width:password.length>=8?'100%':password.length>=6?'66%':password.length?'33%':'0%'}]}/></View><Text style={s.passwordText}>{password.length>=8?'Güclü şifrə':password.length>=6?'Yaxşı şifrə':'Minimum 6 simvol istifadə edin'}</Text></View>
    </FormSection>
    <Pressable onPress={()=>setAccepted(x=>!x)} style={s.consent}><View style={[s.checkbox,accepted&&s.checkboxOn]}>{accepted&&<Ionicons name="checkmark" size={15} color="#fff"/>}</View><Text style={s.consentText}>Məxfilik siyasəti və istifadə şərtləri ilə razıyam.</Text></Pressable>
    <FormError message={error}/><SubmitButton title="Hesabımı yarat" loadingTitle="Hesab yaradılır..." loading={submitting} onPress={()=>{setAttempted(true);register()}} color={theme.color}/>
  </RegistrationShell>;
}

function Feature({icon,title}:{icon:React.ComponentProps<typeof Ionicons>['name'];title:string}){return <View style={s.feature}><View style={s.featureIcon}><Ionicons name={icon} size={16} color={theme.color}/></View><Text style={s.featureText}>{title}</Text></View>}
const s=StyleSheet.create({features:{minHeight:73,borderRadius:18,backgroundColor:'#F1F9F7',borderWidth:1,borderColor:'#DCEDE9',flexDirection:'row',alignItems:'center',paddingHorizontal:8},feature:{flex:1,alignItems:'center',gap:6},featureIcon:{width:30,height:30,borderRadius:10,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},featureText:{fontSize:8.5,fontWeight:'800',color:'#486560',textAlign:'center'},featureLine:{width:1,height:31,backgroundColor:'#D7E8E4'},passwordInfo:{flexDirection:'row',alignItems:'center',gap:9,marginTop:-4},strength:{flex:1,height:4,borderRadius:2,backgroundColor:'#E2EBE9',overflow:'hidden'},strengthFill:{height:4,borderRadius:2,backgroundColor:'#2E9A7B'},passwordText:{fontSize:8.5,color:'#71827F'},consent:{flexDirection:'row',alignItems:'center',gap:10,backgroundColor:'#F7FAF9',borderRadius:15,padding:12},checkbox:{width:23,height:23,borderRadius:7,borderWidth:1.5,borderColor:'#A8BAB6',backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},checkboxOn:{backgroundColor:theme.color,borderColor:theme.color},consentText:{flex:1,fontSize:10,lineHeight:15,color:'#647774'}});
