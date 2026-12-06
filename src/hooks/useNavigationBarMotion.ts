import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { resetNavigationMotion, subscribeNavigationMotion } from '../lib/nav-bar-motion';

export function useNavigationBarMotion(route:string){
  const progress=useRef(new Animated.Value(0)).current;
  useEffect(()=>{resetNavigationMotion();const subscription=subscribeNavigationMotion(compact=>Animated.timing(progress,{toValue:compact?1:0,duration:compact?215:195,easing:Easing.bezier(.2,.85,.28,1),useNativeDriver:false}).start());return()=>subscription.remove()},[progress,route]);
  return progress;
}
