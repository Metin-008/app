import AsyncStorage from '@react-native-async-storage/async-storage';
import { addDoc, collection, doc, getDocs, query, updateDoc, where, writeBatch } from 'firebase/firestore';
import { getFirebaseServices, isFirebaseConfigured } from './firebase';

const LOCAL_KEY='@klinika/doctor-notifications';
const PATIENT_LOCAL_KEY='@klinika/patient-notifications';
export type NotificationType='appointment'|'cancelled'|'patient'|'review'|'schedule';
export type DoctorNotification={id:string;title:string;text:string;createdAt:string;type:NotificationType;unread:boolean;route:string};
export const demoNotifications:DoctorNotification[]=[
  {id:'d1',title:'Yeni qəbul yaradıldı',text:'Murad İsmayılov sabah saat 10:00 üçün qəbul götürdü.',createdAt:new Date(Date.now()-5*60000).toISOString(),type:'appointment',unread:true,route:'/(doctor)/calendar'},
  {id:'d2',title:'Pasiyent qəbulu ləğv etdi',text:'Rauf Məmmədov saat 15:30 qəbulunu ləğv etdi.',createdAt:new Date(Date.now()-38*60000).toISOString(),type:'cancelled',unread:true,route:'/(doctor)/calendar'},
  {id:'d3',title:'Yeni pasiyent qeydi',text:'Pasiyentin tibbi məlumatları və müraciət səbəbi əlavə edildi.',createdAt:new Date(Date.now()-2*3600000).toISOString(),type:'patient',unread:true,route:'/(doctor)/patients'},
  {id:'d4',title:'Yeni rəy aldınız',text:'Tamamlanmış qəbul üçün 5 ulduzlu yeni rəy yazıldı.',createdAt:new Date(Date.now()-86400000).toISOString(),type:'review',unread:false,route:'/(doctor)/reviews'},
];
const patientDemoNotifications:DoctorNotification[]=[{id:'p-welcome',title:'Klinika kabinetiniz hazırdır',text:'Qəbullar, həkim qeydləri və tibbi yeniliklər burada görünəcək.',createdAt:new Date().toISOString(),type:'patient',unread:true,route:'/(patient)/home'}];

async function loadLocal(key:string,seedItems:DoctorNotification[]){const raw=await AsyncStorage.getItem(key);if(!raw){await AsyncStorage.setItem(key,JSON.stringify(seedItems));return seedItems}try{return JSON.parse(raw) as DoctorNotification[]}catch{return seedItems}}
async function addLocal(key:string,item:Omit<DoctorNotification,'id'|'createdAt'|'unread'>){const items=await loadLocal(key,[]),next:DoctorNotification={...item,id:`local-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,createdAt:new Date().toISOString(),unread:true};await AsyncStorage.setItem(key,JSON.stringify([next,...items]));return next}

export async function loadDoctorNotifications():Promise<DoctorNotification[]>{
  if(isFirebaseConfigured){
    const{auth,db}=getFirebaseServices();
    if(auth.currentUser){
      const snapshot=await getDocs(query(collection(db,'notifications'),where('recipientId','==',auth.currentUser.uid)));
      return snapshot.docs.map(item=>{const data=item.data();return{id:item.id,title:data.title,text:data.text,createdAt:data.createdAt,type:data.type??'appointment',unread:data.unread!==false,route:data.route??'/(doctor)/calendar'}}).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
    }
  }
  return loadLocal(LOCAL_KEY,demoNotifications);
}

export async function addLocalDoctorNotification(item:Omit<DoctorNotification,'id'|'createdAt'|'unread'>){return addLocal(LOCAL_KEY,item)}

export async function loadPatientNotifications():Promise<DoctorNotification[]>{
  if(isFirebaseConfigured){const{auth,db}=getFirebaseServices();if(auth.currentUser){const snapshot=await getDocs(query(collection(db,'notifications'),where('recipientId','==',auth.currentUser.uid)));return snapshot.docs.map(item=>{const data=item.data();return{id:item.id,title:data.title,text:data.text,createdAt:data.createdAt,type:data.type??'appointment',unread:data.unread!==false,route:data.route??'/(patient)/home'}}).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))}}
  return loadLocal(PATIENT_LOCAL_KEY,patientDemoNotifications);
}
export async function markPatientNotificationRead(id:string){if(isFirebaseConfigured){const{auth,db}=getFirebaseServices();if(auth.currentUser){await updateDoc(doc(db,'notifications',id),{unread:false,readAt:new Date().toISOString()});return}}const items=await loadPatientNotifications();await AsyncStorage.setItem(PATIENT_LOCAL_KEY,JSON.stringify(items.map(item=>item.id===id?{...item,unread:false}:item)))}
export async function markAllPatientNotificationsRead(items:DoctorNotification[]){if(isFirebaseConfigured){const{auth,db}=getFirebaseServices();if(auth.currentUser){const batch=writeBatch(db);items.filter(x=>x.unread).forEach(item=>batch.update(doc(db,'notifications',item.id),{unread:false,readAt:new Date().toISOString()}));await batch.commit();return}}await AsyncStorage.setItem(PATIENT_LOCAL_KEY,JSON.stringify(items.map(item=>({...item,unread:false}))))}

export async function markDoctorNotificationRead(id:string){
  if(isFirebaseConfigured){
    const{auth,db}=getFirebaseServices();
    if(auth.currentUser){await updateDoc(doc(db,'notifications',id),{unread:false,readAt:new Date().toISOString()});return}
  }
  const items=await loadDoctorNotifications();
  await AsyncStorage.setItem(LOCAL_KEY,JSON.stringify(items.map(item=>item.id===id?{...item,unread:false}:item)));
}

export async function markAllDoctorNotificationsRead(items:DoctorNotification[]){
  if(isFirebaseConfigured){
    const{auth,db}=getFirebaseServices();
    if(auth.currentUser){const batch=writeBatch(db);items.filter(x=>x.unread).forEach(item=>batch.update(doc(db,'notifications',item.id),{unread:false,readAt:new Date().toISOString()}));await batch.commit();return}
  }
  await AsyncStorage.setItem(LOCAL_KEY,JSON.stringify(items.map(item=>({...item,unread:false}))));
}

export async function notifyPatientAboutAppointment(input:{patientId:string;appointmentId:string;title:string;text:string;route?:string}){
  if(isFirebaseConfigured){const{auth,db}=getFirebaseServices();if(auth.currentUser){await addDoc(collection(db,'notifications'),{recipientId:input.patientId,senderId:auth.currentUser.uid,appointmentId:input.appointmentId,title:input.title,text:input.text,type:'appointment',route:input.route??`/(patient)/appointment/${input.appointmentId}`,unread:true,createdAt:new Date().toISOString()});return}}
  await addLocal(PATIENT_LOCAL_KEY,{title:input.title,text:input.text,type:'appointment',route:input.route??`/(patient)/appointment/${input.appointmentId}`});
}
