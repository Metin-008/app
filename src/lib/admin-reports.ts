import { collection,getDocs } from 'firebase/firestore';
import { getFirebaseServices,isFirebaseConfigured } from './firebase';
export type ReportAppointment={id:string;date:string;status:string;doctorId:string;doctor:string;patientId:string;specialty:string;time:string};
export type ReportPayment={date:string;status:string;amount:number};
export type ReportDoctor={id:string;name:string};
export type ReportData={appointments:ReportAppointment[];payments:ReportPayment[];doctors:ReportDoctor[];patientCount:number};
const iso=(offset:number)=>new Date(Date.now()-offset*86400000).toISOString().slice(0,10);
const seed:ReportData={appointments:[
 {id:'a1',date:iso(0),status:'completed',doctorId:'d1',doctor:'Dr. Aysel Məmmədova',patientId:'p1',specialty:'Kardiologiya',time:'09:00'},
 {id:'a2',date:iso(0),status:'in_progress',doctorId:'d1',doctor:'Dr. Aysel Məmmədova',patientId:'p2',specialty:'Kardiologiya',time:'09:30'},
 {id:'a3',date:iso(1),status:'completed',doctorId:'d2',doctor:'Dr. Nigar Həsənli',patientId:'p3',specialty:'Pediatriya',time:'10:00'},
 {id:'a4',date:iso(2),status:'cancelled',doctorId:'d2',doctor:'Dr. Nigar Həsənli',patientId:'p4',specialty:'Pediatriya',time:'15:00'},
 {id:'a5',date:iso(4),status:'completed',doctorId:'d1',doctor:'Dr. Aysel Məmmədova',patientId:'p1',specialty:'Kardiologiya',time:'11:00'},
 {id:'a6',date:iso(8),status:'completed',doctorId:'d3',doctor:'Dr. Elvin Əliyev',patientId:'p5',specialty:'Nevrologiya',time:'12:00'},
 ],payments:[{date:iso(0),status:'paid',amount:120},{date:iso(1),status:'paid',amount:50},{date:iso(2),status:'refunded',amount:45},{date:iso(8),status:'paid',amount:55}],doctors:[{id:'d1',name:'Dr. Aysel Məmmədova'},{id:'d2',name:'Dr. Nigar Həsənli'},{id:'d3',name:'Dr. Elvin Əliyev'}],patientCount:5};
export async function loadReportData():Promise<ReportData>{if(!isFirebaseConfigured||process.env.EXPO_PUBLIC_DEMO_MODE==='true')return seed;const{db}=getFirebaseServices(),[apps,finance,users]=await Promise.all([getDocs(collection(db,'appointments')),getDocs(collection(db,'finance_transactions')),getDocs(collection(db,'users'))]);const doctors=users.docs.filter(x=>x.data().role==='doctor').map(x=>({id:x.id,name:x.data().fullName??'Həkim'})),names=new Map(doctors.map(x=>[x.id,x.name]));return{appointments:apps.docs.map(x=>{const a=x.data();return{id:x.id,date:a.date??'',status:a.status??'scheduled',doctorId:a.doctorId??'',doctor:a.doctorName??names.get(a.doctorId)??'Həkim',patientId:a.patientId??'',specialty:a.specialty??'Digər',time:a.startTime??''}}),payments:finance.docs.map(x=>{const p=x.data();return{date:p.date??'',status:p.status??'pending',amount:Number(p.amount)||0}}),doctors,patientCount:users.docs.filter(x=>x.data().role==='patient').length}}
