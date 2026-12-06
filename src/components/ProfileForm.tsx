import { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors } from '../theme';

export function FormSection({ title, children }: PropsWithChildren<{ title: string }>) {
  return <View style={s.section}><Text style={s.sectionTitle}>{title}</Text>{children}</View>;
}

export function FormField({ label, required=false, error, hint, ...props }: TextInputProps & { label: string; required?: boolean; error?: string; hint?: string }) {
  return <View style={s.wrap}><Text style={s.label}>{label}{required&&<Text style={s.required}> *</Text>}</Text><TextInput {...props} placeholderTextColor="#98A7A4" style={[s.input,props.multiline&&s.multiline,error&&s.inputError,props.style]}/>{error?<Text style={s.error}>{error}</Text>:hint?<Text style={s.hint}>{hint}</Text>:null}</View>;
}

export function ProfileCompletion({value}:{value:number}){return <View style={s.completion}><View style={s.completionHead}><View><Text style={s.completionTitle}>Profilin tamamlanması</Text><Text style={s.completionText}>{value===100?'Bütün vacib məlumatlar tamamlanıb.':'Məcburi sahələr dolduqca faiz artacaq.'}</Text></View><Text style={s.completionValue}>{value}%</Text></View><View style={s.progress}><View style={[s.progressFill,{width:`${value}%`}]}/></View></View>}

export function ChoiceField({label,value,options,onChange,required=false,columns=2}:{label:string;value:string;options:string[];onChange:(value:string)=>void;required?:boolean;columns?:number}){return <View style={s.wrap}><Text style={s.label}>{label}{required&&<Text style={s.required}> *</Text>}</Text><View style={s.choices}>{options.map(option=><Pressable key={option} onPress={()=>onChange(option)} style={[s.choice,{width:`${100/columns-2}%`},value===option&&s.choiceActive]}><Text style={[s.choiceText,value===option&&s.choiceTextActive]}>{option}</Text></Pressable>)}</View></View>}

function localPhoneDigits(value:string){const digits=value.replace(/\D/g,'');return(digits.startsWith('994')?digits.slice(3):digits).slice(0,9)}
function formatLocalPhone(digits:string){return [digits.slice(0,2),digits.slice(2,5),digits.slice(5,7),digits.slice(7,9)].filter(Boolean).join(' ')}
export function PhoneField({label,value,onChange,required=false}:{label:string;value:string;onChange:(value:string)=>void;required?:boolean}){const local=localPhoneDigits(value);const incomplete=local.length>0&&local.length<9;return <View style={s.wrap}><Text style={s.label}>{label}{required&&<Text style={s.required}> *</Text>}</Text><View style={[s.phoneWrap,incomplete&&s.inputError]}><View style={s.prefix}><Text style={s.prefixText}>+994</Text></View><TextInput value={formatLocalPhone(local)} onChangeText={text=>{const digits=text.replace(/\D/g,'').slice(0,9);onChange(digits?`+994 ${formatLocalPhone(digits)}`:'')}} keyboardType="number-pad" maxLength={12} placeholder="50 000 00 00" placeholderTextColor="#98A7A4" style={s.phoneInput}/></View>{incomplete&&<Text style={s.error}>Nömrənin qalan 9 rəqəmini tam yazın</Text>}</View>}

function formatDate(value:string){const monthNames:Record<string,string>={yanvar:'01',fevral:'02',mart:'03',aprel:'04',may:'05',iyun:'06',iyul:'07',avqust:'08',sentyabr:'09',oktyabr:'10',noyabr:'11',dekabr:'12'};const old=value.trim().toLocaleLowerCase('az').match(/^(\d{1,2})\s+([^\s]+)\s+(\d{4})$/);if(old&&monthNames[old[2]])return`${old[1].padStart(2,'0')}.${monthNames[old[2]]}.${old[3]}`;const digits=value.replace(/\D/g,'').slice(0,8),rawDay=digits.slice(0,2),rawMonth=digits.slice(2,4),year=digits.slice(4,8),day=rawDay.length===2?String(Math.min(31,Math.max(1,Number(rawDay)))).padStart(2,'0'):rawDay,month=rawMonth.length===2?String(Math.min(12,Math.max(1,Number(rawMonth)))).padStart(2,'0'):rawMonth;return[day,month,year].filter(Boolean).join('.')}
export function DateField({label,value,onChange,required=false,hint}:{label:string;value:string;onChange:(value:string)=>void;required?:boolean;hint?:string}){const formatted=formatDate(value);const incomplete=formatted.length>0&&formatted.length<10;return <View style={s.wrap}><Text style={s.label}>{label}{required&&<Text style={s.required}> *</Text>}</Text><TextInput value={formatted} onChangeText={text=>onChange(formatDate(text))} keyboardType="number-pad" maxLength={10} placeholder="GG.AA.İİİİ" placeholderTextColor="#98A7A4" style={[s.input,incomplete&&s.inputError]}/>{incomplete?<Text style={s.error}>Tarixi tam yazın: gün, ay və il</Text>:hint?<Text style={s.hint}>{hint}</Text>:null}</View>}

const s = StyleSheet.create({
  section: { gap: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, borderRadius: 20, padding: 17 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: colors.text, marginBottom: 2 },
  wrap: { gap: 7 },
  label: { fontSize: 12, fontWeight: '700', color: colors.muted },
  required:{color:colors.danger},
  input: { minHeight: 52, borderWidth: 1, borderColor: colors.border, borderRadius: 14, backgroundColor: '#F9FBFA', paddingHorizontal: 14, color: colors.text, fontSize: 14 },
  inputError:{borderColor:'#E19A94',backgroundColor:'#FFF9F8'},error:{fontSize:10,color:colors.danger,marginTop:-2},hint:{fontSize:9.5,color:colors.muted,marginTop:-2},
  multiline: { minHeight: 88, paddingTop: 13, textAlignVertical: 'top' },
  completion:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:18,padding:14},completionHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},completionTitle:{fontSize:12,fontWeight:'800',color:colors.text},completionText:{fontSize:9.5,color:colors.muted,marginTop:3},completionValue:{fontSize:18,fontWeight:'800',color:colors.primary},progress:{height:7,borderRadius:4,backgroundColor:'#DCEBE8',marginTop:12,overflow:'hidden'},progressFill:{height:'100%',borderRadius:4,backgroundColor:colors.primary},
  choices:{flexDirection:'row',flexWrap:'wrap',gap:8},choice:{minHeight:46,borderWidth:1,borderColor:colors.border,borderRadius:13,backgroundColor:'#F9FBFA',alignItems:'center',justifyContent:'center',paddingHorizontal:8},choiceActive:{backgroundColor:colors.primary,borderColor:colors.primary},choiceText:{fontSize:12,fontWeight:'700',color:colors.text},choiceTextActive:{color:'#fff'},
  phoneWrap:{height:52,borderWidth:1,borderColor:colors.border,borderRadius:14,backgroundColor:'#F9FBFA',flexDirection:'row',alignItems:'center',overflow:'hidden'},prefix:{height:'100%',paddingHorizontal:13,backgroundColor:colors.primarySoft,borderRightWidth:1,borderRightColor:colors.border,alignItems:'center',justifyContent:'center'},prefixText:{fontSize:13,fontWeight:'800',color:colors.primaryDark},phoneInput:{flex:1,height:'100%',paddingHorizontal:12,fontSize:14,color:colors.text,letterSpacing:.3},
});
