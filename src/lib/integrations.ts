import { doc, getDoc, setDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import * as ExpoLinking from 'expo-linking';
import { Linking } from 'react-native';
import { getFirebaseServices, isFirebaseConfigured } from './firebase';

export type NotificationPreferences={appointments:boolean;analyses:boolean;medicines:boolean;campaigns:boolean;push:boolean;email:boolean;sms:boolean};
export const defaultNotificationPreferences:NotificationPreferences={appointments:true,analyses:true,medicines:false,campaigns:false,push:true,email:true,sms:false};

export async function loadNotificationPreferences(){
  if(!isFirebaseConfigured)return defaultNotificationPreferences;
  const{auth,db}=getFirebaseServices();
  if(!auth.currentUser)return defaultNotificationPreferences;
  const snap=await getDoc(doc(db,'notification_preferences',auth.currentUser.uid));
  return snap.exists()?{...defaultNotificationPreferences,...snap.data()} as NotificationPreferences:defaultNotificationPreferences;
}

export async function saveNotificationPreferences(value:NotificationPreferences){
  const{auth,db}=getFirebaseServices();
  if(!auth.currentUser)throw new Error('Giriş tələb olunur.');
  await setDoc(doc(db,'notification_preferences',auth.currentUser.uid),{...value,updatedAt:new Date().toISOString()},{merge:true});
}

export async function startOnlinePayment(appointmentId:string){
  const{functions}=getFirebaseServices();
  const origin=typeof window!=='undefined'?window.location.origin:ExpoLinking.createURL('/');
  const call=httpsCallable<{appointmentId:string;successUrl:string;cancelUrl:string},{url:string}>(functions,'createPaymentSession');
  const result=await call({appointmentId,successUrl:`${origin}/payments?payment=success`,cancelUrl:`${origin}/payments?payment=cancelled`});
  if(!result.data.url)throw new Error('Ödəniş səhifəsi yaradılmadı.');
  await Linking.openURL(result.data.url);
}
