import { Ionicons } from '@expo/vector-icons';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { sendEmailVerification, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FadeIn } from '../../src/components/Motion';
import { getAuthErrorMessage } from '../../src/lib/auth-errors';
import { getFirebaseServices, isFirebaseConfigured } from '../../src/lib/firebase';
import { getEmailValidationMessage, isValidEmail, normalizeEmail } from '../../src/lib/input-format';
import { getDemoDoctorStatus } from '../../src/lib/admin-doctor-verification';
import { UserProfile, UserRole } from '../../src/types/models';
import { useAuth } from '../../src/context/AuthContext';
import { updateLocalAccountByEmail } from '../../src/lib/local-auth';

type Icon=React.ComponentProps<typeof Ionicons>['name'];
const roleConfig:Record<UserRole,{name:string;eyebrow:string;message:string;icon:Icon;color:string;dark:string;soft:string;benefits:{icon:Icon;text:string}[]}>= {
  patient:{name:'Pasiyent',eyebrow:'ŞƏXSİ SAĞLAMLIQ KABİNETİ',message:'Sağlamlığınızla bağlı hər şey bir addım uzaqda.',icon:'heart-outline',color:'#0A847D',dark:'#075C58',soft:'#DFF5F0',benefits:[{icon:'calendar-outline',text:'Qəbullarınızı rahat idarə edin'},{icon:'document-text-outline',text:'Nəticə və sənədlərə baxın'}]},
  doctor:{name:'Həkim',eyebrow:'PEŞƏKAR HƏKİM KABİNETİ',message:'Pasiyentləriniz və iş gününüz daim nəzarətinizdə.',icon:'medkit-outline',color:'#3577B8',dark:'#214F7A',soft:'#E3EFFB',benefits:[{icon:'people-outline',text:'Pasiyent bazasına sürətli keçid'},{icon:'time-outline',text:'Qrafik və qəbulları idarə edin'}]},
  admin:{name:'Admin',eyebrow:'KLİNİKA İDARƏETMƏ MƏRKƏZİ',message:'Klinikanın bütün fəaliyyətinə vahid baxış.',icon:'shield-checkmark-outline',color:'#7959A8',dark:'#4E3B70',soft:'#EEE7F8',benefits:[{icon:'analytics-outline',text:'Canlı göstəriciləri izləyin'},{icon:'settings-outline',text:'Sistem və heyəti idarə edin'}]},
};
const roleNames:Record<UserRole,string>={patient:'Pasiyent',doctor:'Həkim',admin:'Admin'};

export default function Login(){
  const authContext=useAuth();
  const params=useLocalSearchParams<{role?:UserRole;verificationSent?:string}>();
  const selectedRole=params.role&&roleConfig[params.role]?params.role:'patient';
  const theme=roleConfig[selectedRole];
  const[email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(params.verificationSent==='1'?'Təsdiq məktubu göndərildi. E-poçtdakı linki açdıqdan sonra daxil olun.':''),[submitting,setSubmitting]=useState(false),[showPassword,setShowPassword]=useState(false),[attempted,setAttempted]=useState(false);
  const genericCredentialError=error==='E-poçt və ya şifrə yanlışdır.';
  const emailError=attempted&&(!email.trim()||(selectedRole==='admin'?normalizeEmail(email)!=='admin@gmail.com':!isValidEmail(email))||error==='Bu e-poçt ünvanı ilə hesab tapılmadı.'||error.includes('roluna aiddir')||genericCredentialError);
  const passwordError=attempted&&(!password||error==='Şifrə yanlışdır.'||genericCredentialError);

  async function handleLogin(){
    setError('');if(!email.trim()&&!password)return setError('E-poçt və şifrəni daxil edin.');if(!email.trim())return setError('E-poçt ünvanını daxil edin.');if(!password)return setError('Şifrəni daxil edin.');if(selectedRole!=='admin'&&!isValidEmail(email))return setError(getEmailValidationMessage(email));if(selectedRole==='admin'&&normalizeEmail(email)!=='admin@gmail.com')return setError('Admin e-poçtu yanlışdır.');setSubmitting(true);
    if(process.env.EXPO_PUBLIC_DEMO_MODE==='true'){
      try{let profile=await authContext.login(email,password,selectedRole);if(profile.role==='doctor'){const approvedStatus=await getDemoDoctorStatus(profile.email);if(approvedStatus&&approvedStatus!==profile.status){const updated=await updateLocalAccountByEmail(profile.email,{status:approvedStatus});if(updated){profile=updated;await authContext.refreshProfile()}}}if(profile.status==='blocked')router.replace('/(auth)/blocked');else if(profile.role==='doctor'&&profile.status==='pending')router.replace('/(auth)/pending');else if(profile.role==='doctor')router.replace('/(doctor)/dashboard');else router.replace('/')}catch(caught){setError(getAuthErrorMessage(caught))}finally{setSubmitting(false)}return;
    }
    if(!isFirebaseConfigured){setSubmitting(false);return setError('Firebase açarları .env faylına əlavə edilməyib.');}
    try{const{auth,db}=getFirebaseServices();const credential=await signInWithEmailAndPassword(auth,normalizeEmail(email),password);const snapshot=await getDoc(doc(db,'users',credential.user.uid));if(!snapshot.exists()){await signOut(auth);throw new Error('İstifadəçi profili tapılmadı.')}const profile=snapshot.data() as UserProfile&{emailVerificationRequired?:boolean};if(profile.emailVerificationRequired&&!credential.user.emailVerified){await sendEmailVerification(credential.user).catch(()=>undefined);await signOut(auth);throw new Error('E-poçt ünvanınız təsdiqlənməyib. Məktubdakı keçidi açın və yenidən daxil olun.')}if(profile.role!==selectedRole){await signOut(auth);throw new Error(`Bu hesab ${roleNames[profile.role]} roluna aiddir.`)}router.replace('/')}
    catch(caught){setError(getAuthErrorMessage(caught))}finally{setSubmitting(false)}
  }

  return <SafeAreaView style={s.safe}><KeyboardAvoidingView style={s.flex} behavior={Platform.OS==='ios'?'padding':'height'} keyboardVerticalOffset={Platform.OS==='ios'?0:12}><ScrollView contentContainerStyle={[s.page,{paddingBottom:160}]} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" automaticallyAdjustKeyboardInsets showsVerticalScrollIndicator={false}>
    <View style={[s.visual,{backgroundColor:theme.dark}]}><View style={s.visualOrb}/><View style={s.visualDots}>{Array.from({length:18}).map((_,i)=><View key={i} style={s.dot}/>)}</View>
      <FadeIn><View style={s.visualNav}><Link href="/(auth)/role-select" asChild><Pressable style={s.back}><Ionicons name="arrow-back" size={20} color="#fff"/></Pressable></Link><View style={s.rolePill}><Ionicons name={theme.icon} size={13} color="#fff"/><Text style={s.rolePillText}>{theme.name}</Text></View></View>
      <View style={[s.bigIcon,{backgroundColor:theme.soft}]}><Ionicons name={theme.icon} size={34} color={theme.color}/></View><Text style={s.eyebrow}>{theme.eyebrow}</Text><Text style={s.visualTitle}>{theme.message}</Text>
      <View style={s.benefits}>{theme.benefits.map(x=><View key={x.text} style={s.benefit}><View style={s.check}><Ionicons name={x.icon} size={15} color="#fff"/></View><Text style={s.benefitText}>{x.text}</Text></View>)}</View></FadeIn>
    </View>

    <FadeIn delay={100} style={s.formWrap}><View style={s.formHeader}><Text style={s.title}>Xoş gəlmisiniz</Text><Text style={s.subtitle}>{theme.name} hesabınıza daxil olun</Text></View>
      <View style={s.form}>
        <View><Text style={s.label}>E-poçt ünvanı</Text><View style={[s.field,emailError&&s.fieldError]}><View style={[s.fieldIcon,{backgroundColor:emailError?'#FEF0EF':theme.soft}]}><Ionicons name="mail-outline" size={18} color={emailError?'#B42318':theme.color}/></View><TextInput style={s.input} value={email} onChangeText={value=>{setEmail(value.replace(/\s/g,'').toLowerCase());setError('')}} autoCapitalize="none" autoCorrect={false} spellCheck={false} keyboardType="email-address" inputMode="email" autoComplete="email" textContentType="emailAddress" returnKeyType="next" placeholder="ad@gmail.com" placeholderTextColor="#9AA8A5"/></View></View>
        <View><View style={s.labelRow}><Text style={s.label}>Şifrə</Text><Pressable onPress={()=>router.push({pathname:'/(auth)/forgot-password',params:{role:selectedRole}})} hitSlop={8}><Text style={[s.forgot,{color:theme.color}]}>Şifrəni unutmusunuz?</Text></Pressable></View><View style={[s.field,passwordError&&s.fieldError]}><View style={[s.fieldIcon,{backgroundColor:passwordError?'#FEF0EF':theme.soft}]}><Ionicons name="lock-closed-outline" size={18} color={passwordError?'#B42318':theme.color}/></View><TextInput style={s.input} value={password} onChangeText={value=>{setPassword(value);setError('')}} secureTextEntry={!showPassword} autoCapitalize="none" autoCorrect={false} autoComplete="password" textContentType="password" returnKeyType="go" onSubmitEditing={()=>{setAttempted(true);handleLogin()}} placeholder="Şifrənizi daxil edin" placeholderTextColor="#9AA8A5"/><Pressable onPress={()=>setShowPassword(x=>!x)} hitSlop={10}><Ionicons name={showPassword?'eye-off-outline':'eye-outline'} size={20} color={passwordError?'#B42318':'#82928F'}/></Pressable></View></View>
        {!!error&&<View style={s.error}><Ionicons name="alert-circle" size={18} color="#B42318"/><Text style={s.errorText}>{error}</Text></View>}
        <Pressable onPress={()=>{setAttempted(true);handleLogin()}} disabled={submitting} style={({pressed})=>[s.button,{backgroundColor:theme.color},(pressed||submitting)&&{opacity:.7}]}><Text style={s.buttonText}>{submitting?'Giriş edilir...':'Kabinetə daxil ol'}</Text><View style={s.buttonArrow}><Ionicons name="arrow-forward" size={18} color={theme.color}/></View></Pressable>
        {selectedRole==='patient'&&<Text style={s.register}>Hesabınız yoxdur? <Link href="/(auth)/register-patient" style={[s.registerLink,{color:theme.color}]}>Qeydiyyatdan keçin</Link></Text>}
        {selectedRole==='doctor'&&<Text style={s.register}>Həkim hesabınız yoxdur? <Link href="/(auth)/register-doctor" style={[s.registerLink,{color:theme.color}]}>Müraciət edin</Link></Text>}
        {selectedRole==='admin'&&<View style={s.adminNote}><Ionicons name="information-circle-outline" size={16} color="#6E7F7C"/><Text style={s.adminNoteText}>Admin hesabları yalnız klinika rəhbərliyi tərəfindən yaradılır.</Text></View>}
      </View>
    </FadeIn>
  </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}

const s=StyleSheet.create({
  safe:{flex:1,backgroundColor:'#F4F8F7'},flex:{flex:1},page:{flexGrow:1,width:'100%',maxWidth:840,alignSelf:'center'},visual:{minHeight:355,borderBottomLeftRadius:36,borderBottomRightRadius:36,paddingHorizontal:22,paddingTop:16,paddingBottom:27,overflow:'hidden'},visualOrb:{position:'absolute',width:280,height:280,borderRadius:140,backgroundColor:'rgba(255,255,255,.055)',right:-105,top:-95},visualDots:{position:'absolute',right:27,bottom:42,width:70,flexDirection:'row',flexWrap:'wrap',gap:9,opacity:.25},dot:{width:3,height:3,borderRadius:2,backgroundColor:'#fff'},visualNav:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},back:{width:42,height:42,borderRadius:14,backgroundColor:'rgba(255,255,255,.13)',borderWidth:1,borderColor:'rgba(255,255,255,.15)',alignItems:'center',justifyContent:'center'},rolePill:{flexDirection:'row',alignItems:'center',gap:6,backgroundColor:'rgba(255,255,255,.12)',borderRadius:99,paddingHorizontal:11,paddingVertical:7},rolePillText:{fontSize:9,fontWeight:'900',color:'#fff'},bigIcon:{width:64,height:64,borderRadius:21,alignItems:'center',justifyContent:'center',marginTop:24},eyebrow:{fontSize:8.5,fontWeight:'900',letterSpacing:1.25,color:'rgba(255,255,255,.65)',marginTop:17},visualTitle:{fontSize:27,lineHeight:33,fontWeight:'900',letterSpacing:-.9,color:'#fff',marginTop:7,maxWidth:450},benefits:{marginTop:20,gap:9},benefit:{flexDirection:'row',alignItems:'center',gap:9},check:{width:27,height:27,borderRadius:9,backgroundColor:'rgba(255,255,255,.13)',alignItems:'center',justifyContent:'center'},benefitText:{fontSize:10.5,fontWeight:'700',color:'rgba(255,255,255,.79)'},formWrap:{paddingHorizontal:22,paddingTop:25,paddingBottom:35},formHeader:{marginBottom:22},title:{fontSize:27,fontWeight:'900',letterSpacing:-.7,color:'#15312E'},subtitle:{fontSize:12.5,color:'#70817E',marginTop:6},form:{gap:16},labelRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},label:{fontSize:10.5,fontWeight:'900',color:'#334C48',marginBottom:8},forgot:{fontSize:9.5,fontWeight:'800',marginBottom:8},field:{height:58,borderRadius:18,borderWidth:1,borderColor:'#DAE6E3',backgroundColor:'#fff',flexDirection:'row',alignItems:'center',paddingHorizontal:10,gap:10},fieldError:{borderColor:'#D8665D'},fieldHint:{fontSize:9.5,color:'#B2473F',marginTop:5,marginLeft:4},fieldIcon:{width:38,height:38,borderRadius:12,alignItems:'center',justifyContent:'center'},input:{flex:1,height:'100%',fontSize:14,color:'#15312E'},error:{borderRadius:14,backgroundColor:'#FEF0EF',padding:12,flexDirection:'row',gap:8,alignItems:'center'},errorText:{flex:1,color:'#9D2D25',fontSize:11,lineHeight:16},button:{height:58,borderRadius:18,flexDirection:'row',alignItems:'center',justifyContent:'center',marginTop:2},buttonText:{color:'#fff',fontSize:14,fontWeight:'900'},buttonArrow:{position:'absolute',right:9,width:40,height:40,borderRadius:13,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},register:{textAlign:'center',color:'#748582',fontSize:11.5,marginTop:2},registerLink:{fontWeight:'900'},adminNote:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6,backgroundColor:'#EAF0EF',borderRadius:13,padding:10},adminNoteText:{fontSize:9.5,color:'#6E7F7C'},
});
