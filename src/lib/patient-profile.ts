import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, writeBatch } from 'firebase/firestore';
import { getFirebaseServices, isFirebaseConfigured } from './firebase';
import { getLocalSessionProfile, updateLocalProfile } from './local-auth';

export type LocalPatientProfile = {
  fullName: string;
  email: string;
  phone: string;
  birthDate: string;
  gender: string;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  bloodType: string;
  height: string;
  weight: string;
  allergies: string;
  chronicConditions: string;
  regularMedicines: string;
  insuranceCompany: string;
  policyNumber: string;
  insuranceValidUntil: string;
};

export const defaultPatientProfile: LocalPatientProfile = {
  fullName: '', email: '', phone: '', birthDate: '', gender: '', address: '',
  emergencyContact: '', emergencyPhone: '', bloodType: '', height: '', weight: '',
  allergies: '', chronicConditions: '', regularMedicines: '', insuranceCompany: '',
  policyNumber: '', insuranceValidUntil: '',
};

const PROFILE_KEY = '@klinika/patient-profile';
async function localProfileKey(){return`${PROFILE_KEY}:${(await getLocalSessionProfile())?.uid??'guest'}`}

export async function loadPatientProfile() {
  if(isFirebaseConfigured&&process.env.EXPO_PUBLIC_DEMO_MODE!=='true'){
    const{auth,db}=getFirebaseServices(),currentUser=auth.currentUser;
    if(currentUser){
      const[userSnapshot,patientSnapshot]=await Promise.all([
        getDoc(doc(db,'users',currentUser.uid)),
        getDoc(doc(db,'patient_profiles',currentUser.uid)),
      ]);
      const user=userSnapshot.data()??{},patient=patientSnapshot.data()??{};
      return{
        ...defaultPatientProfile,
        ...patient,
        fullName:String(user.fullName??currentUser.displayName??''),
        email:String(user.email??currentUser.email??''),
        phone:String(user.phone??''),
        allergies:Array.isArray(patient.allergies)?patient.allergies.join(', '):String(patient.allergies??''),
      } as LocalPatientProfile;
    }
  }
  const saved = await AsyncStorage.getItem(await localProfileKey());
  if (!saved) return defaultPatientProfile;
  try { return { ...defaultPatientProfile, ...JSON.parse(saved) } as LocalPatientProfile; }
  catch { return defaultPatientProfile; }
}

export async function savePatientProfile(profile: LocalPatientProfile) {
  if(isFirebaseConfigured&&process.env.EXPO_PUBLIC_DEMO_MODE!=='true'){
    const{auth,db}=getFirebaseServices(),currentUser=auth.currentUser;
    if(currentUser){
      const batch=writeBatch(db);
      batch.update(doc(db,'users',currentUser.uid),{fullName:profile.fullName.trim(),phone:profile.phone.trim()});
      batch.set(doc(db,'patient_profiles',currentUser.uid),{
        patientId:currentUser.uid,birthDate:profile.birthDate.trim(),gender:profile.gender,address:profile.address.trim(),
        emergencyContact:profile.emergencyContact.trim(),emergencyPhone:profile.emergencyPhone.trim(),bloodType:profile.bloodType,
        height:profile.height,weight:profile.weight,allergies:profile.allergies.split(',').map(x=>x.trim()).filter(Boolean),
        chronicConditions:profile.chronicConditions.trim(),regularMedicines:profile.regularMedicines.trim(),
        insuranceCompany:profile.insuranceCompany.trim(),policyNumber:profile.policyNumber.trim(),
        insuranceValidUntil:profile.insuranceValidUntil.trim(),updatedAt:new Date().toISOString(),
      },{merge:true});
      await batch.commit();
      return;
    }
  }
  const session=await getLocalSessionProfile();
  if(session)await updateLocalProfile(session.uid,{fullName:profile.fullName.trim(),phone:profile.phone.trim()});
  await AsyncStorage.setItem(await localProfileKey(), JSON.stringify(profile));
}
