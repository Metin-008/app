import { router } from 'expo-router';
import { DoctorVisit } from './doctor-data';

export function openDoctorVisit(item:Pick<DoctorVisit,'id'|'mode'>){
  router.push({
    pathname:item.mode==='Onlayn'?'/(doctor)/online-visit/[id]':'/(doctor)/patient-note/[id]',
    params:{id:item.id},
  });
}
