import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { getFirebaseServices, isFirebaseConfigured } from './firebase';

async function uriBlob(uri:string){const response=await fetch(uri);return response.blob()}
export async function uploadDoctorProfileFile(uri:string,name:string,folder:'avatar'|'credentials'){
  if(!isFirebaseConfigured)return uri;
  const{auth,storage}=getFirebaseServices();
  if(!auth.currentUser)throw new Error('Hesaba giriş edilməyib.');
  const safe=name.replace(/[^a-zA-Z0-9._-]/g,'_');
  const fileRef=ref(storage,`doctor_profiles/${auth.currentUser.uid}/${folder}/${Date.now()}-${safe}`);
  await uploadBytes(fileRef,await uriBlob(uri));
  return getDownloadURL(fileRef);
}

export async function deleteDoctorProfileFile(url:string){
  if(!isFirebaseConfigured||!url.startsWith('http'))return;
  const{auth,storage}=getFirebaseServices();
  if(!auth.currentUser)throw new Error('Hesaba giriş edilməyib.');
  const fileRef=ref(storage,url);
  if(!fileRef.fullPath.startsWith(`doctor_profiles/${auth.currentUser.uid}/`))throw new Error('Bu faylı silmək icazəniz yoxdur.');
  await deleteObject(fileRef);
}
