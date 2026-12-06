import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection,deleteDoc,doc,getDocs,serverTimestamp,setDoc,writeBatch } from 'firebase/firestore';
import { getFirebaseServices,isFirebaseConfigured } from './firebase';
export type InventoryCategory='medicine'|'supply'|'equipment';
export type InventoryItem={id:string;name:string;sku:string;category:InventoryCategory;stock:number;minimumStock:number;unit:string;expiryDate:string;supplier:string;active:boolean;updatedAt:string};
const KEY='@klinika/admin-inventory';
const seed:InventoryItem[]=[
 {id:'i1',name:'Parasetamol 500 mg',sku:'MED-001',category:'medicine',stock:18,minimumStock:20,unit:'qutu',expiryDate:'2027-04-30',supplier:'MedSupply MMC',active:true,updatedAt:new Date().toISOString()},
 {id:'i2',name:'Steril əlcək',sku:'SUP-014',category:'supply',stock:240,minimumStock:100,unit:'cüt',expiryDate:'2028-02-15',supplier:'SafeMed',active:true,updatedAt:new Date().toISOString()},
 {id:'i3',name:'Birdəfəlik şpris 5 ml',sku:'SUP-022',category:'supply',stock:12,minimumStock:50,unit:'ədəd',expiryDate:'2027-08-01',supplier:'MedSupply MMC',active:true,updatedAt:new Date().toISOString()},
 {id:'i4',name:'EKQ elektrodu',sku:'EQP-008',category:'equipment',stock:35,minimumStock:25,unit:'paket',expiryDate:'2026-12-12',supplier:'KardioTex',active:true,updatedAt:new Date().toISOString()},
];
const demo=()=>!isFirebaseConfigured||process.env.EXPO_PUBLIC_DEMO_MODE==='true';
async function demoItems(){const raw=await AsyncStorage.getItem(KEY);if(raw)try{return JSON.parse(raw) as InventoryItem[]}catch{}await AsyncStorage.setItem(KEY,JSON.stringify(seed));return seed}
export async function loadInventory():Promise<InventoryItem[]>{if(demo())return demoItems();const{db}=getFirebaseServices(),snap=await getDocs(collection(db,'inventory_items'));return snap.docs.map(x=>({id:x.id,...x.data()} as InventoryItem)).sort((a,b)=>a.name.localeCompare(b.name,'az'))}
export async function saveInventoryItem(item:InventoryItem,action='inventory_item_saved'){if(demo()){const items=await demoItems(),next=items.some(x=>x.id===item.id)?items.map(x=>x.id===item.id?item:x):[item,...items];await AsyncStorage.setItem(KEY,JSON.stringify(next));return}const{auth,db}=getFirebaseServices(),batch=writeBatch(db);batch.set(doc(db,'inventory_items',item.id),item);batch.set(doc(collection(db,'audit_logs')),{action,targetId:item.id,targetName:item.name,actorId:auth.currentUser?.uid??null,stock:item.stock,createdAt:serverTimestamp()});if(item.active&&item.stock<=item.minimumStock&&auth.currentUser)batch.set(doc(collection(db,'notifications')),{recipientId:auth.currentUser.uid,senderId:auth.currentUser.uid,title:'Kritik anbar ehtiyatı',text:`${item.name}: ${item.stock} ${item.unit} qalıb. Minimum hədd ${item.minimumStock}-dir.`,type:'inventory',route:'/(admin)/inventory',unread:true,createdAt:new Date().toISOString()});await batch.commit()}
export async function deleteInventoryItem(item:InventoryItem){if(demo()){const items=await demoItems();await AsyncStorage.setItem(KEY,JSON.stringify(items.filter(x=>x.id!==item.id)));return}const{auth,db}=getFirebaseServices();await deleteDoc(doc(db,'inventory_items',item.id));await setDoc(doc(collection(db,'audit_logs')),{action:'inventory_item_deleted',targetId:item.id,targetName:item.name,actorId:auth.currentUser?.uid??null,createdAt:serverTimestamp()})}
