import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, UserRole, UserStatus } from '../types/models';

const ACCOUNTS_KEY='@klinika/local-accounts-v1';
const SESSION_KEY='@klinika/local-session-v1';

export type LocalAccount=UserProfile&{passwordHash:string};
export type LocalUser={uid:string;email:string;emailVerified:boolean};

function hashPassword(value:string){let hash=2166136261;for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619)}return(hash>>>0).toString(36)}
async function accounts(){const raw=await AsyncStorage.getItem(ACCOUNTS_KEY);if(!raw)return[];try{return JSON.parse(raw) as LocalAccount[]}catch{return[]}}

export async function ensureLocalAdmin(){
  const items=await accounts();
  const admin:LocalAccount={uid:'local-admin',fullName:'Klinika administratoru',email:'admin@gmail.com',phone:'',role:'admin',status:'active',createdAt:new Date().toISOString(),passwordHash:hashPassword('admin')};
  await AsyncStorage.setItem(ACCOUNTS_KEY,JSON.stringify([admin,...items.filter(x=>x.role!=='admin')]));
}

export async function registerLocalAccount(input:{fullName:string;email:string;phone?:string;password:string;role:Exclude<UserRole,'admin'>;status?:UserStatus}){
  await ensureLocalAdmin();const items=await accounts(),email=input.email.trim().toLowerCase();
  if(items.some(x=>x.email===email))throw new Error('Bu e-poçt ünvanı artıq istifadə olunur.');
  const profile:LocalAccount={uid:`local-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,fullName:input.fullName.trim(),email,phone:input.phone?.trim(),role:input.role,status:input.status??(input.role==='doctor'?'pending':'active'),createdAt:new Date().toISOString(),passwordHash:hashPassword(input.password)};
  await AsyncStorage.setItem(ACCOUNTS_KEY,JSON.stringify([profile,...items]));return profile;
}

export async function signInLocalAccount(emailValue:string,password:string,role:UserRole){
  await ensureLocalAdmin();const email=emailValue.trim().toLowerCase(),item=(await accounts()).find(x=>x.email===email);
  if(!item)throw new Error('Bu e-poçt ünvanı ilə hesab tapılmadı.');
  if(item.passwordHash!==hashPassword(password))throw new Error('Şifrə yanlışdır.');
  if(item.role!==role)throw new Error(`Bu hesab ${item.role==='patient'?'Pasiyent':item.role==='doctor'?'Həkim':'Admin'} roluna aiddir.`);
  await AsyncStorage.setItem(SESSION_KEY,item.uid);return item;
}

export async function setLocalSession(uid:string|null){if(uid)await AsyncStorage.setItem(SESSION_KEY,uid);else await AsyncStorage.removeItem(SESSION_KEY)}
export async function getLocalSessionProfile(){await ensureLocalAdmin();const uid=await AsyncStorage.getItem(SESSION_KEY);return uid?(await accounts()).find(x=>x.uid===uid)??null:null}
export async function updateLocalProfile(uid:string,patch:Partial<Pick<UserProfile,'fullName'|'phone'|'status'>>){const items=await accounts(),next=items.map(x=>x.uid===uid?{...x,...patch}:x);await AsyncStorage.setItem(ACCOUNTS_KEY,JSON.stringify(next));return next.find(x=>x.uid===uid)??null}
export async function updateLocalAccountByEmail(email:string,patch:Partial<Pick<UserProfile,'status'|'fullName'|'phone'>>){const items=await accounts(),normalized=email.trim().toLowerCase(),next=items.map(x=>x.email===normalized?{...x,...patch}:x);await AsyncStorage.setItem(ACCOUNTS_KEY,JSON.stringify(next));return next.find(x=>x.email===normalized)??null}
export function toLocalUser(profile:UserProfile):LocalUser{return{uid:profile.uid,email:profile.email,emailVerified:true}}
