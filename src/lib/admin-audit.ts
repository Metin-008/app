import { collection,getDocs } from 'firebase/firestore';
import { getFirebaseServices,isFirebaseConfigured } from './firebase';

export type AuditAction='doctor_approved'|'doctor_rejected'|'appointment_status_changed'|'user_status_changed'|'departments_updated'|'hospitals_updated'|string;
export type AuditLog={id:string;action:AuditAction;actorId:string;actorName:string;targetId:string;targetName:string;createdAt:string;from?:string;to?:string;reason?:string;itemCount?:number};

const now=Date.now();
const seed:AuditLog[]=[
 {id:'l1',action:'doctor_approved',actorId:'admin',actorName:'Klinika administratoru',targetId:'d1',targetName:'Dr. Aysel Məmmədova',createdAt:new Date(now-5*60000).toISOString()},
 {id:'l2',action:'appointment_status_changed',actorId:'admin',actorName:'Klinika administratoru',targetId:'a1',targetName:'Kamran Quliyev — Dr. Aysel Məmmədova',from:'scheduled',to:'completed',createdAt:new Date(now-22*60000).toISOString()},
 {id:'l3',action:'user_status_changed',actorId:'admin',actorName:'Klinika administratoru',targetId:'p2',targetName:'Rauf Məmmədov',from:'active',to:'blocked',createdAt:new Date(now-75*60000).toISOString()},
 {id:'l4',action:'departments_updated',actorId:'admin',actorName:'Klinika administratoru',targetId:'',targetName:'Şöbələr',itemCount:5,createdAt:new Date(now-86400000).toISOString()},
];
function iso(value:any){if(!value)return'';if(typeof value==='string')return value;if(typeof value.toDate==='function')return value.toDate().toISOString();return''}
export async function loadAuditLogs():Promise<AuditLog[]>{
 if(!isFirebaseConfigured||process.env.EXPO_PUBLIC_DEMO_MODE==='true')return seed;
 const{db}=getFirebaseServices(),[logs,users]=await Promise.all([getDocs(collection(db,'audit_logs')),getDocs(collection(db,'users'))]);
 const names=new Map(users.docs.map(x=>[x.id,x.data().fullName??x.data().email??'Admin']));
 return logs.docs.map(x=>{const d=x.data();return{id:x.id,action:d.action??'unknown',actorId:d.actorId??'',actorName:names.get(d.actorId)??'Sistem administratoru',targetId:d.targetId??'',targetName:d.targetName??'Sistem əməliyyatı',createdAt:iso(d.createdAt),from:d.from,to:d.to,reason:d.reason,itemCount:d.itemCount} as AuditLog}).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
}
