import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection,doc,getDocs,serverTimestamp,writeBatch } from 'firebase/firestore';
import { getFirebaseServices,isFirebaseConfigured } from './firebase';
import { UserRole,UserStatus } from '../types/models';
export type AdminUser={id:string;fullName:string;email:string;phone:string;role:UserRole;status:UserStatus;createdAt:string};
const KEY='@klinika/admin-users';
const seed:AdminUser[]=[
 {id:'p1',fullName:'Kamran Quliyev',email:'kamran@example.com',phone:'+994 50 555 12 34',role:'patient',status:'active',createdAt:'2026-09-12T10:00:00Z'},
 {id:'d1',fullName:'Dr. Aysel Məmmədova',email:'aysel@example.com',phone:'+994 50 555 20 40',role:'doctor',status:'active',createdAt:'2026-08-04T09:00:00Z'},
 {id:'d2',fullName:'Dr. Səbinə Rzayeva',email:'sabina@example.com',phone:'',role:'doctor',status:'pending',createdAt:'2026-11-26T08:00:00Z'},
 {id:'p2',fullName:'Rauf Məmmədov',email:'rauf@example.com',phone:'+994 50 777 32 18',role:'patient',status:'blocked',createdAt:'2026-10-18T11:00:00Z'},
];
const demo=()=>!isFirebaseConfigured||process.env.EXPO_PUBLIC_DEMO_MODE==='true';
export async function loadAdminUsers():Promise<AdminUser[]>{if(demo()){const raw=await AsyncStorage.getItem(KEY);if(raw)try{return JSON.parse(raw)}catch{}await AsyncStorage.setItem(KEY,JSON.stringify(seed));return seed}const{db}=getFirebaseServices(),snap=await getDocs(collection(db,'users'));return snap.docs.map(x=>{const u=x.data();return{id:x.id,fullName:u.fullName??'Adsız istifadəçi',email:u.email??'',phone:u.phone??'',role:u.role??'patient',status:u.status??'active',createdAt:u.createdAt??''} as AdminUser}).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))}
export async function setAdminUserStatus(user:AdminUser,status:UserStatus){if(demo()){const items=await loadAdminUsers();await AsyncStorage.setItem(KEY,JSON.stringify(items.map(x=>x.id===user.id?{...x,status}:x)));return}const{auth,db}=getFirebaseServices();if(user.id===auth.currentUser?.uid)throw new Error('Öz admin hesabınızı bloklamaq olmaz.');const batch=writeBatch(db);batch.update(doc(db,'users',user.id),{status,updatedAt:new Date().toISOString()});batch.set(doc(collection(db,'audit_logs')),{action:'user_status_changed',targetId:user.id,targetName:user.fullName,from:user.status,to:status,actorId:auth.currentUser?.uid??null,createdAt:serverTimestamp()});await batch.commit()}
