import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '../../src/components/AppHeader';
import { AppPage } from '../../src/components/AppPage';
import { FadeIn } from '../../src/components/Motion';
import { Badge, Card } from '../../src/components/Ui';
import { colors } from '../../src/theme';

const analyses = [
  { id:'blood', title:'Ümumi qan analizi', date:'20 noyabr 2026', clinic:'Klinika laboratoriyası', status:'Hazırdır', icon:'water-outline' },
  { id:'bio', title:'Biokimyəvi qan analizi', date:'20 noyabr 2026', clinic:'Klinika laboratoriyası', status:'Hazırdır', icon:'flask-outline' },
  { id:'ecg', title:'EKQ nəticəsi', date:'24 noyabr 2026', clinic:'Kardiologiya şöbəsi', status:'Gözlənilir', icon:'pulse-outline' },
] as const;

export default function Analyses() { return <AppPage><AppHeader title="Analizlərim" subtitle="Laborator nəticələr və müayinələr" back />
  <View style={s.summary}><View><Text style={s.summaryValue}>2</Text><Text style={s.summaryLabel}>Hazır nəticə</Text></View><View style={s.line}/><View><Text style={s.summaryValue}>1</Text><Text style={s.summaryLabel}>Gözlənilən</Text></View><Ionicons name="document-text-outline" size={38} color="#B8D9D4" /></View>
  {analyses.map((item,index)=><FadeIn key={item.title} delay={index*70}>{item.status==='Hazırdır' ? <Link href={{pathname:'/(patient)/analysis/[id]',params:{id:item.id}}} asChild><Pressable><Card><View style={s.row}><View style={s.icon}><Ionicons name={item.icon} size={23} color={colors.primary}/></View><View style={s.flex}><Text style={s.title}>{item.title}</Text><Text style={s.meta}>{item.clinic}</Text><Text style={s.date}>{item.date}</Text></View><Badge tone="success">Hazırdır</Badge></View><View style={s.open}><Text style={s.openText}>Nəticəyə bax</Text><Ionicons name="arrow-forward" size={17} color={colors.primary}/></View></Card></Pressable></Link> : <Card><View style={s.row}><View style={s.icon}><Ionicons name={item.icon} size={23} color={colors.primary}/></View><View style={s.flex}><Text style={s.title}>{item.title}</Text><Text style={s.meta}>{item.clinic}</Text><Text style={s.date}>{item.date}</Text></View><Badge tone="warning">Gözlənilir</Badge></View></Card>}</FadeIn>)}
  </AppPage>; }
const s=StyleSheet.create({summary:{backgroundColor:colors.primaryDark,borderRadius:22,padding:19,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},summaryValue:{fontSize:25,fontWeight:'800',color:'#fff'},summaryLabel:{fontSize:11,color:'#C8E5E1',marginTop:3},line:{width:1,height:38,backgroundColor:'rgba(255,255,255,.2)'},row:{flexDirection:'row',alignItems:'center',gap:12},icon:{width:48,height:48,borderRadius:15,backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},flex:{flex:1},title:{fontSize:14,fontWeight:'700',color:colors.text},meta:{fontSize:11,color:colors.muted,marginTop:3},date:{fontSize:10,color:'#8A9A97',marginTop:3},open:{borderTopWidth:1,borderTopColor:colors.border,marginTop:7,paddingTop:12,flexDirection:'row',justifyContent:'space-between'},openText:{fontSize:13,fontWeight:'700',color:colors.primary}});
