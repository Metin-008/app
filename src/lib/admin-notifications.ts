import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection,doc,getDocs,query,updateDoc,where,writeBatch } from 'firebase/firestore';
import { getFirebaseServices,isFirebaseConfigured } from './firebase';
export type AdminNotification={id:string;title:string;text:string;createdAt:string;type:string;unread:boolean;route:string};
const KEY='@klinika/admin-notifications';
const seed:AdminNotification[]=[
 {id:'n1',title:'Həkim təsdiqi gözləyir',text:'Yeni həkim müraciətinin sənədlərini yoxlayın.',createdAt:new Date(Date.now()-5*60000).toISOString(),type:'doctor',unread:true,route:'/(admin)/verify-doctors'},
 {id:'n2',title:'Anbar xəbərdarlığı',text:'Bəzi məhsullar minimum ehtiyat həddinə çatıb.',createdAt:new Date(Date.now()-22*60000).toISOString(),type:'inventory',unread:true,route:'/(admin)/inventory'},
 {id:'n3',title:'Gündəlik hesabat hazırdır',text:'Qəbul və maliyyə göstəricilərini nəzərdən keçirin.',createdAt:new Date(Date.now()-86400000).toISOString(),type:'report',unread:false,route:'/(admin)/reports'},
];
const listeners=new Set<(count:number)=>void>();
function emit(items:AdminNotification[]){const count=items.filter(x=>x.unread).length;listeners.forEach(fn=>fn(count))}
export function subscribeAdminUnread(fn:(count:number)=>void){listeners.add(fn);return()=>{listeners.delete(fn)}}
const demo=()=>!isFirebaseConfigured||process.env.EXPO_PUBLIC_DEMO_MODE==='true';
async function demoItems(){const raw=await AsyncStorage.getItem(KEY);if(raw)try{return JSON.parse(raw) as AdminNotification[]}catch{}await AsyncStorage.setItem(KEY,JSON.stringify(seed));return seed}
export async function loadAdminNotifications():Promise<AdminNotification[]>{let items:AdminNotification[];if(demo())items=await demoItems();else{const{auth,db}=getFirebaseServices();if(!auth.currentUser)return[];const snap=await getDocs(query(collection(db,'notifications'),where('recipientId','==',auth.currentUser.uid)));items=snap.docs.map(x=>{const n=x.data();return{id:x.id,title:n.title??'Bildiriş',text:n.text??'',createdAt:n.createdAt??'',type:n.type??'system',unread:n.unread!==false,route:n.route??'/(admin)/overview'}}).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))}emit(items);return items}
export async function markAdminNotificationRead(id:string){const items=await loadAdminNotifications(),next=items.map(x=>x.id===id?{...x,unread:false}:x);if(demo())await AsyncStorage.setItem(KEY,JSON.stringify(next));else{const{db}=getFirebaseServices();await updateDoc(doc(db,'notifications',id),{unread:false,readAt:new Date().toISOString()})}emit(next)}
export async function markAllAdminNotificationsRead(){const items=await loadAdminNotifications(),next=items.map(x=>({...x,unread:false}));if(demo())await AsyncStorage.setItem(KEY,JSON.stringify(next));else{const{db}=getFirebaseServices(),batch=writeBatch(db);items.filter(x=>x.unread).forEach(x=>batch.update(doc(db,'notifications',x.id),{unread:false,readAt:new Date().toISOString()}));await batch.commit()}emit(next)}
