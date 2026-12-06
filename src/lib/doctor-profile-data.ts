import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, writeBatch } from 'firebase/firestore';
import { getFirebaseServices, isFirebaseConfigured } from './firebase';
import { getLocalSessionProfile, updateLocalProfile } from './local-auth';

const LOCAL_KEY='@klinika/doctor-profile';
async function localProfileKey(){return`${LOCAL_KEY}:${(await getLocalSessionProfile())?.uid??'guest'}`}
export type DoctorCredential={name:string;url:string;type:string;uploadedAt:string};
export type EditableDoctorProfile={name:string;specialty:string;experience:string;license:string;education:string;clinic:string;clinicAddress:string;room:string;phone:string;bio:string;languages:string[];consultationModes:('clinic'|'online')[];acceptingNewPatients:boolean;avatarUrl:string;credentials:DoctorCredential[]};
export const defaultDoctorProfile:EditableDoctorProfile={name:'',specialty:'',experience:'',license:'',education:'',clinic:'',clinicAddress:'',room:'',phone:'',bio:'',languages:[],consultationModes:['clinic'],acceptingNewPatients:true,avatarUrl:'',credentials:[]};

export async function loadEditableDoctorProfile():Promise<EditableDoctorProfile>{
  if(isFirebaseConfigured&&process.env.EXPO_PUBLIC_DEMO_MODE!=='true'){
    const{auth,db}=getFirebaseServices();
    if(auth.currentUser){
      const[user,doctor]=await Promise.all([getDoc(doc(db,'users',auth.currentUser.uid)),getDoc(doc(db,'doctor_profiles',auth.currentUser.uid))]);
      const u=user.data()??{},d=doctor.data()??{};
      return{name:u.fullName??'',phone:u.phone??'',specialty:d.departmentId??'',experience:String(d.experienceYears??0),license:d.licenseNumber??'',education:d.education??'',clinic:d.clinicName??'',clinicAddress:d.clinicAddress??'',room:d.roomNumber??'',bio:d.bio??'',languages:d.languages??[],consultationModes:d.consultationModes??['clinic'],acceptingNewPatients:d.acceptingNewPatients!==false,avatarUrl:d.avatarUrl??'',credentials:d.credentials??[]};
    }
  }
  const raw=await AsyncStorage.getItem(await localProfileKey());
  if(!raw)return defaultDoctorProfile;
  try{return{...defaultDoctorProfile,...JSON.parse(raw)}}catch{return defaultDoctorProfile}
}

export async function saveEditableDoctorProfile(profile:EditableDoctorProfile){
  if(isFirebaseConfigured&&process.env.EXPO_PUBLIC_DEMO_MODE!=='true'){
    const{auth,db}=getFirebaseServices();
    if(auth.currentUser){
      const batch=writeBatch(db);
      batch.update(doc(db,'users',auth.currentUser.uid),{fullName:profile.name.trim(),phone:profile.phone.trim()});
      batch.update(doc(db,'doctor_profiles',auth.currentUser.uid),{experienceYears:Number(profile.experience),education:profile.education.trim(),clinicName:profile.clinic.trim(),clinicAddress:profile.clinicAddress.trim(),roomNumber:profile.room.trim(),bio:profile.bio.trim(),languages:profile.languages,consultationModes:profile.consultationModes,acceptingNewPatients:profile.acceptingNewPatients,avatarUrl:profile.avatarUrl,credentials:profile.credentials,updatedAt:new Date().toISOString()});
      await batch.commit();return;
    }
  }
  const session=await getLocalSessionProfile();
  if(session)await updateLocalProfile(session.uid,{fullName:profile.name.trim(),phone:profile.phone.trim()});
  await AsyncStorage.setItem(await localProfileKey(),JSON.stringify(profile));
}
