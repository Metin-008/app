import { PropsWithChildren, createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getLocalSessionProfile, LocalUser, registerLocalAccount, setLocalSession, signInLocalAccount, toLocalUser } from '../lib/local-auth';
import { UserProfile, UserRole } from '../types/models';

type AuthContextValue={
  user:LocalUser|null;
  profile:UserProfile|null;
  loading:boolean;
  refreshProfile:()=>Promise<void>;
  login:(email:string,password:string,role:UserRole)=>Promise<UserProfile>;
  register:(input:{fullName:string;email:string;phone?:string;password:string;role:'patient'|'doctor'})=>Promise<UserProfile>;
  logout:()=>Promise<void>;
};

const AuthContext=createContext<AuthContextValue|null>(null);

export function AuthProvider({children}:PropsWithChildren){
  const[user,setUser]=useState<LocalUser|null>(null),[profile,setProfile]=useState<UserProfile|null>(null),[loading,setLoading]=useState(true);
  async function refreshProfile(){const next=await getLocalSessionProfile();setProfile(next);setUser(next?toLocalUser(next):null)}
  useEffect(()=>{refreshProfile().finally(()=>setLoading(false))},[]);
  const value=useMemo<AuthContextValue>(()=>({user,profile,loading,refreshProfile,login:async(email,password,role)=>{const next=await signInLocalAccount(email,password,role);setProfile(next);setUser(toLocalUser(next));return next},register:async input=>{const next=await registerLocalAccount(input);await setLocalSession(next.uid);setProfile(next);setUser(toLocalUser(next));return next},logout:async()=>{await setLocalSession(null);setUser(null);setProfile(null)}}),[user,profile,loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error('useAuth AuthProvider daxilində istifadə edilməlidir.');return value}
