import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, doc, getDoc, getDocs, query, serverTimestamp, where, writeBatch } from 'firebase/firestore';
import { pendingDoctors } from '../data/mock';
import { getFirebaseServices, isFirebaseConfigured } from './firebase';
import { updateLocalAccountByEmail } from './local-auth';

export type PendingDoctor = {
  id: string; name: string; email: string; specialty: string; license: string; createdAt: string;
  credentials: { name: string; url: string; type: string; uploadedAt: string }[];
};
export type AdminDoctor=PendingDoctor&{phone:string;status:'active'|'pending'|'blocked';hospital:string;experience:number;room:string;bio:string};

const DEMO_KEY='@klinika/admin-pending-doctors';
const ALL_DEMO_KEY='@klinika/admin-doctors';
function demoSeed():PendingDoctor[]{return pendingDoctors.map((item,index)=>({id:`pending-${item.id}`,name:item.name,email:index===0?'sabina@example.com':'orxan@example.com',specialty:item.specialty,license:item.license,createdAt:new Date(Date.now()-index*86400000).toISOString(),credentials:[]}))}
async function loadDemo(){const raw=await AsyncStorage.getItem(DEMO_KEY);if(raw)try{const saved=JSON.parse(raw) as PendingDoctor[],migrated=saved.map(x=>({...x,id:x.id.startsWith('pending-')?x.id:`pending-${x.id}`}));if(migrated.some((x,i)=>x.id!==saved[i].id))await AsyncStorage.setItem(DEMO_KEY,JSON.stringify(migrated));return migrated}catch{}const seed=demoSeed();await AsyncStorage.setItem(DEMO_KEY,JSON.stringify(seed));return seed}
function allDemoSeed():AdminDoctor[]{return[
 {id:'d1',name:'Dr. Aysel Məmmədova',email:'aysel@example.com',phone:'+994 50 555 20 40',specialty:'Kardiologiya',license:'AZ-MD-29481',createdAt:'2026-08-04T09:00:00Z',credentials:[],status:'active',hospital:'Mərkəzi Klinika',experience:12,room:'204',bio:'Ürək-damar xəstəliklərinin diaqnostikası və müalicəsi üzrə ixtisaslaşıb.'},
 {id:'d3',name:'Dr. Elvin Əliyev',email:'elvin@example.com',phone:'+994 50 555 30 10',specialty:'Nevrologiya',license:'AZ-MD-31872',createdAt:'2026-07-14T09:00:00Z',credentials:[],status:'active',hospital:'Medera Hospital',experience:9,room:'310',bio:'Nevroloji xəstəliklərin diaqnostikası üzrə həkim.'},
 ...demoSeed().map((x,index)=>({...x,phone:'',status:'pending' as const,hospital:index?'Medera Hospital':'Mərkəzi Klinika',experience:0,room:'',bio:''})),
]}
async function loadAllDemo(){const raw=await AsyncStorage.getItem(ALL_DEMO_KEY);if(raw)try{const saved=JSON.parse(raw) as AdminDoctor[],migrated=saved.map(x=>x.status==='pending'&&!x.id.startsWith('pending-')?{...x,id:`pending-${x.id}`}:x);if(migrated.some((x,i)=>x.id!==saved[i].id))await AsyncStorage.setItem(ALL_DEMO_KEY,JSON.stringify(migrated));return migrated}catch{}const seed=allDemoSeed();await AsyncStorage.setItem(ALL_DEMO_KEY,JSON.stringify(seed));return seed}
async function setDemoStatus(id:string,status:AdminDoctor['status']){const items=await loadAllDemo();await AsyncStorage.setItem(ALL_DEMO_KEY,JSON.stringify(items.map(x=>x.id===id?{...x,status}:x)))}

export async function registerDemoDoctorApplication(input:{name:string;email:string;phone:string;specialty:string;license:string;hospital:string;experience:number;bio:string;credentials:PendingDoctor['credentials']}){
 const email=input.email.trim().toLowerCase(),all=await loadAllDemo();
 if(all.some(x=>x.email.toLowerCase()===email))throw new Error('Bu e-poçt ünvanı ilə həkim müraciəti artıq mövcuddur.');
 const item:PendingDoctor={id:`pending-${Date.now()}`,name:input.name.trim(),email,specialty:input.specialty,license:input.license.trim(),createdAt:new Date().toISOString(),credentials:input.credentials};
 const pending=await loadDemo();await AsyncStorage.setItem(DEMO_KEY,JSON.stringify([item,...pending]));
 const adminItem:AdminDoctor={...item,phone:input.phone,status:'pending',hospital:input.hospital.trim(),experience:input.experience,room:'',bio:input.bio.trim()};
 await AsyncStorage.setItem(ALL_DEMO_KEY,JSON.stringify([adminItem,...all]));return item;
}

export async function getDemoDoctorStatus(email:string){const normalized=email.trim().toLowerCase(),item=(await loadAllDemo()).find(x=>x.email.toLowerCase()===normalized);return item?.status??null}

export async function loadAdminDoctors():Promise<AdminDoctor[]>{
 if(!isFirebaseConfigured||process.env.EXPO_PUBLIC_DEMO_MODE==='true')return loadAllDemo();
 const{db}=getFirebaseServices(),users=await getDocs(query(collection(db,'users'),where('role','==','doctor')));
 return Promise.all(users.docs.map(async item=>{const user=item.data(),profileSnap=await getDoc(doc(db,'doctor_profiles',item.id)),profile=profileSnap.data()??{};return{id:item.id,name:user.fullName??'Adsız həkim',email:user.email??'',phone:user.phone??'',status:user.status??'pending',specialty:profile.departmentId??'İxtisas qeyd edilməyib',license:profile.licenseNumber??'—',createdAt:user.createdAt??'',credentials:profile.credentials??[],hospital:profile.clinicName??'',experience:Number(profile.experienceYears)||0,room:profile.roomNumber??'',bio:profile.bio??''} as AdminDoctor})).then(items=>items.sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));
}

export async function loadPendingDoctors():Promise<PendingDoctor[]>{
  if(!isFirebaseConfigured||process.env.EXPO_PUBLIC_DEMO_MODE==='true')return loadDemo();
  const{db}=getFirebaseServices(),users=await getDocs(query(collection(db,'users'),where('status','==','pending'))),doctors=users.docs.filter(item=>item.data().role==='doctor');
  return Promise.all(doctors.map(async item=>{const user=item.data(),profileSnap=await getDoc(doc(db,'doctor_profiles',item.id)),profile=profileSnap.data()??{};return{id:item.id,name:user.fullName??'Adsız həkim',email:user.email??'',specialty:profile.departmentId??'İxtisas qeyd edilməyib',license:profile.licenseNumber??'—',createdAt:user.createdAt??'',credentials:profile.credentials??[]}}));
}

export async function approveDoctor(item:PendingDoctor){
  if(!isFirebaseConfigured||process.env.EXPO_PUBLIC_DEMO_MODE==='true'){const account=await updateLocalAccountByEmail(item.email,{status:'active'});if(!account)throw new Error('Bu müraciətə uyğun həkim hesabı tapılmadı.');const items=await loadDemo();await AsyncStorage.setItem(DEMO_KEY,JSON.stringify(items.filter(x=>x.id!==item.id)));await setDemoStatus(item.id,'active');return}
  const{auth,db}=getFirebaseServices(),batch=writeBatch(db),audit=doc(collection(db,'audit_logs'));
  batch.update(doc(db,'users',item.id),{status:'active',approvedAt:new Date().toISOString(),approvedBy:auth.currentUser?.uid??null,rejectionReason:null});
  batch.set(audit,{action:'doctor_approved',targetId:item.id,targetName:item.name,actorId:auth.currentUser?.uid??null,createdAt:serverTimestamp()});await batch.commit();
  const notification=doc(collection(db,'notifications'));
  await writeBatch(db).set(notification,{recipientId:item.id,senderId:auth.currentUser?.uid??null,title:'Həkim hesabınız təsdiqləndi',text:'Admin müraciətinizi təsdiqlədi. Həkim panelinə daxil ola bilərsiniz.',type:'account',route:'/(doctor)/dashboard',unread:true,createdAt:new Date().toISOString()}).commit();
}

export async function rejectDoctor(item:PendingDoctor,reason:string){
  if(!isFirebaseConfigured||process.env.EXPO_PUBLIC_DEMO_MODE==='true'){const items=await loadDemo();await AsyncStorage.setItem(DEMO_KEY,JSON.stringify(items.filter(x=>x.id!==item.id)));await setDemoStatus(item.id,'blocked');await updateLocalAccountByEmail(item.email,{status:'blocked'});return}
  const{auth,db}=getFirebaseServices(),batch=writeBatch(db),audit=doc(collection(db,'audit_logs'));
  batch.update(doc(db,'users',item.id),{status:'blocked',rejectionReason:reason.trim(),rejectedAt:new Date().toISOString(),rejectedBy:auth.currentUser?.uid??null});
  batch.set(audit,{action:'doctor_rejected',targetId:item.id,targetName:item.name,reason:reason.trim(),actorId:auth.currentUser?.uid??null,createdAt:serverTimestamp()});
  batch.set(doc(collection(db,'notifications')),{recipientId:item.id,senderId:auth.currentUser?.uid??null,title:'Həkim müraciəti təsdiqlənmədi',text:`Səbəb: ${reason.trim()}`,type:'account',route:'/(auth)/blocked',unread:true,createdAt:new Date().toISOString()});await batch.commit();
}

export async function setDoctorAccountStatus(item:AdminDoctor,status:'active'|'blocked'){
 if(!isFirebaseConfigured||process.env.EXPO_PUBLIC_DEMO_MODE==='true'){await setDemoStatus(item.id,status);await updateLocalAccountByEmail(item.email,{status});return}
 const{auth,db}=getFirebaseServices(),batch=writeBatch(db);
 batch.update(doc(db,'users',item.id),{status,updatedAt:new Date().toISOString()});
 batch.set(doc(collection(db,'audit_logs')),{action:'doctor_status_changed',targetId:item.id,targetName:item.name,from:item.status,to:status,actorId:auth.currentUser?.uid??null,createdAt:serverTimestamp()});
 batch.set(doc(collection(db,'notifications')),{recipientId:item.id,senderId:auth.currentUser?.uid??null,title:status==='active'?'Həkim hesabınız aktivləşdirildi':'Həkim hesabınız bloklandı',text:status==='active'?'Admin hesabınıza girişi yenidən aktivləşdirdi.':'Hesabınız admin tərəfindən müvəqqəti bloklandı.',type:'account',route:status==='active'?'/(doctor)/dashboard':'/(auth)/blocked',unread:true,createdAt:new Date().toISOString()});
 await batch.commit();
}
