import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirebaseServices, isFirebaseConfigured } from './firebase';
const KEY='@klinika/doctor-settings';
export type DoctorSettingsData={newAppointment:boolean;cancellations:boolean;queue:boolean;reviews:boolean;sms:boolean;email:boolean};
export const defaultDoctorSettings:DoctorSettingsData={newAppointment:true,cancellations:true,queue:true,reviews:true,sms:false,email:true};
export async function loadDoctorSettings(){if(isFirebaseConfigured){const{auth,db}=getFirebaseServices();if(auth.currentUser){const snap=await getDoc(doc(db,'doctor_settings',auth.currentUser.uid));return snap.exists()?{...defaultDoctorSettings,...snap.data()} as DoctorSettingsData:defaultDoctorSettings}}const raw=await AsyncStorage.getItem(KEY);if(!raw)return defaultDoctorSettings;try{return{...defaultDoctorSettings,...JSON.parse(raw)}}catch{return defaultDoctorSettings}}
export async function saveDoctorSettings(data:DoctorSettingsData){if(isFirebaseConfigured){const{auth,db}=getFirebaseServices();if(auth.currentUser){await setDoc(doc(db,'doctor_settings',auth.currentUser.uid),{...data,doctorId:auth.currentUser.uid,updatedAt:new Date().toISOString()},{merge:true});return}}await AsyncStorage.setItem(KEY,JSON.stringify(data))}
