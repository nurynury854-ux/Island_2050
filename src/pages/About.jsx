// About page: a road trip you drive by scrolling. The texts are in components/road/route.js.
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import RoadTrip from '../components/road/RoadTrip.jsx';
import StillRoad from '../components/road/StillRoad.jsx';

const BIG_ENOUGH = '(min-width: 900px) and (min-height: 480px)';

export default function About() {
  const noAnimations = useReducedMotion();
  const [bigScreen, setBigScreen] = useState(() => window.matchMedia(BIG_ENOUGH).matches);
  useEffect(() => {
    const query = window.matchMedia(BIG_ENOUGH);
    const onChange = () => setBigScreen(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return noAnimations || !bigScreen ? <StillRoad /> : <RoadTrip />;
}
