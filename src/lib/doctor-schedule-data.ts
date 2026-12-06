import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirebaseServices, isFirebaseConfigured } from './firebase';

const LOCAL_KEY='@klinika/schedule-v3';

export type StoredSchedule={
  days:{name:string;short:string;active:boolean;start:string;end:string}[];
  duration:number;
  breakOn:boolean;
  breakStart:string;
  breakEnd:string;
  onBreak:boolean;
  breakDuration:number;
  breakEndsAt:number;
  vacations:{start:string;end:string}[];
};

export async function loadDoctorSchedule():Promise<StoredSchedule|null>{
  if(isFirebaseConfigured){
    const{auth,db}=getFirebaseServices();
    if(auth.currentUser){
      const snapshot=await getDoc(doc(db,'doctor_schedules',auth.currentUser.uid));
      return snapshot.exists()?snapshot.data() as StoredSchedule:null;
    }
  }
  const raw=await AsyncStorage.getItem(LOCAL_KEY);
  if(!raw)return null;
  try{return JSON.parse(raw) as StoredSchedule}catch{return null}
}

export async function saveDoctorSchedule(schedule:StoredSchedule){
  if(isFirebaseConfigured){
    const{auth,db}=getFirebaseServices();
    if(auth.currentUser){
      await setDoc(doc(db,'doctor_schedules',auth.currentUser.uid),{
        ...schedule,
        doctorId:auth.currentUser.uid,
        updatedAt:new Date().toISOString(),
      },{merge:true});
      return;
    }
  }
  await AsyncStorage.setItem(LOCAL_KEY,JSON.stringify(schedule));
}
