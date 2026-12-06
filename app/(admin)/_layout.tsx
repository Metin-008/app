import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { router,Stack,usePathname } from 'expo-router';
import { useEffect,useState } from 'react';
import { Animated,Pressable,StyleSheet,Text,View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProtectedLayout } from '../../src/components/ProtectedLayout';
import { useNavigationBarMotion } from '../../src/hooks/useNavigationBarMotion';
import { loadPendingDoctors } from '../../src/lib/admin-doctor-verification';
import { colors } from '../../src/theme';
type Icon=React.ComponentProps<typeof Ionicons>['name'];
const tabs:{path:string;href:string;label:string;icon:Icon;active:Icon}[]=[
 {path:'/overview',href:'/(admin)/overview',label:'İcmal',icon:'grid-outline',active:'grid'},
 {path:'/verify-doctors',href:'/(admin)/verify-doctors',label:'Həkimlər',icon:'medkit-outline',active:'medkit'},
 {path:'/all-appointments',href:'/(admin)/all-appointments',label:'Qəbullar',icon:'calendar-outline',active:'calendar'},
 {path:'/departments',href:'/(admin)/departments',label:'Şöbələr',icon:'layers-outline',active:'layers'},
 {path:'/hospitals',href:'/(admin)/hospitals',label:'Xəstəxanalar',icon:'business-outline',active:'business'},
];
export default function AdminLayout(){
 const path=usePathname(),insets=useSafeAreaInsets(),motion=useNavigationBarMotion(path),show=tabs.some(x=>x.path===path),[pending,setPending]=useState(0);
 useEffect(()=>{loadPendingDoctors().then(x=>setPending(x.length)).catch(()=>setPending(0))},[path]);
 const height=motion.interpolate({inputRange:[0,1],outputRange:[72,50]}),margin=motion.interpolate({inputRange:[0,1],outputRange:[13,44]}),radius=motion.interpolate({inputRange:[0,1],outputRange:[28,25]}),labelOpacity=motion.interpolate({inputRange:[0,.42,1],outputRange:[1,0,0]}),iconScale=motion.interpolate({inputRange:[0,1],outputRange:[1,.94]}),iconY=motion.interpolate({inputRange:[0,1],outputRange:[-6,0]}),barY=motion.interpolate({inputRange:[0,1],outputRange:[0,10]});
 return <ProtectedLayout role="admin"><View style={s.root}><Stack screenOptions={{headerShown:false,animation:'fade_from_bottom',animationDuration:180}}/>{show&&<Animated.View pointerEvents="box-none" style={[s.area,{height:Animated.add(height,insets.bottom+7),paddingBottom:Math.max(3,insets.bottom),paddingHorizontal:margin,transform:[{translateY:barY}]}]}><Animated.View style={[s.bar,{height,borderRadius:radius}]}><BlurView intensity={88} tint="light" style={s.blur}/>{tabs.map(t=>{const active=path===t.path;return <Pressable key={t.path} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{selected:active}} onPress={()=>!active&&router.replace(t.href as never)} style={({pressed})=>[s.tab,pressed&&s.pressed]}><Animated.View style={[s.icon,active&&s.iconOn,{transform:[{translateY:iconY},{scale:iconScale}]}]}><Ionicons name={active?t.active:t.icon} size={20} color={active?'#fff':'#526966'}/>{t.path==='/verify-doctors'&&pending>0&&<View style={s.badge}><Text style={s.badgeText}>{pending>9?'9+':pending}</Text></View>}</Animated.View><Animated.Text numberOfLines={1} style={[s.label,active&&s.labelOn,{opacity:labelOpacity}]}>{t.label}</Animated.Text></Pressable>})}</Animated.View></Animated.View>}</View></ProtectedLayout>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:colors.background},area:{position:'absolute',left:0,right:0,bottom:0,justifyContent:'flex-end'},bar:{borderWidth:1,borderColor:'rgba(255,255,255,.94)',backgroundColor:'rgba(248,252,251,.78)',flexDirection:'row',shadowColor:'#092F2B',shadowOpacity:.2,shadowRadius:24,shadowOffset:{width:0,height:8},elevation:18,overflow:'hidden'},blur:{position:'absolute',left:0,right:0,top:0,bottom:0,overflow:'hidden'},tab:{flex:1,alignItems:'center',justifyContent:'center'},pressed:{transform:[{scale:.93}],opacity:.7},icon:{width:36,height:31,borderRadius:13,alignItems:'center',justifyContent:'center'},iconOn:{backgroundColor:colors.primary,shadowColor:colors.primaryDark,shadowOpacity:.22,shadowRadius:7,shadowOffset:{width:0,height:3}},label:{position:'absolute',bottom:6,fontSize:9.5,fontWeight:'600',color:'#728481'},labelOn:{color:colors.primaryDark,fontWeight:'900'},badge:{position:'absolute',right:-5,top:-5,minWidth:18,height:18,borderRadius:9,backgroundColor:'#E25C51',borderWidth:2,borderColor:'#fff',paddingHorizontal:3,alignItems:'center',justifyContent:'center'},badgeText:{fontSize:9,fontWeight:'900',color:'#fff'}});
