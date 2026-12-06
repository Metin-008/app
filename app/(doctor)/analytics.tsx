import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '../../src/components/AppHeader';
import { AppPage } from '../../src/components/AppPage';
import { DoctorVisit, loadDoctorVisits } from '../../src/lib/doctor-data';
import { colors } from '../../src/theme';

type Mode='all'|'Klinikada'|'Onlayn';
const pad=(value:number)=>String(value).padStart(2,'0');
const iso=(date:Date)=>`${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;

export default function Analytics(){
  const[items,setItems]=useState<DoctorVisit[]>([]);
  const[mode,setMode]=useState<Mode>('all');
  const[loading,setLoading]=useState(true);
  useFocusEffect(useCallback(()=>{setLoading(true);loadDoctorVisits().then(setItems).catch(()=>Alert.alert('Hesabat yüklənmədi','Qəbul məlumatlarını yükləmək mümkün olmadı.')).finally(()=>setLoading(false))},[]));
  const now=new Date(),monthPrefix=`${now.getFullYear()}-${pad(now.getMonth()+1)}`;
  const monthly=useMemo(()=>items.filter(item=>(!item.date||item.date.startsWith(monthPrefix))&&(mode==='all'||item.mode===mode)),[items,mode,monthPrefix]);
  const completed=monthly.filter(x=>x.status==='completed');
  const lost=monthly.filter(x=>x.status==='cancelled'||x.status==='no_show');
  const activeTotal=monthly.filter(x=>x.status!=='cancelled').length;
  const completionRate=activeTotal?Math.round(completed.length/activeTotal*100):0;
  const durations=completed.flatMap(item=>item.startedAt&&item.completedAt?[Math.max(0,(new Date(item.completedAt).getTime()-new Date(item.startedAt).getTime())/60000)]:[]).filter(value=>value>0&&value<480);
  const averageDuration=durations.length?Math.round(durations.reduce((sum,value)=>sum+value,0)/durations.length):0;
  const days=useMemo(()=>Array.from({length:7},(_,index)=>{const date=new Date();date.setHours(12,0,0,0);date.setDate(date.getDate()-(6-index));const dateIso=iso(date);return{date:dateIso,label:new Intl.DateTimeFormat('az-AZ',{weekday:'short'}).format(date).replace('.',''),count:items.filter(item=>(item.date??iso(now))===dateIso&&(mode==='all'||item.mode===mode)&&item.status!=='cancelled').length}}),[items,mode]);
  const max=Math.max(1,...days.map(day=>day.count));
  const monthName=new Intl.DateTimeFormat('az-AZ',{month:'long',year:'numeric'}).format(now);

  return <AppPage>
    <AppHeader title="Hesabatlar" subtitle={`${monthName} üzrə real göstəricilər`} back/>
    <View style={s.hero}><View><Text style={s.heroLabel}>BU AY ÜMUMİ QƏBUL</Text><Text style={s.heroValue}>{loading?'—':monthly.length}</Text><Text style={s.heroSub}>{mode==='all'?'Bütün qəbul növləri':mode}</Text></View><View style={s.rate}><Text style={s.rateValue}>{completionRate}%</Text><Text style={s.rateLabel}>tamamlama</Text></View></View>
    <View style={s.switch}>{([['all','Hamısı'],['Klinikada','Klinikada'],['Onlayn','Onlayn']] as [Mode,string][]).map(([value,label])=><Pressable key={value} onPress={()=>setMode(value)} style={[s.switchItem,mode===value&&s.switchOn]}><Text style={[s.switchText,mode===value&&s.switchTextOn]}>{label}</Text></Pressable>)}</View>
    <View style={s.grid}><Metric icon="checkmark-done" value={String(completed.length)} label="Tamamlanıb" color={colors.success} soft="#EAF7F0"/><Metric icon="close-circle-outline" value={String(lost.length)} label="Ləğv / gəlmədi" color={colors.danger} soft="#FFF0EE"/><Metric icon="time-outline" value={averageDuration?`${averageDuration} dəq`:'—'} label="Orta müddət" color="#3975AF" soft="#E9F1FA"/><Metric icon="trending-up-outline" value={`${completionRate}%`} label="Tamamlama" color="#B97421" soft="#FFF1DF"/></View>
    <View style={s.sectionHead}><View><Text style={s.title}>Son 7 gün</Text><Text style={s.sub}>Günlük qəbul sayı</Text></View><View style={s.legend}><View style={s.legendDot}/><Text style={s.legendText}>{mode==='all'?'Bütün qəbullar':mode}</Text></View></View>
    <View style={s.chart}>{days.map(day=><View key={day.date} style={s.column}><Text style={s.barValue}>{day.count||''}</Text><View style={s.track}><View style={[s.bar,{height:`${Math.max(day.count?12:0,day.count/max*100)}%`}]}/></View><Text style={s.day}>{day.label}</Text></View>)}</View>
    <View style={s.breakdown}><Text style={s.title}>Qəbul bölgüsü</Text><Breakdown icon="business-outline" label="Klinikada" value={monthly.filter(x=>x.mode==='Klinikada').length} total={monthly.length} color={colors.primary}/><Breakdown icon="videocam-outline" label="Onlayn" value={monthly.filter(x=>x.mode==='Onlayn').length} total={monthly.length} color="#3975AF"/></View>
    <View style={s.info}><Ionicons name="information-circle" size={20} color={colors.primary}/><Text style={s.infoText}>Statistika yalnız real qəbul statuslarından hesablanır. Orta müddət başlanma və tamamlanma vaxtı olan qəbullara əsaslanır.</Text></View>
  </AppPage>;
}

function Metric({icon,value,label,color,soft}:{icon:React.ComponentProps<typeof Ionicons>['name'];value:string;label:string;color:string;soft:string}){return <View style={s.metric}><View style={[s.metricIcon,{backgroundColor:soft}]}><Ionicons name={icon} size={19} color={color}/></View><Text style={s.value}>{value}</Text><Text style={s.label}>{label}</Text></View>}
function Breakdown({icon,label,value,total,color}:{icon:React.ComponentProps<typeof Ionicons>['name'];label:string;value:number;total:number;color:string}){const width=total?Math.round(value/total*100):0;return <View style={s.breakRow}><View style={s.breakTop}><View style={s.breakName}><Ionicons name={icon} size={16} color={color}/><Text style={s.breakLabel}>{label}</Text></View><Text style={s.breakValue}>{value} · {width}%</Text></View><View style={s.progress}><View style={[s.progressFill,{width:`${width}%`,backgroundColor:color}]}/></View></View>}
const s=StyleSheet.create({hero:{backgroundColor:colors.primaryDark,borderRadius:22,padding:19,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},heroLabel:{fontSize:8.5,fontWeight:'900',letterSpacing:.8,color:'#91D8CD'},heroValue:{fontSize:37,fontWeight:'900',color:'#fff',marginTop:5},heroSub:{fontSize:9.5,color:'#C3DEDA',marginTop:4,textTransform:'capitalize'},rate:{width:84,height:84,borderRadius:42,backgroundColor:'rgba(255,255,255,.1)',borderWidth:7,borderColor:'#5DBD96',alignItems:'center',justifyContent:'center'},rateValue:{fontSize:18,fontWeight:'900',color:'#fff'},rateLabel:{fontSize:7.5,color:'#C3DEDA',marginTop:2},switch:{height:43,borderRadius:14,backgroundColor:'#EAF0EF',padding:4,flexDirection:'row'},switchItem:{flex:1,borderRadius:11,alignItems:'center',justifyContent:'center'},switchOn:{backgroundColor:'#fff',shadowColor:'#173B36',shadowOpacity:.08,shadowRadius:5},switchText:{fontSize:9.5,fontWeight:'800',color:colors.muted},switchTextOn:{color:colors.primary},grid:{flexDirection:'row',flexWrap:'wrap',gap:9},metric:{width:'48.6%',backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:18,padding:14},metricIcon:{width:36,height:36,borderRadius:12,alignItems:'center',justifyContent:'center'},value:{fontSize:20,fontWeight:'900',color:colors.text,marginTop:9},label:{fontSize:9.5,color:colors.muted,marginTop:3},sectionHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},title:{fontSize:17,fontWeight:'800',color:colors.text},sub:{fontSize:9.5,color:colors.muted,marginTop:3},legend:{flexDirection:'row',alignItems:'center',gap:5},legendDot:{width:7,height:7,borderRadius:4,backgroundColor:colors.primary},legendText:{fontSize:8.5,color:colors.muted},chart:{height:180,backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:20,paddingHorizontal:13,paddingVertical:15,flexDirection:'row',alignItems:'flex-end',justifyContent:'space-between'},column:{flex:1,height:'100%',alignItems:'center',justifyContent:'flex-end'},barValue:{height:16,fontSize:8.5,fontWeight:'800',color:colors.primary},track:{height:112,width:20,borderRadius:7,backgroundColor:'#EDF3F2',justifyContent:'flex-end',overflow:'hidden'},bar:{width:'100%',borderRadius:7,backgroundColor:colors.primary},day:{fontSize:8,color:colors.muted,marginTop:6,textTransform:'capitalize'},breakdown:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:20,padding:15,gap:16},breakRow:{gap:7},breakTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},breakName:{flexDirection:'row',alignItems:'center',gap:7},breakLabel:{fontSize:11,fontWeight:'700',color:colors.text},breakValue:{fontSize:9.5,fontWeight:'800',color:colors.muted},progress:{height:7,borderRadius:4,backgroundColor:'#EDF2F1',overflow:'hidden'},progressFill:{height:'100%',borderRadius:4},info:{backgroundColor:colors.primarySoft,borderRadius:15,padding:13,flexDirection:'row',gap:8},infoText:{flex:1,fontSize:10,lineHeight:16,color:colors.primaryDark}});
