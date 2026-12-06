import AsyncStorage from '@react-native-async-storage/async-storage';

export type Medication={id:string;name:string;dose:string;times:string[];period:string;instruction:string;active:boolean;takenDates:string[]};
export type MedicalDocument={id:string;title:string;type:'Analiz'|'Resept'|'Həkim rəyi'|'Qəbz';date:string;clinic:string;doctor?:string;status:'Hazırdır'|'Gözlənilir';route?:string};
export type PaymentRecord={id:string;appointmentId:string;title:string;date:string;amount:number;method:string;status:'Ödənilib'|'Gözlənilir'|'Geri qaytarılıb';receiptNo?:string};

const MEDICATIONS='@klinika/medications-v1';
const PAYMENTS='@klinika/payments-v1';
const medicationSeed:Medication[]=[
  {id:'m1',name:'Maqnezium B6',dose:'1 tablet',times:['09:00'],period:'30 gün',instruction:'Səhər yeməyindən sonra',active:true,takenDates:[]},
  {id:'m2',name:'Vitamin D3',dose:'5 damcı',times:['13:00'],period:'60 gün',instruction:'Yeməklə birlikdə',active:true,takenDates:[]},
];
const paymentSeed:PaymentRecord[]=[
  {id:'p1',appointmentId:'a2',title:'Nevroloq qəbulu',date:'18 noyabr 2026',amount:45,method:'Bank kartı',status:'Ödənilib',receiptNo:'KL-261118-2048'},
  {id:'p2',appointmentId:'a1',title:'Kardioloq qəbulu',date:'26 noyabr 2026',amount:60,method:'Klinikada ödəniş',status:'Gözlənilir'},
];
export const documents:MedicalDocument[]=[
  {id:'blood',title:'Ümumi qan analizi',type:'Analiz',date:'20 noyabr 2026',clinic:'Klinika laboratoriyası',doctor:'Dr. Aysel Məmmədova',status:'Hazırdır',route:'/(patient)/analysis/blood'},
  {id:'bio',title:'Biokimyəvi qan analizi',type:'Analiz',date:'20 noyabr 2026',clinic:'Klinika laboratoriyası',doctor:'Dr. Elvin Əliyev',status:'Hazırdır',route:'/(patient)/analysis/bio'},
  {id:'rx-a2',title:'Nevroloq resepti',type:'Resept',date:'18 noyabr 2026',clinic:'Medera Hospital',doctor:'Dr. Elvin Əliyev',status:'Hazırdır',route:'/(patient)/appointment/a2'},
  {id:'note-a2',title:'Müayinə rəyi',type:'Həkim rəyi',date:'18 noyabr 2026',clinic:'Medera Hospital',doctor:'Dr. Elvin Əliyev',status:'Hazırdır',route:'/(patient)/appointment/a2'},
  {id:'ecg',title:'EKQ nəticəsi',type:'Analiz',date:'24 noyabr 2026',clinic:'Kardiologiya şöbəsi',status:'Gözlənilir'},
];

async function load<T>(key:string,seed:T):Promise<T>{const raw=await AsyncStorage.getItem(key);if(!raw){await AsyncStorage.setItem(key,JSON.stringify(seed));return seed}try{return JSON.parse(raw) as T}catch{return seed}}
export const loadMedications=()=>load<Medication[]>(MEDICATIONS,medicationSeed);
export async function saveMedications(items:Medication[]){await AsyncStorage.setItem(MEDICATIONS,JSON.stringify(items))}
export async function addMedication(item:Medication){const items=await loadMedications();await saveMedications([item,...items])}
export async function updateMedication(id:string,patch:Partial<Medication>){const items=await loadMedications();const next=items.map(x=>x.id===id?{...x,...patch}:x);await saveMedications(next);return next}
export const loadPayments=()=>load<PaymentRecord[]>(PAYMENTS,paymentSeed);
