import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { useAuth } from '../context/AuthContext';
import { loadEditableDoctorProfile } from '../lib/doctor-profile-data';

type AccountRole='doctor'|'patient'|'admin';

export function DoctorAccountMenu(){return <AccountMenu role="doctor"/>}
export function PatientAccountMenu(){return <AccountMenu role="patient"/>}
export function AdminAccountMenu(){return <AccountMenu role="admin"/>}

function AccountMenu({role}:{role:AccountRole}){
  const[open,setOpen]=useState(false);
  const[mounted,setMounted]=useState(false);
  const animation=useRef(new Animated.Value(0)).current;
  const[doctorDetail,setDoctorDetail]=useState({specialty:'Həkim',accepting:true});
  const {profile,logout:signOut}=useAuth();
  const doctor=role==='doctor';
  const admin=role==='admin';
  const fallbackName=doctor?'Həkim':admin?'Administrator':'Pasiyent';
  const name=profile?.fullName||fallbackName;
  const initials=name.split(' ').filter(Boolean).map(x=>x[0]).join('').slice(0,2).toLocaleUpperCase('az');
  useEffect(()=>{if(doctor&&open)loadEditableDoctorProfile().then(value=>setDoctorDetail({specialty:value.specialty||'Həkim',accepting:value.acceptingNewPatients})).catch(()=>undefined)},[doctor,open]);
  useEffect(()=>{if(!mounted)return;Animated.timing(animation,{toValue:open?1:0,duration:open?280:190,easing:open?Easing.out(Easing.back(1.05)):Easing.inOut(Easing.quad),useNativeDriver:true}).start(({finished})=>{if(finished&&!open)setMounted(false)})},[animation,mounted,open]);
  const account={initials,name,detail:doctor?`${doctorDetail.specialty} · ${doctorDetail.accepting?'Qəbula açıq':'Qəbul bağlıdır'}`:admin?'Administrator · Aktiv hesab':'Pasiyent · Aktiv hesab'};
  const show=()=>{setMounted(true);requestAnimationFrame(()=>setOpen(true))};
  const hide=()=>setOpen(false);
  const go=(path:string)=>{hide();setTimeout(()=>router.push(path as never),170)};
  const logout=()=>{hide();setTimeout(()=>Alert.alert('Hesabdan çıxış',`${doctor?'Həkim':admin?'Admin':'Pasiyent'} hesabından çıxmaq istədiyinizə əminsiniz?`, [{text:'Ləğv et',style:'cancel'},{text:'Çıxış et',style:'destructive',onPress:async()=>{try{await signOut();router.replace('/(auth)/role-select')}catch{Alert.alert('Xəta','Hesabdan çıxmaq mümkün olmadı. Yenidən cəhd edin.')}}}]),170)};
  const menuStyle={opacity:animation,transform:[{translateY:animation.interpolate({inputRange:[0,1],outputRange:[-18,0]})},{translateX:animation.interpolate({inputRange:[0,1],outputRange:[12,0]})},{scale:animation.interpolate({inputRange:[0,1],outputRange:[.88,1]})}]};
  return <><Pressable accessibilityRole="button" accessibilityLabel={`${doctor?'Həkim':admin?'Admin':'Pasiyent'} hesab menyusu`} onPress={show} style={({pressed})=>[s.avatarShell,pressed&&s.pressed]}><View style={s.avatar}><Text style={s.avatarText}>{account.initials}</Text></View><View style={[s.online,doctor&&!doctorDetail.accepting&&s.offline]}/></Pressable>
  <Modal visible={mounted} transparent animationType="none" onRequestClose={hide}><Animated.View style={[s.backdrop,{opacity:animation}]}><Pressable onPress={hide} style={StyleSheet.absoluteFill}/><Animated.View style={[s.menu,menuStyle]}><View style={s.notch}/><View style={s.identity}><View style={s.largeAvatar}><Text style={s.largeAvatarText}>{account.initials}</Text><View style={s.verified}><Ionicons name="checkmark" size={10} color="#fff"/></View></View><View style={s.flex}><Text style={s.name}>{account.name}</Text><Text style={s.role}>{account.detail}</Text></View></View><View style={s.line}/>
    {!admin&&<MenuItem icon="person-outline" label="Profilim" onPress={()=>go(doctor?'/(doctor)/profile':'/(patient)/profile')}/>} 
    <MenuItem icon="settings-outline" label="Ayarlar" onPress={()=>go(doctor?'/(doctor)/settings':admin?'/(admin)/settings':'/(patient)/notification-settings')}/>
    <View style={s.line}/><MenuItem icon="log-out-outline" label="Hesabdan çıxış" danger onPress={logout}/></Animated.View></Animated.View></Modal></>;
}
function MenuItem({icon,label,onPress,danger=false}:{icon:React.ComponentProps<typeof Ionicons>['name'];label:string;onPress:()=>void;danger?:boolean}){return <Pressable onPress={onPress} style={({pressed})=>[s.item,pressed&&s.itemPressed]}><View style={[s.itemIcon,danger&&s.dangerIcon]}><Ionicons name={icon} size={18} color={danger?colors.danger:colors.primary}/></View><Text style={[s.itemText,danger&&{color:colors.danger}]}>{label}</Text>{!danger&&<Ionicons name="chevron-forward" size={16} color="#9AA8A6"/>}</Pressable>}
const s=StyleSheet.create({avatarShell:{width:46,height:46,borderRadius:23,backgroundColor:'#fff',borderWidth:1,borderColor:'#D8E9E5',padding:3,alignItems:'center',justifyContent:'center',shadowColor:colors.primary,shadowOpacity:.18,shadowRadius:10,shadowOffset:{width:0,height:5},elevation:5},avatar:{width:38,height:38,borderRadius:19,backgroundColor:colors.primary,alignItems:'center',justifyContent:'center'},pressed:{opacity:.82,transform:[{scale:.92}]},avatarText:{fontSize:12,fontWeight:'900',letterSpacing:.3,color:'#fff'},online:{position:'absolute',right:0,bottom:0,width:13,height:13,borderRadius:7,backgroundColor:'#39AA78',borderWidth:2.5,borderColor:'#fff'},offline:{backgroundColor:'#D08B37'},backdrop:{flex:1,backgroundColor:'rgba(13,38,35,.24)'},menu:{position:'absolute',right:14,top:66,width:276,borderRadius:24,borderWidth:1,borderColor:'rgba(255,255,255,.96)',backgroundColor:'rgba(255,255,255,.985)',padding:10,shadowColor:'#102F2C',shadowOpacity:.25,shadowRadius:26,shadowOffset:{width:0,height:12},elevation:22},notch:{position:'absolute',right:17,top:-6,width:14,height:14,backgroundColor:'#fff',borderLeftWidth:1,borderTopWidth:1,borderColor:'rgba(255,255,255,.96)',transform:[{rotate:'45deg'}]},identity:{padding:9,flexDirection:'row',alignItems:'center',gap:12},largeAvatar:{width:48,height:48,borderRadius:24,backgroundColor:colors.primary,alignItems:'center',justifyContent:'center',borderWidth:3,borderColor:colors.primarySoft},largeAvatarText:{fontSize:13,fontWeight:'900',color:'#fff'},verified:{position:'absolute',right:-3,bottom:-2,width:18,height:18,borderRadius:9,backgroundColor:colors.success,borderWidth:2,borderColor:'#fff',alignItems:'center',justifyContent:'center'},flex:{flex:1},name:{fontSize:13,fontWeight:'800',color:colors.text},role:{fontSize:9.5,color:colors.success,marginTop:4},line:{height:1,backgroundColor:colors.border,marginVertical:5},item:{height:49,borderRadius:14,paddingHorizontal:7,flexDirection:'row',alignItems:'center',gap:10},itemPressed:{backgroundColor:'#F2F7F6',transform:[{scale:.985}]},itemIcon:{width:35,height:35,borderRadius:12,backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},dangerIcon:{backgroundColor:'#FFF0EF'},itemText:{flex:1,fontSize:12,fontWeight:'700',color:colors.text}});
