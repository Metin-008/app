import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppHeader } from '../../../src/components/AppHeader';
import { AppPage } from '../../../src/components/AppPage';
import { Badge, PrimaryButton } from '../../../src/components/Ui';
import { DoctorVisit, getDoctorVisit, startDoctorVisit, updateDoctorVisit, VitalSigns } from '../../../src/lib/doctor-data';
import { colors } from '../../../src/theme';
import { notifyPatientAboutAppointment } from '../../../src/lib/doctor-notifications-data';
import { ActionSuccessModal } from '../../../src/components/ActionSuccessModal';

const emptyVitals:VitalSigns={bloodPressure:'',pulse:'',temperature:'',weight:''};

export default function PatientNote(){
  const{id}=useLocalSearchParams<{id:string}>();
  const[item,setItem]=useState<DoctorVisit>();
  const[loading,setLoading]=useState(true);
  const[saving,setSaving]=useState(false);
  const[loadError,setLoadError]=useState('');
  const[diagnosis,setDiagnosis]=useState('');
  const[note,setNote]=useState('');
  const[prescription,setPrescription]=useState('');
  const[vitals,setVitals]=useState<VitalSigns>(emptyVitals);
  const[requestedTests,setRequestedTests]=useState('');
  const[followUpDate,setFollowUpDate]=useState('');
  const[completed,setCompleted]=useState(false);

  useEffect(()=>{
    if(!id)return;
    setLoading(true);setLoadError('');
    getDoctorVisit(id).then(visit=>{
      if(!visit){setLoadError('Qəbul tapılmadı və ya bu qəbula giriş icazəniz yoxdur.');return}
      setItem(visit);setDiagnosis(visit.diagnosis??'');setNote(visit.note??'');setPrescription(visit.prescription??'');
      setVitals({...emptyVitals,...visit.vitalSigns});setRequestedTests(visit.requestedTests??'');setFollowUpDate(visit.followUpDate??'');
    }).catch(()=>setLoadError('Qəbul məlumatlarını yükləmək mümkün olmadı.')).finally(()=>setLoading(false));
  },[id]);

  if(loading)return <AppPage><AppHeader title="Pasiyent qəbulu" back/><State icon="hourglass-outline" title="Qəbul yüklənir" text="Məlumatlar hazırlanır..."/></AppPage>;
  if(!item)return <AppPage><AppHeader title="Pasiyent qəbulu" back/><State icon="alert-circle-outline" title="Qəbulu açmaq mümkün olmadı" text={loadError}/><PrimaryButton title="Geri qayıt" onPress={()=>router.back()}/></AppPage>;

  const editable=item.status==='in_progress';
  const setVital=(key:keyof VitalSigns,value:string)=>setVitals(current=>({...current,[key]:value}));
  const start=async()=>{if(saving)return;setSaving(true);try{setItem(await startDoctorVisit(item.id))}catch(error){Alert.alert('Qəbul başlamadı',error instanceof Error?error.message:'Yenidən cəhd edin.')}finally{setSaving(false)}};
  const finish=()=>{
    if(saving)return;
    if(!editable)return Alert.alert('Qəbulu başladın','Qeydləri göndərməzdən əvvəl pasiyentin qəbulunu başladın.');
    if(!diagnosis.trim())return Alert.alert('Diaqnozu yazın','Qəbulu bitirmək üçün ilkin diaqnoz tələb olunur.');
    if(followUpDate.trim()&&!/^\d{2}\.\d{2}\.\d{4}$/.test(followUpDate.trim()))return Alert.alert('Tarixi yoxlayın','Təkrar qəbul tarixini GG.AA.İİİİ formatında yazın.');
    Alert.alert('Qəbulu tamamla','Müayinə məlumatları pasiyentin tibbi kartına əlavə ediləcək.',[
      {text:'Geri',style:'cancel'},
      {text:'Tamamla',onPress:async()=>{setSaving(true);try{await updateDoctorVisit(item.id,{status:'completed',diagnosis:diagnosis.trim(),note:note.trim(),prescription:prescription.trim(),vitalSigns:vitals,requestedTests:requestedTests.trim(),followUpDate:followUpDate.trim(),completedAt:new Date().toISOString()});await notifyPatientAboutAppointment({patientId:item.patientId,appointmentId:item.id,title:'Qəbul tamamlandı',text:'Həkim qeydləri, təyinatlar və resept tibbi kartınıza əlavə edildi.'});setCompleted(true)}catch{Alert.alert('Yadda saxlanılmadı','Qəbul məlumatlarını göndərmək mümkün olmadı. Yenidən cəhd edin.')}finally{setSaving(false)}}}
    ]);
  };

  return <AppPage>
    <AppHeader title="Pasiyent qəbulu" subtitle={`${item.time} · Növbə №${item.queue}`} back/>
    <View style={s.patient}><View style={s.avatar}><Text style={s.initial}>{item.patient.split(' ').map(x=>x[0]).join('').slice(0,2)}</Text></View><View style={s.flex}><Text style={s.name}>{item.patient}</Text><Text style={s.meta}>{item.age} yaş · {item.bloodType} · {item.phone}</Text></View><Badge tone={item.status==='completed'?'success':item.status==='in_progress'?'warning':'primary'}>{item.status==='completed'?'Bitib':item.status==='in_progress'?'Qəbulda':'Gözləyir'}</Badge></View>
    <View style={s.summary}><Info icon="chatbox-ellipses-outline" title="Şikayət" text={item.complaint}/><View style={s.line}/><Info icon="alert-circle-outline" title="Allergiyalar" text={item.allergies.length?item.allergies.join(', '):'Məlum allergiya yoxdur'}/></View>
    {item.status==='waiting'&&<View style={s.startCard}><Ionicons name="play-circle" size={31} color={colors.primary}/><View style={s.flex}><Text style={s.startTitle}>Pasiyent qəbul üçün hazırdır</Text><Text style={s.startText}>Başlatdıqda müayinə sahələri aktiv olacaq.</Text></View><Pressable disabled={saving} onPress={start} style={[s.startButton,saving&&s.disabled]}><Text style={s.startButtonText}>{saving?'Başladılır...':'Başlat'}</Text></Pressable></View>}

    <SectionHeader icon="pulse-outline" title="Həyati göstəricilər" subtitle="Qəbul zamanı ölçülən əsas göstəricilər"/>
    <View style={s.vitals}>
      <VitalInput label="Təzyiq" unit="mmHg" value={vitals.bloodPressure} placeholder="120/80" editable={editable} onChange={v=>setVital('bloodPressure',v)}/>
      <VitalInput label="Nəbz" unit="dəq" value={vitals.pulse} placeholder="72" editable={editable} onChange={v=>setVital('pulse',v)} numeric/>
      <VitalInput label="Temperatur" unit="°C" value={vitals.temperature} placeholder="36.6" editable={editable} onChange={v=>setVital('temperature',v)} numeric/>
      <VitalInput label="Çəki" unit="kq" value={vitals.weight} placeholder="70" editable={editable} onChange={v=>setVital('weight',v)} numeric/>
    </View>
    <SectionHeader icon="medkit-outline" title="Müayinə və diaqnoz" subtitle="İlkin və ya yekun klinik qiymətləndirmə"/>
    <TextInput editable={editable} value={diagnosis} onChangeText={setDiagnosis} multiline placeholder="Diaqnozu yazın..." placeholderTextColor="#91A19E" style={[s.area,!editable&&s.readOnly]}/>
    <SectionHeader icon="document-text-outline" title="Həkim qeydi" subtitle="Müayinə nəticəsi və tövsiyələr"/>
    <TextInput editable={editable} value={note} onChangeText={setNote} multiline placeholder="Müayinə nəticəsi və tövsiyələr..." placeholderTextColor="#91A19E" style={[s.area,!editable&&s.readOnly]}/>
    <SectionHeader icon="flask-outline" title="Analiz və müayinələr" subtitle="Təyin edilən laborator və instrumental yoxlamalar"/>
    <TextInput editable={editable} value={requestedTests} onChangeText={setRequestedTests} multiline placeholder={'Məsələn: Ümumi qan analizi\nEKQ və exokardioqrafiya'} placeholderTextColor="#91A19E" style={[s.area,!editable&&s.readOnly]}/>
    <SectionHeader icon="receipt-outline" title="Elektron resept" subtitle="Dərman, doza və qəbul qaydası"/>
    <TextInput editable={editable} value={prescription} onChangeText={setPrescription} multiline placeholder={'Dərman adı — doza — qəbul qaydası\nMəsələn: preparat — gündə 1 dəfə'} placeholderTextColor="#91A19E" style={[s.area,{minHeight:130},!editable&&s.readOnly]}/>
    <SectionHeader icon="calendar-outline" title="Təkrar qəbul" subtitle="Növbəti nəzarət üçün planlaşdırılan tarix"/>
    <View style={[s.followUp,!editable&&s.readOnly]}><Ionicons name="calendar" size={20} color={colors.primary}/><TextInput editable={editable} value={followUpDate} onChangeText={setFollowUpDate} placeholder="GG.AA.İİİİ" placeholderTextColor="#91A19E" keyboardType="numbers-and-punctuation" maxLength={10} style={s.followInput}/></View>
    {item.status!=='completed'?<PrimaryButton title={saving?'Yadda saxlanılır...':'Qəbulu tamamla və pasiyentə göndər'} onPress={finish} disabled={saving}/>:<View style={s.done}><Ionicons name="checkmark-circle" size={22} color={colors.success}/><Text style={s.doneText}>Qəbul tamamlanıb və qeydlər pasiyent kartına göndərilib.</Text></View>}<ActionSuccessModal visible={completed} eyebrow="QƏBUL TAMAMLANDI" title="Məlumatlar göndərildi" text="Müayinə qeydləri pasiyentin tibbi kartına əlavə edildi və pasiyentə bildiriş göndərildi." detail={item.patient} primary="İş masasına qayıt" onPrimary={()=>{setCompleted(false);router.replace('/(doctor)/dashboard')}}/>
  </AppPage>;
}

function SectionHeader({icon,title,subtitle}:{icon:React.ComponentProps<typeof Ionicons>['name'];title:string;subtitle:string}){return <View style={s.sectionHead}><View style={s.sectionIcon}><Ionicons name={icon} size={19} color={colors.primary}/></View><View><Text style={s.section}>{title}</Text><Text style={s.sectionSub}>{subtitle}</Text></View></View>}
function VitalInput({label,unit,value,placeholder,editable,onChange,numeric=false}:{label:string;unit:string;value?:string;placeholder:string;editable:boolean;onChange:(value:string)=>void;numeric?:boolean}){return <View style={[s.vital,!editable&&s.readOnly]}><Text style={s.vitalLabel}>{label}</Text><View style={s.vitalRow}><TextInput editable={editable} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor="#A1AEAC" keyboardType={numeric?'decimal-pad':'numbers-and-punctuation'} style={s.vitalInput}/><Text style={s.vitalUnit}>{unit}</Text></View></View>}
function Info({icon,title,text}:{icon:React.ComponentProps<typeof Ionicons>['name'];title:string;text:string}){return <View style={s.info}><Ionicons name={icon} size={20} color={colors.primary}/><View style={s.flex}><Text style={s.infoTitle}>{title}</Text><Text style={s.infoText}>{text}</Text></View></View>}
function State({icon,title,text}:{icon:React.ComponentProps<typeof Ionicons>['name'];title:string;text:string}){return <View style={s.state}><Ionicons name={icon} size={30} color={colors.primary}/><Text style={s.stateTitle}>{title}</Text><Text style={s.stateText}>{text}</Text></View>}

const s=StyleSheet.create({patient:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:20,padding:15,flexDirection:'row',alignItems:'center',gap:12},avatar:{width:54,height:54,borderRadius:17,backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},initial:{fontSize:15,fontWeight:'800',color:colors.primary},flex:{flex:1},name:{fontSize:16,fontWeight:'800',color:colors.text},meta:{fontSize:10.5,color:colors.muted,marginTop:4},summary:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:19,padding:15},info:{flexDirection:'row',gap:10},infoTitle:{fontSize:10,fontWeight:'800',color:colors.muted,textTransform:'uppercase'},infoText:{fontSize:12.5,lineHeight:19,color:colors.text,marginTop:4},line:{height:1,backgroundColor:colors.border,marginVertical:14},startCard:{backgroundColor:colors.primarySoft,borderRadius:17,padding:13,flexDirection:'row',alignItems:'center',gap:10},startTitle:{fontSize:12,fontWeight:'800',color:colors.primaryDark},startText:{fontSize:9.5,color:colors.muted,marginTop:3},startButton:{backgroundColor:colors.primary,borderRadius:11,paddingHorizontal:14,paddingVertical:9},startButtonText:{fontSize:11,fontWeight:'800',color:'#fff'},disabled:{opacity:.55},sectionHead:{flexDirection:'row',alignItems:'center',gap:10,marginTop:2},sectionIcon:{width:38,height:38,borderRadius:12,backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},section:{fontSize:15.5,fontWeight:'800',color:colors.text},sectionSub:{fontSize:9,color:colors.muted,marginTop:3},vitals:{flexDirection:'row',flexWrap:'wrap',gap:8},vital:{width:'48.7%',backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:15,padding:12},vitalLabel:{fontSize:9,fontWeight:'800',color:colors.muted,textTransform:'uppercase'},vitalRow:{flexDirection:'row',alignItems:'flex-end',marginTop:5},vitalInput:{flex:1,fontSize:17,fontWeight:'800',color:colors.text,paddingVertical:2},vitalUnit:{fontSize:8.5,color:colors.muted,paddingBottom:5},area:{minHeight:105,backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:16,padding:14,fontSize:13,color:colors.text,textAlignVertical:'top'},readOnly:{backgroundColor:'#F3F6F5',opacity:.85},followUp:{height:53,backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:15,paddingHorizontal:14,flexDirection:'row',alignItems:'center',gap:10},followInput:{flex:1,fontSize:13,fontWeight:'700',color:colors.text},done:{backgroundColor:'#EAF7F0',borderRadius:15,padding:13,flexDirection:'row',alignItems:'center',gap:8},doneText:{flex:1,fontSize:11.5,fontWeight:'700',color:colors.success},state:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:20,padding:24,alignItems:'center',gap:8},stateTitle:{fontSize:15,fontWeight:'800',color:colors.text},stateText:{fontSize:10.5,lineHeight:16,color:colors.muted,textAlign:'center'}});
