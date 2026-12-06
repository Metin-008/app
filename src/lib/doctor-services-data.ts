import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, deleteDoc, doc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { getFirebaseServices, isFirebaseConfigured } from './firebase';

const LOCAL_KEY='@klinika/doctor-services';
export type DoctorServiceItem={id:string;name:string;price:string;duration:string;active:boolean;mode:'clinic'|'online'};

export const defaultDoctorServices:DoctorServiceItem[]=[
  {id:'initial-consultation',name:'İlkin kardioloji qəbul',price:'60',duration:'30',active:true,mode:'clinic'},
  {id:'follow-up',name:'Təkrar qəbul',price:'40',duration:'20',active:true,mode:'clinic'},
  {id:'online-consultation',name:'Onlayn konsultasiya',price:'45',duration:'30',active:true,mode:'online'},
  {id:'ecg-review',name:'EKQ qiymətləndirilməsi',price:'25',duration:'15',active:false,mode:'clinic'},
];

export async function loadDoctorServices():Promise<DoctorServiceItem[]>{
  if(isFirebaseConfigured){
    const{auth,db}=getFirebaseServices();
    if(auth.currentUser){
      const snapshot=await getDocs(query(collection(db,'doctor_services'),where('doctorId','==',auth.currentUser.uid)));
      if(snapshot.empty)return defaultDoctorServices.map(item=>({...item,id:`${auth.currentUser!.uid}-${item.id}`}));
      return snapshot.docs.map(item=>{const data=item.data();return{id:item.id,name:data.name,price:String(data.price),duration:String(data.duration),active:data.active,mode:data.mode??'clinic'}});
    }
  }
  const raw=await AsyncStorage.getItem(LOCAL_KEY);
  if(!raw)return defaultDoctorServices;
  try{return JSON.parse(raw) as DoctorServiceItem[]}catch{return defaultDoctorServices}
}

export async function saveDoctorServices(items:DoctorServiceItem[],removedIds:string[]=[]){
  if(isFirebaseConfigured){
    const{auth,db}=getFirebaseServices();
    if(auth.currentUser){
      const uid=auth.currentUser.uid;
      await Promise.all([
        ...items.map(item=>{const id=item.id.startsWith(`${uid}-`)?item.id:`${uid}-${item.id}`;return setDoc(doc(db,'doctor_services',id),{doctorId:uid,name:item.name.trim(),price:Number(item.price),duration:Number(item.duration),active:item.active,mode:item.mode,updatedAt:new Date().toISOString()},{merge:true})}),
        ...removedIds.filter(id=>id.startsWith(`${uid}-`)).map(id=>deleteDoc(doc(db,'doctor_services',id))),
      ]);
      return;
    }
  }
  await AsyncStorage.setItem(LOCAL_KEY,JSON.stringify(items));
}
