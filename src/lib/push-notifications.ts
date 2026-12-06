import * as Device from 'expo-device';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { doc, setDoc } from 'firebase/firestore';
import { Platform } from 'react-native';
import { getFirebaseServices } from './firebase';

Notifications.setNotificationHandler({
  handleNotification:async()=>({shouldShowBanner:true,shouldShowList:true,shouldPlaySound:true,shouldSetBadge:false}),
});

export async function registerPushToken(){
  if(Platform.OS==='web'||!Device.isDevice)return;
  const{auth,db}=getFirebaseServices();
  if(!auth.currentUser)return;
  const current=await Notifications.getPermissionsAsync();
  const permission=current.status==='granted'?current:await Notifications.requestPermissionsAsync();
  if(permission.status!=='granted')return;
  if(Platform.OS==='android')await Notifications.setNotificationChannelAsync('default',{name:'Klinika bildirişləri',importance:Notifications.AndroidImportance.HIGH});
  const projectId=Constants.easConfig?.projectId;
  const token=(await Notifications.getExpoPushTokenAsync(projectId?{projectId}:undefined)).data;
  const id=token.replace(/[^a-zA-Z0-9_-]/g,'_');
  await setDoc(doc(db,'push_tokens',id),{userId:auth.currentUser.uid,token,platform:Platform.OS,updatedAt:new Date().toISOString()},{merge:true});
}
