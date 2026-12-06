import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { AppHeader } from '../../src/components/AppHeader';
import { AppPage } from '../../src/components/AppPage';
import { FadeIn } from '../../src/components/Motion';
import { Card } from '../../src/components/Ui';
import { colors } from '../../src/theme';

type Hospital = { id: number; name: string; latitude: number; longitude: number; distance: number };
type OverpassElement = { id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: { name?: string; 'name:az'?: string } };

function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const radius = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const value = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return radius * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

async function findNearestHospital(latitude: number, longitude: number) {
  const query = `[out:json][timeout:15];(node["amenity"="hospital"](around:20000,${latitude},${longitude});way["amenity"="hospital"](around:20000,${latitude},${longitude});relation["amenity"="hospital"](around:20000,${latitude},${longitude}););out center tags;`;
  const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`);
  if (!response.ok) throw new Error('Xəstəxana axtarışı alınmadı.');
  const data = await response.json() as { elements: OverpassElement[] };
  const hospitals = data.elements.flatMap<Hospital>(item => {
    const lat = item.lat ?? item.center?.lat;
    const lon = item.lon ?? item.center?.lon;
    if (lat === undefined || lon === undefined) return [];
    return [{ id: item.id, name: item.tags?.['name:az'] ?? item.tags?.name ?? 'Yaxın xəstəxana', latitude: lat, longitude: lon, distance: distanceKm(latitude, longitude, lat, lon) }];
  });
  return hospitals.sort((a, b) => a.distance - b.distance)[0] ?? null;
}

export default function Emergency() {
  const [loading, setLoading] = useState(false);
  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [error, setError] = useState('');

  async function locateHospital() {
    setLoading(true); setError(''); setHospital(null);
    try {
      let permission = await Location.getForegroundPermissionsAsync();
      if (permission.status !== 'granted' && permission.canAskAgain) permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setLoading(false);
        Alert.alert('Konum icazəsi bağlıdır','Ən yaxın xəstəxananı tapmaq üçün tətbiq ayarlarında konum icazəsini aktiv edin.',[
          {text:'İmtina',style:'cancel'},
          {text:'Ayarlara keç',onPress:()=>Linking.openSettings()},
        ]);
        return;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const nearest = await findNearestHospital(position.coords.latitude, position.coords.longitude);
      if (!nearest) {
        await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`hospital near ${position.coords.latitude},${position.coords.longitude}`)}`);
        return;
      }
      setHospital(nearest);
      await Linking.openURL(`https://www.google.com/maps/dir/?api=1&origin=${position.coords.latitude},${position.coords.longitude}&destination=${nearest.latitude},${nearest.longitude}&travelmode=driving`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Konum müəyyən edilə bilmədi.');
    } finally { setLoading(false); }
  }

  return <AppPage><AppHeader title="Təcili yardım" subtitle="Təcili vəziyyətdə dərhal əlaqə saxlayın" back />
    <FadeIn><View style={s.hero}><View style={s.pulse}><Ionicons name="medical" size={36} color="#fff" /></View><Text style={s.heroTitle}>Təcili tibbi yardım</Text><Text style={s.heroText}>Həyati təhlükə, ağır travma və ya kəskin vəziyyət zamanı 103 xidmətinə zəng edin.</Text><Pressable onPress={() => Linking.openURL('tel:103')} style={s.call}><Ionicons name="call" size={22} color="#D1433A" /><View style={s.callCopy}><Text style={s.callLabel}>Təcili zəng</Text><Text style={s.callNumber}>103</Text></View><Ionicons name="chevron-forward" size={22} color="#D1433A" /></Pressable></View></FadeIn>
    <View style={s.locationCard}><View style={s.locationIcon}><Ionicons name="navigate" size={26} color={colors.primary} /></View><Text style={s.locationTitle}>Ən yaxın xəstəxanaya get</Text><Text style={s.locationText}>Cari konumunuz müəyyən edilir, yaxınlıqdakı xəstəxana tapılır və xəritədə avtomobil marşrutu açılır.</Text><Pressable disabled={loading} onPress={locateHospital} style={[s.route, loading && { opacity: .6 }]}><Ionicons name={loading ? 'hourglass-outline' : 'location-outline'} size={19} color="#fff" /><Text style={s.routeText}>{loading ? 'Konum və xəstəxana axtarılır...' : 'Konumla marşrut qur'}</Text></Pressable>{hospital && <View style={s.found}><Ionicons name="checkmark-circle" size={20} color={colors.success} /><View><Text style={s.foundName}>{hospital.name}</Text><Text style={s.foundDistance}>Təxminən {hospital.distance.toFixed(1)} km məsafədə</Text></View></View>}{!!error && <View style={s.error}><Ionicons name="alert-circle-outline" size={20} color={colors.danger} /><Text style={s.errorText}>{error}</Text></View>}</View>
    <Text style={s.section}>Nə vaxt 103-ə zəng etməli?</Text>{['Şüur itkisi və ya nəfəs alma çətinliyi','Güclü sinə ağrısı və ürək tutması əlamətləri','Ağır qanaxma, travma və ya yanıq','İnsult əlamətləri və qəfil iflic'].map((text,index)=><Card key={text}><View style={s.item}><View style={s.number}><Text style={s.numberText}>{index+1}</Text></View><Text style={s.itemText}>{text}</Text></View></Card>)}
  </AppPage>;
}

const s=StyleSheet.create({hero:{backgroundColor:'#A93732',borderRadius:25,padding:22,alignItems:'center'},pulse:{width:68,height:68,borderRadius:34,backgroundColor:'rgba(255,255,255,.15)',alignItems:'center',justifyContent:'center'},heroTitle:{fontSize:23,fontWeight:'800',color:'#fff',marginTop:13},heroText:{fontSize:13,lineHeight:19,color:'#F9DAD8',textAlign:'center',marginTop:7},call:{width:'100%',backgroundColor:'#fff',borderRadius:17,padding:14,marginTop:18,flexDirection:'row',alignItems:'center',gap:13},callCopy:{flex:1},callLabel:{fontSize:11,color:'#8F5B58'},callNumber:{fontSize:22,fontWeight:'800',color:'#A93732'},locationCard:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:23,padding:19,alignItems:'center'},locationIcon:{width:54,height:54,borderRadius:18,backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},locationTitle:{fontSize:18,fontWeight:'800',color:colors.text,marginTop:12},locationText:{fontSize:12,lineHeight:18,color:colors.muted,textAlign:'center',marginTop:6},route:{width:'100%',height:51,borderRadius:15,backgroundColor:colors.primary,marginTop:15,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8},routeText:{color:'#fff',fontSize:13,fontWeight:'700'},found:{width:'100%',backgroundColor:'#EDF8F2',borderRadius:13,padding:11,marginTop:11,flexDirection:'row',gap:9,alignItems:'center'},foundName:{fontSize:12,fontWeight:'800',color:colors.text},foundDistance:{fontSize:10,color:colors.muted,marginTop:2},error:{width:'100%',backgroundColor:'#FFF2F1',borderRadius:13,padding:11,marginTop:11,flexDirection:'row',gap:8,alignItems:'center'},errorText:{flex:1,fontSize:11,lineHeight:16,color:colors.danger},section:{fontSize:18,fontWeight:'800',color:colors.text,marginTop:4},item:{flexDirection:'row',alignItems:'center',gap:12},number:{width:35,height:35,borderRadius:12,backgroundColor:'#FCECEA',alignItems:'center',justifyContent:'center'},numberText:{color:'#B54039',fontWeight:'800'},itemText:{flex:1,fontSize:13,lineHeight:19,color:colors.text,fontWeight:'600'}});
