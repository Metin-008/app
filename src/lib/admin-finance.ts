import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection,doc,getDocs,serverTimestamp,writeBatch } from 'firebase/firestore';
import { getFirebaseServices,isFirebaseConfigured } from './firebase';
export type FinanceStatus='pending'|'paid'|'refunded'|'cancelled';
export type PaymentMethod='cash'|'card'|'insurance';
export type FinanceTransaction={id:string;invoiceNo:string;patient:string;appointmentId:string;amount:number;method:PaymentMethod;status:FinanceStatus;date:string;description:string;createdAt:string;updatedAt:string};
const KEY='@klinika/admin-finance';
const day=(offset=0)=>new Date(Date.now()+offset*86400000).toISOString().slice(0,10);
const seed:FinanceTransaction[]=[
 {id:'f1',invoiceNo:'INV-2026-1042',patient:'Kamran Quliyev',appointmentId:'a1',amount:60,method:'card',status:'paid',date:day(),description:'Kardioloq müayinəsi',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},
 {id:'f2',invoiceNo:'INV-2026-1043',patient:'Leyla Hüseynova',appointmentId:'a2',amount:60,method:'cash',status:'pending',date:day(),description:'Kardioloq müayinəsi',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},
 {id:'f3',invoiceNo:'INV-2026-1039',patient:'Nərmin Vəliyeva',appointmentId:'a3',amount:50,method:'insurance',status:'paid',date:day(-1),description:'Pediatr müayinəsi',createdAt:new Date(Date.now()-86400000).toISOString(),updatedAt:new Date().toISOString()},
 {id:'f4',invoiceNo:'INV-2026-1037',patient:'Rauf Məmmədov',appointmentId:'a4',amount:45,method:'card',status:'refunded',date:day(-2),description:'Ləğv edilmiş qəbul',createdAt:new Date(Date.now()-2*86400000).toISOString(),updatedAt:new Date().toISOString()},
];
const demo=()=>!isFirebaseConfigured||process.env.EXPO_PUBLIC_DEMO_MODE==='true';
async function demoItems(){const raw=await AsyncStorage.getItem(KEY);if(raw)try{return JSON.parse(raw) as FinanceTransaction[]}catch{}await AsyncStorage.setItem(KEY,JSON.stringify(seed));return seed}
export async function loadFinanceTransactions():Promise<FinanceTransaction[]>{if(demo())return demoItems();const{db}=getFirebaseServices(),snap=await getDocs(collection(db,'finance_transactions'));return snap.docs.map(x=>({id:x.id,...x.data()} as FinanceTransaction)).sort((a,b)=>`${b.date} ${b.createdAt}`.localeCompare(`${a.date} ${a.createdAt}`))}
export async function setFinanceStatus(item:FinanceTransaction,status:FinanceStatus){if(demo()){const items=await demoItems();await AsyncStorage.setItem(KEY,JSON.stringify(items.map(x=>x.id===item.id?{...x,status,updatedAt:new Date().toISOString()}:x)));return}const{auth,db}=getFirebaseServices(),batch=writeBatch(db);batch.update(doc(db,'finance_transactions',item.id),{status,updatedAt:new Date().toISOString()});batch.set(doc(collection(db,'audit_logs')),{action:'finance_status_changed',targetId:item.id,targetName:item.invoiceNo,amount:item.amount,from:item.status,to:status,actorId:auth.currentUser?.uid??null,createdAt:serverTimestamp()});await batch.commit()}
