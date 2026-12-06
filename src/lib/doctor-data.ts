import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, doc, getDoc, getDocs, query, updateDoc, where, writeBatch } from 'firebase/firestore';
import { getFirebaseServices, isFirebaseConfigured } from './firebase';
import { loadAppointments, LocalAppointment, updateAppointment } from './patient-data';

export type VisitStatus='waiting'|'in_progress'|'completed'|'cancelled'|'no_show';
export type VitalSigns={bloodPressure?:string;pulse?:string;temperature?:string;weight?:string};
export type DoctorVisit={
  id:string; doctorId:string; patientId:string; patient:string; age:number; bloodType:string; phone:string;
  date?:string; time:string; endTime?:string; queue:number; mode:'Klinikada'|'Onlayn'; complaint:string; allergies:string[];
  status:VisitStatus; diagnosis?:string; note?:string; prescription?:string; vitalSigns?:VitalSigns;
  requestedTests?:string; followUpDate?:string; startedAt?:string; completedAt?:string; meetingUrl?:string;
};

const KEY='@klinika/doctor-visits';
const slotId=(doctorId:string,date:string,time:string)=>`${encodeURIComponent(doctorId)}_${date}_${time.replace(':','-')}`;
const now=new Date(),TODAY=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
const seed:DoctorVisit[]=[
  {id:'v1',doctorId:'demo-doctor',patientId:'p1',patient:'Kamran Quliyev',age:34,bloodType:'A Rh+',phone:'+994 50 555 12 34',date:TODAY,time:'09:00',queue:1,mode:'Klinikada',complaint:'Sinə nahiyəsində vaxtaşırı ağrı',allergies:['Penisilin'],status:'completed',diagnosis:'Funksional taxikardiya şübhəsi',note:'EKQ və exokardioqrafiya tövsiyə edildi.',prescription:'Maqnezium B6 — gündə 1 dəfə, 30 gün.'},
  {id:'v2',doctorId:'demo-doctor',patientId:'p2',patient:'Leyla Hüseynova',age:34,bloodType:'A Rh+',phone:'+994 55 421 18 29',time:'09:30',queue:2,mode:'Klinikada',complaint:'Ürək döyüntüsünün artması və halsızlıq',allergies:['Penisilin'],status:'in_progress'},
  {id:'v3',doctorId:'demo-doctor',patientId:'p3',patient:'Murad İsmayılov',age:41,bloodType:'B Rh+',phone:'+994 70 300 44 11',time:'10:00',queue:3,mode:'Onlayn',complaint:'Nəfəs darlığı və tez yorulma',allergies:[],status:'waiting'},
  {id:'v4',doctorId:'demo-doctor',patientId:'p4',patient:'Nigar Əliyeva',age:29,bloodType:'O Rh+',phone:'+994 51 222 67 90',time:'10:30',queue:4,mode:'Klinikada',complaint:'Profilaktik kardioloji müayinə',allergies:['Toz'],status:'waiting'},
  {id:'v5',doctorId:'demo-doctor',patientId:'p5',patient:'Rauf Məmmədov',age:57,bloodType:'AB Rh+',phone:'+994 50 777 32 18',time:'11:00',queue:5,mode:'Klinikada',complaint:'Yüksək arterial təzyiq',allergies:[],status:'waiting'},
];

function firebaseUser(){
  if(!isFirebaseConfigured)return null;
  return getFirebaseServices().auth.currentUser;
}

export async function loadDoctorVisits(){
  const user=firebaseUser();
  if(user){
    const {db}=getFirebaseServices();
    const snapshot=await getDocs(query(collection(db,'appointments'),where('doctorId','==',user.uid)));
    return snapshot.docs.map(item=>{
      const data=item.data();
      return {id:item.id,...data,time:data.startTime??data.time??'',queue:data.queueNumber??data.queue??0,patient:data.patientName??data.patient??'Pasiyent',age:data.age??0,bloodType:data.bloodType??'Qeyd edilməyib',phone:data.phone??'',complaint:data.complaint??'Şikayət qeyd edilməyib',allergies:data.allergies??[],mode:data.mode==='online'?'Onlayn':data.mode==='clinic'?'Klinikada':data.mode??'Klinikada',note:data.doctorNote,status:data.status==='scheduled'?'waiting':data.status} as DoctorVisit;
    }).sort((a,b)=>a.time.localeCompare(b.time));
  }
  const raw=await AsyncStorage.getItem(KEY);let local:DoctorVisit[];
  if(!raw){local=seed.map(item=>({...item,date:item.date??TODAY}));await AsyncStorage.setItem(KEY,JSON.stringify(local))}else try{local=(JSON.parse(raw) as DoctorVisit[]).map(item=>({...item,date:item.date??TODAY}))}catch{local=seed}
  const patientAppointments=await loadAppointments(),byId=new Map(local.map(item=>[item.id,item]));
  for(const appointment of patientAppointments){const mapped=appointmentToVisit(appointment),existing=byId.get(appointment.id);byId.set(appointment.id,existing?{...mapped,...existing,status:mapped.status,date:mapped.date,time:mapped.time,complaint:mapped.complaint}:{...mapped})}
  return Array.from(byId.values()).sort((a,b)=>`${a.date??''} ${a.time}`.localeCompare(`${b.date??''} ${b.time}`));
}

function appointmentToVisit(item:LocalAppointment):DoctorVisit{return{id:item.id,doctorId:item.doctorId,patientId:'demo-patient',patient:'Pasiyent',age:0,bloodType:'Qeyd edilməyib',phone:'',date:item.date,time:item.time,endTime:item.endTime,queue:item.queue,mode:item.mode,complaint:item.complaint,allergies:[],status:item.status==='completed'?'completed':item.status==='cancelled'?'cancelled':'waiting',diagnosis:item.diagnosis,note:item.doctorNote,prescription:item.prescription,requestedTests:item.requestedTests,followUpDate:item.followUpDate,meetingUrl:item.meetingUrl}}

export async function getDoctorVisit(id:string){
  const user=firebaseUser();
  if(user){
    const {db}=getFirebaseServices();
    const snapshot=await getDoc(doc(db,'appointments',id));
    if(!snapshot.exists()||snapshot.data().doctorId!==user.uid)return undefined;
    const data=snapshot.data();
    return {id:snapshot.id,...data,time:data.startTime??data.time??'',queue:data.queueNumber??data.queue??0,patient:data.patientName??data.patient??'Pasiyent',age:data.age??0,bloodType:data.bloodType??'Qeyd edilməyib',phone:data.phone??'',complaint:data.complaint??'Şikayət qeyd edilməyib',allergies:data.allergies??[],mode:data.mode==='online'?'Onlayn':data.mode==='clinic'?'Klinikada':data.mode??'Klinikada',note:data.doctorNote,status:data.status==='scheduled'?'waiting':data.status} as DoctorVisit;
  }
  return (await loadDoctorVisits()).find(x=>x.id===id);
}

const doctorEditableFields=new Set<keyof DoctorVisit>(['status','date','time','endTime','diagnosis','note','prescription','vitalSigns','requestedTests','followUpDate','startedAt','completedAt','meetingUrl']);

export async function startDoctorVisit(id:string){
  const visits=await loadDoctorVisits();
  const target=visits.find(item=>item.id===id);
  if(!target)throw new Error('Qəbul tapılmadı və ya bu həkimə aid deyil.');
  if(target.status!=='waiting')throw new Error('Bu qəbul artıq başladılıb və ya tamamlanıb.');
  const active=visits.find(item=>item.status==='in_progress'&&item.id!==id);
  if(active)throw new Error(`Hazırda ${active.patient} adlı pasiyentin qəbulu davam edir.`);
  const updated=await updateDoctorVisit(id,{status:'in_progress',startedAt:new Date().toISOString()});
  if(!updated)throw new Error('Qəbulu başlatmaq mümkün olmadı.');
  return updated;
}

export async function updateDoctorVisit(id:string,patch:Partial<DoctorVisit>){
  const safePatch=Object.fromEntries(Object.entries(patch).filter(([key])=>doctorEditableFields.has(key as keyof DoctorVisit))) as Partial<DoctorVisit>;
  const user=firebaseUser();
  if(user){
    const current=await getDoctorVisit(id);
    if(!current)throw new Error('Qəbul tapılmadı və ya bu həkimə aid deyil.');
    const {db}=getFirebaseServices();
    const firebasePatch={...safePatch,doctorNote:safePatch.note,startTime:safePatch.time,updatedAt:new Date().toISOString()};
    delete firebasePatch.note;
    delete firebasePatch.time;
    const changedSlot=(safePatch.date&&safePatch.date!==current.date)||(safePatch.time&&safePatch.time!==current.time),releaseSlot=safePatch.status==='cancelled'||safePatch.status==='no_show';
    if((changedSlot||releaseSlot)&&current.date){const nextDate=safePatch.date??current.date,nextTime=safePatch.time??current.time,batch=writeBatch(db);batch.update(doc(db,'appointments',id),firebasePatch);batch.delete(doc(db,'appointment_slots',slotId(current.doctorId,current.date,current.time)));if(!releaseSlot)batch.set(doc(db,'appointment_slots',slotId(current.doctorId,nextDate,nextTime)),{doctorId:current.doctorId,date:nextDate,startTime:nextTime,appointmentId:id,patientId:current.patientId,status:'reserved',createdAt:new Date().toISOString()});await batch.commit()}else await updateDoc(doc(db,'appointments',id),firebasePatch);
    return {...current,...safePatch};
  }
  const items=await loadDoctorVisits();
  const next=items.map(x=>x.id===id?{...x,...safePatch}:x);
  await AsyncStorage.setItem(KEY,JSON.stringify(next));
  const patientStatus=safePatch.status==='completed'?'completed':safePatch.status==='cancelled'||safePatch.status==='no_show'?'cancelled':undefined;
  await updateAppointment(id,{...(patientStatus?{status:patientStatus}:{}),...(safePatch.diagnosis!==undefined?{diagnosis:safePatch.diagnosis}:{}),...(safePatch.note!==undefined?{doctorNote:safePatch.note}:{}),...(safePatch.prescription!==undefined?{prescription:safePatch.prescription}:{}),...(safePatch.requestedTests!==undefined?{requestedTests:safePatch.requestedTests}:{}),...(safePatch.followUpDate!==undefined?{followUpDate:safePatch.followUpDate}:{}),...(safePatch.meetingUrl!==undefined?{meetingUrl:safePatch.meetingUrl}:{}),...(safePatch.vitalSigns!==undefined?{vitalSigns:safePatch.vitalSigns}:{})}).catch(()=>undefined);
  return next.find(x=>x.id===id);
}
