import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection,doc,getDocs,serverTimestamp,writeBatch } from 'firebase/firestore';
import { getFirebaseServices,isFirebaseConfigured } from './firebase';

export type AdminAppointmentStatus='scheduled'|'in_progress'|'completed'|'cancelled'|'no_show';
export type AdminAppointment={id:string;patient:string;doctor:string;patientId:string;doctorId:string;date:string;time:string;endTime:string;status:AdminAppointmentStatus;mode:'clinic'|'online';complaint:string;specialty:string;hospital:string;queue:number};
const KEY='@klinika/admin-appointments';
const today=()=>new Date().toISOString().slice(0,10);
const seed:AdminAppointment[]=[
 {id:'a1',patient:'Kamran Quliyev',doctor:'Dr. Aysel Məmmədova',patientId:'p1',doctorId:'d1',date:today(),time:'14:30',endTime:'15:00',status:'scheduled',mode:'clinic',complaint:'Sinə nahiyəsində ağrı',specialty:'Kardiologiya',hospital:'Mərkəzi Klinika',queue:12},
 {id:'a2',patient:'Leyla Hüseynova',doctor:'Dr. Aysel Məmmədova',patientId:'p2',doctorId:'d1',date:today(),time:'09:30',endTime:'10:00',status:'in_progress',mode:'clinic',complaint:'Ürək döyüntüsünün artması',specialty:'Kardiologiya',hospital:'Mərkəzi Klinika',queue:2},
 {id:'a3',patient:'Nərmin Vəliyeva',doctor:'Dr. Nigar Həsənli',patientId:'p3',doctorId:'d2',date:today(),time:'10:00',endTime:'10:30',status:'completed',mode:'online',complaint:'Uşaq müayinəsi',specialty:'Pediatriya',hospital:'Ailə Klinikası',queue:3},
];
const demo=()=>!isFirebaseConfigured||process.env.EXPO_PUBLIC_DEMO_MODE==='true';
export async function loadAdminAppointments():Promise<AdminAppointment[]>{
 if(demo()){const raw=await AsyncStorage.getItem(KEY);if(raw)try{return JSON.parse(raw)}catch{}await AsyncStorage.setItem(KEY,JSON.stringify(seed));return seed}
 const{db}=getFirebaseServices(),snap=await getDocs(collection(db,'appointments'));
 return snap.docs.map(item=>{const x=item.data();return{id:item.id,patient:x.patientName??x.patient??'Pasiyent',doctor:x.doctorName??x.doctor??'Həkim',patientId:x.patientId??'',doctorId:x.doctorId??'',date:x.date??'',time:x.startTime??x.time??'',endTime:x.endTime??'',status:x.status??'scheduled',mode:x.mode==='online'?'online':'clinic',complaint:x.complaint??'Qeyd edilməyib',specialty:x.specialty??'',hospital:x.hospital??x.clinicName??'',queue:x.queueNumber??x.queue??0} as AdminAppointment}).sort((a,b)=>`${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
}
export async function setAdminAppointmentStatus(item:AdminAppointment,status:AdminAppointmentStatus){
 if(demo()){const items=await loadAdminAppointments(),next=items.map(x=>x.id===item.id?{...x,status}:x);await AsyncStorage.setItem(KEY,JSON.stringify(next));return}
 const{auth,db}=getFirebaseServices(),batch=writeBatch(db);
 batch.update(doc(db,'appointments',item.id),{status,updatedAt:new Date().toISOString()});
 batch.set(doc(collection(db,'audit_logs')),{action:'appointment_status_changed',targetId:item.id,targetName:`${item.patient} — ${item.doctor}`,from:item.status,to:status,actorId:auth.currentUser?.uid??null,createdAt:serverTimestamp()});
 await batch.commit();
}
