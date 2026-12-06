import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppHeader } from '../../../src/components/AppHeader';
import { AppPage } from '../../../src/components/AppPage';
import { Badge, PrimaryButton } from '../../../src/components/Ui';
import { DoctorVisit, getDoctorVisit, startDoctorVisit, updateDoctorVisit } from '../../../src/lib/doctor-data';
import { notifyPatientAboutAppointment } from '../../../src/lib/doctor-notifications-data';
import { colors } from '../../../src/theme';

const safeUrl=(value?:string)=>{if(!value)return false;try{return new URL(value).protocol==='https:'}catch{return false}};

export default function DoctorOnlineVisit(){
  const{id}=useLocalSearchParams<{id:string}>();
  const[item,setItem]=useState<DoctorVisit>();
  const[loading,setLoading]=useState(true);
  const[busy,setBusy]=useState(false);
  const[error,setError]=useState('');
  const[meetingUrl,setMeetingUrl]=useState('');

  useEffect(()=>{
    if(!id){setError('Qəbul identifikatoru tapılmadı.');setLoading(false);return}
    getDoctorVisit(id).then(visit=>{
      if(!visit)setError('Qəbul tapılmadı və ya giriş icazəniz yoxdur.');
      else if(visit.mode!=='Onlayn')setError('Bu qəbul onlayn görüş kimi qeyd edilməyib.');
      else{setItem(visit);setMeetingUrl(visit.meetingUrl??'')}
    }).catch(()=>setError('Onlayn qəbul məlumatlarını yükləmək mümkün olmadı.')).finally(()=>setLoading(false));
  },[id]);

  const join=async()=>{
    if(!item||busy)return;
    if(!safeUrl(item.meetingUrl))return Alert.alert('Görüş linki hazır deyil','Bu qəbul üçün təhlükəsiz HTTPS görüş linki hələ əlavə edilməyib.');
    setBusy(true);
    try{
      let current=item;
      if(item.status==='waiting'){
        current=await startDoctorVisit(item.id);setItem(current);
        await notifyPatientAboutAppointment({patientId:item.patientId,appointmentId:item.id,title:'Həkim onlayn qəbula qoşuldu',text:'Həkim görüş otağındadır. Onlayn qəbul ekranından görüşə qoşula bilərsiniz.'});
      }
      if(current.status!=='in_progress')return Alert.alert('Görüş aktiv deyil','Yalnız davam edən onlayn qəbula qoşulmaq olar.');
      if(!await Linking.canOpenURL(current.meetingUrl!))throw new Error('unsupported');
      await Linking.openURL(current.meetingUrl!);
    }catch(error){Alert.alert('Görüş açılmadı',error instanceof Error&&error.message!=='unsupported'?error.message:'Görüş linkini açmaq mümkün olmadı.')}finally{setBusy(false)}
  };

  const saveLink=async()=>{
    if(!item||busy)return;
    const value=meetingUrl.trim();
    if(!safeUrl(value))return Alert.alert('Linki yoxlayın','Görüş linki https:// ilə başlayan düzgün ünvan olmalıdır.');
    setBusy(true);
    try{const updated=await updateDoctorVisit(item.id,{meetingUrl:value});if(updated)setItem(updated);Alert.alert('Görüş linki yadda saxlanıldı','Link bu qəbulun həkim və pasiyent ekranına bağlandı.')}catch{Alert.alert('Link saxlanılmadı','Görüş linkini yeniləmək mümkün olmadı.')}finally{setBusy(false)}
  };

  if(loading)return <AppPage><AppHeader title="Onlayn qəbul" back/><State icon="hourglass-outline" title="Görüş hazırlanır" text="Qəbul məlumatları yüklənir..."/></AppPage>;
  if(!item)return <AppPage><AppHeader title="Onlayn qəbul" back/><State icon="alert-circle-outline" title="Görüş açılmadı" text={error}/><PrimaryButton title="Təqvimə qayıt" onPress={()=>router.replace('/(doctor)/calendar')}/></AppPage>;

  const hasLink=safeUrl(item.meetingUrl),joinable=item.status==='waiting'||item.status==='in_progress';
  const status=item.status==='in_progress'?'Qəbul davam edir':item.status==='completed'?'Tamamlanıb':item.status==='cancelled'?'Ləğv edilib':item.status==='no_show'?'Baş tutmayıb':'Gözləyir';
  return <AppPage>
    <AppHeader title="Onlayn qəbul" subtitle={`${item.date??''} · ${item.time}${item.endTime?`–${item.endTime}`:''}`} back/>
    <View style={s.hero}><View style={s.videoIcon}><Ionicons name="videocam" size={30} color="#fff"/></View><Text style={s.heroTitle}>{hasLink?'Görüş otağı hazırdır':'Görüş linki gözlənilir'}</Text><Text style={s.heroText}>{hasLink?'Qəbulu başladaraq təhlükəsiz görüş linkini cihazınızda açın.':'Link sistem tərəfindən əlavə edildikdə qoşulma düyməsi avtomatik aktiv olacaq.'}</Text><Badge tone={item.status==='in_progress'?'warning':item.status==='completed'?'success':item.status==='cancelled'||item.status==='no_show'?'danger':'primary'}>{status}</Badge></View>
    <View style={s.patient}><View style={s.avatar}><Text style={s.initial}>{item.patient.split(' ').filter(Boolean).map(x=>x[0]).join('').slice(0,2)}</Text></View><View style={s.flex}><Text style={s.name}>{item.patient}</Text><Text style={s.meta}>{item.age} yaş · {item.bloodType} · Növbə №{item.queue}</Text></View></View>
    <View style={s.info}><Info icon="chatbox-ellipses-outline" title="Müraciət səbəbi" text={item.complaint}/><View style={s.line}/><Info icon="warning-outline" title="Allergiyalar" text={item.allergies.length?item.allergies.join(', '):'Məlum allergiya yoxdur'}/></View>
    {joinable&&<View style={s.linkCard}><Text style={s.linkLabel}>GÖRÜŞ LİNKİ</Text><Text style={s.linkHint}>Yalnız klinikanın təsdiqlədiyi məxfi HTTPS görüş ünvanından istifadə edin.</Text><TextInput value={meetingUrl} onChangeText={setMeetingUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://..." placeholderTextColor="#91A19E" style={s.linkInput}/><Pressable disabled={busy||meetingUrl.trim()===item.meetingUrl} onPress={saveLink} style={[s.saveLink,(busy||meetingUrl.trim()===item.meetingUrl)&&s.disabled]}><Ionicons name="save-outline" size={17} color="#fff"/><Text style={s.saveLinkText}>Linki yadda saxla</Text></Pressable></View>}
    {!hasLink&&<View style={s.notice}><Ionicons name="information-circle-outline" size={20} color={colors.primary}/><Text style={s.noticeText}>Təsadüfi və etibarsız link açılmır. Görüş ünvanı yalnız HTTPS olduqda qəbul edilir.</Text></View>}
    <PrimaryButton title={busy?'Görüş açılır...':item.status==='waiting'?'Qəbulu başlat və görüşə qoşul':'Görüşə qoşul'} onPress={join} disabled={busy||!joinable||!hasLink}/>
    <Action icon="document-text-outline" title="Tibbi qeydləri aç" text="Müayinə, diaqnoz, analiz və resepti idarə et" onPress={()=>router.push({pathname:'/(doctor)/patient-note/[id]',params:{id:item.id}})}/>
    <Action icon="person-outline" title="Pasiyent kartına bax" text="Əvvəlki qəbullar və klinik tarixçə" onPress={()=>router.push({pathname:'/(doctor)/patient/[id]',params:{id:item.patientId}})}/>
  </AppPage>;
}

function Action({icon,title,text,onPress}:{icon:React.ComponentProps<typeof Ionicons>['name'];title:string;text:string;onPress:()=>void}){return <Pressable onPress={onPress} style={s.secondary}><Ionicons name={icon} size={19} color={colors.primary}/><View style={s.flex}><Text style={s.secondaryTitle}>{title}</Text><Text style={s.secondaryText}>{text}</Text></View><Ionicons name="chevron-forward" size={18} color={colors.muted}/></Pressable>}
function Info({icon,title,text}:{icon:React.ComponentProps<typeof Ionicons>['name'];title:string;text:string}){return <View style={s.infoRow}><Ionicons name={icon} size={19} color={colors.primary}/><View style={s.flex}><Text style={s.infoTitle}>{title}</Text><Text style={s.infoText}>{text}</Text></View></View>}
function State({icon,title,text}:{icon:React.ComponentProps<typeof Ionicons>['name'];title:string;text:string}){return <View style={s.state}><Ionicons name={icon} size={30} color={colors.primary}/><Text style={s.stateTitle}>{title}</Text><Text style={s.stateText}>{text}</Text></View>}
const s=StyleSheet.create({flex:{flex:1},hero:{backgroundColor:colors.primaryDark,borderRadius:23,padding:22,alignItems:'center',gap:8},videoIcon:{width:62,height:62,borderRadius:20,backgroundColor:colors.primary,alignItems:'center',justifyContent:'center',marginBottom:3},heroTitle:{fontSize:19,fontWeight:'900',color:'#fff'},heroText:{fontSize:10.5,lineHeight:16,color:'#C5DEDA',textAlign:'center',maxWidth:360,marginBottom:4},patient:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:19,padding:14,flexDirection:'row',alignItems:'center',gap:11},avatar:{width:50,height:50,borderRadius:16,backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},initial:{fontSize:14,fontWeight:'900',color:colors.primary},name:{fontSize:15,fontWeight:'900',color:colors.text},meta:{fontSize:9.5,color:colors.muted,marginTop:4},info:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:19,padding:14},infoRow:{flexDirection:'row',gap:10},infoTitle:{fontSize:9,fontWeight:'900',color:colors.muted,textTransform:'uppercase'},infoText:{fontSize:12,lineHeight:18,color:colors.text,marginTop:4},line:{height:1,backgroundColor:colors.border,marginVertical:13},linkCard:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:18,padding:14},linkLabel:{fontSize:9,fontWeight:'900',color:colors.text},linkHint:{fontSize:9,lineHeight:14,color:colors.muted,marginTop:4},linkInput:{height:49,borderWidth:1,borderColor:colors.border,borderRadius:13,paddingHorizontal:12,fontSize:12,color:colors.text,marginTop:11},saveLink:{height:43,borderRadius:12,backgroundColor:colors.primary,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7,marginTop:9},saveLinkText:{fontSize:10.5,fontWeight:'800',color:'#fff'},disabled:{opacity:.45},notice:{backgroundColor:colors.primarySoft,borderRadius:14,padding:12,flexDirection:'row',gap:8},noticeText:{flex:1,fontSize:9.5,lineHeight:15,color:colors.primaryDark},secondary:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:16,padding:13,flexDirection:'row',alignItems:'center',gap:10},secondaryTitle:{fontSize:12,fontWeight:'800',color:colors.text},secondaryText:{fontSize:8.8,color:colors.muted,marginTop:3},state:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:20,padding:24,alignItems:'center',gap:8},stateTitle:{fontSize:15,fontWeight:'800',color:colors.text},stateText:{fontSize:10.5,lineHeight:16,color:colors.muted,textAlign:'center'}});
