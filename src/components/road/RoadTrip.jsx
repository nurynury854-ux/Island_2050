// ─────────────────────────────────────────────────────────────
//  ROAD TRIP (About page)
//
//  Scrolling drives a little blue truck across Penglai, from a
//  smoggy 2026 to a clean 2050. The page is very tall, but the
//  picture stays in place ("sticky"), and the scroll position
//  decides how far along the road we are.
//
//  How the depth works: the picture is a stack of layers. When
//  the truck moves 100 units, the road moves 100, the hills 35
//  and the mountains only 12. Things far away seem to move
//  slower, just like out of a real car window ("parallax").
//
//    route.js      what is on the road, and where
//    Scenery.jsx   the drawings (mountains, fields, shops…)
//    Truck.jsx     the truck, its driver and its passengers
//    RoadSigns.jsx the signs and billboards with the texts
//    Dashboard.jsx speed, year and the list of stops
// ─────────────────────────────────────────────────────────────

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValueEvent, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';
import { ROAD_LENGTH, STOPS, HITCHHIKERS } from './route.js';
import { Sky, FarMountains, Hills, HillLights, Lanterns, Countryside, Foreground } from './Scenery.jsx';
import { Truck, Headlights, TRUCK_WIDTH } from './Truck.jsx';
import RoadSigns from './RoadSigns.jsx';
import Dashboard from './Dashboard.jsx';
import { honkSound, pickupSound } from '../../audio/sound.js';
import { useLang } from '../../i18n/LanguageContext.jsx';
import './RoadTrip.css';

const NAV = 64; // height of the navigation bar, in pixels
const DASHBOARD = 68; // height of the dashboard
const VIEW_HEIGHT = 588; // the drawing is 588 units high
const MIN_VIEW_WIDTH = 1000; // …and at least this wide, so every billboard fits
const SCROLL_PER_UNIT = 0.75; // less = the truck covers more road per scroll

/** How big one road unit is on this screen, and how many units fit next to each other. */
function measure() {
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight - NAV - DASHBOARD;
  const scale = Math.max(0.4, Math.min(height / VIEW_HEIGHT, width / MIN_VIEW_WIDTH));
  return { scale, viewWidth: width / scale };
}

export default function RoadTrip() {
  const { t } = useLang();
  const sectionRef = useRef(null);
  const [{ scale, viewWidth }, setSize] = useState(measure);

  useLayoutEffect(() => {
    const onResize = () => setSize(measure());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // ── Scroll → position on the road ──
  const roadToScroll = ROAD_LENGTH - viewWidth; // how far the camera can travel
  const scrollLength = roadToScroll * scale * SCROLL_PER_UNIT;
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: [`start ${NAV}px`, 'end end'] });
  // The spring makes the truck speed up and roll out softly instead of jumping with every wheel click.
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.5, restDelta: 0.00001, restSpeed: 0.00001 });
  const camera = useTransform(progress, (p) => p * roadToScroll); // the road position at the left edge of the screen
  const middle = useTransform(camera, (c) => c + viewWidth / 2); // …and in the middle

  // The truck stays on the left while the world moves, and pulls ahead at the very end.
  const truckX = useTransform(progress, [0, 0.03, 0.92, 1], [0.04, 0.13, 0.13, 0.62].map((share) => share * viewWidth));
  const speed = useSpring(useVelocity(camera), { stiffness: 120, damping: 30 });

  // ── Things that change only now and then (so React re-draws as little as possible) ──
  const [riders, setRiders] = useState(0); // how many citizens have been picked up
  const [stop, setStop] = useState(0); // index of the nearest stop
  const [atNight, setAtNight] = useState(false);
  const ridersRef = useRef(0);
  const update = useCallback(() => {
    const truckFront = camera.get() + truckX.get() + TRUCK_WIDTH;
    const count = HITCHHIKERS.filter((h) => h.x < truckFront).length;
    if (count > ridersRef.current) pickupSound();
    ridersRef.current = count;
    setRiders(count);

    const here = middle.get();
    let nearest = 0;
    STOPS.forEach((s, i) => {
      if (Math.abs(s.x - here) < Math.abs(STOPS[nearest].x - here)) nearest = i;
    });
    setStop(camera.get() < 250 ? 0 : nearest);
    setAtNight(here > 7100 && here < 11500);
  }, [camera, middle, truckX]);
  useMotionValueEvent(camera, 'change', update);
  useEffect(update, [update, viewWidth]);

  // ── Driving to a stop by itself (dashboard buttons and the ← → keys) ──
  const drive = useRef(null);
  const driveTo = useCallback(
    (index) => {
      const target = STOPS[Math.max(0, Math.min(STOPS.length - 1, index))];
      const cameraGoal = Math.max(0, Math.min(roadToScroll, target.x - viewWidth / 2));
      const top = sectionRef.current.getBoundingClientRect().top + window.scrollY - NAV;
      const goal = top + (cameraGoal / roadToScroll) * scrollLength;
      const distance = Math.abs(goal - window.scrollY);
      // Seconds for a slow cruise (less if we are already partly there), or 0 for a normal drive
      const wholeWay = target.cruise && index === stop + 1 ? (target.x - STOPS[index - 1].x) * scale * SCROLL_PER_UNIT : 0;
      const cruise = wholeWay ? target.cruise * Math.min(1, distance / wholeWay) : 0;
      drive.current?.stop();
      drive.current = animate(window.scrollY, goal, {
        duration: cruise || Math.min(4.5, 0.8 + distance / 900),
        ease: cruise ? [0.2, 0.05, 0.8, 0.95] : [0.45, 0, 0.3, 1],
        onUpdate: (y) => window.scrollTo(0, y),
      });
    },
    [roadToScroll, scrollLength, viewWidth, scale, stop],
  );

  useEffect(() => {
    const letGo = () => drive.current?.stop(); // scrolling yourself takes the wheel back
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') driveTo(stop + 1);
      else if (e.key === 'ArrowLeft') driveTo(stop - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('wheel', letGo, { passive: true });
    window.addEventListener('touchstart', letGo, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('wheel', letGo);
      window.removeEventListener('touchstart', letGo);
      window.removeEventListener('keydown', onKey);
    };
  }, [driveTo, stop]);
  useEffect(() => () => drive.current?.stop(), []);

  // ── The stack of layers, from the back to the front ──
  const onTheRoad = useTransform(camera, (c) => -c);
  const nightTint = useTransform(middle, [5600, 6900, 7700, 10900, 11500], [0, 0.2, 0.62, 0.62, 0]);
  const smog = useTransform(middle, [900, 2500], [0.75, 0]);
  const nightVisible = useTransform(nightTint, (o) => (o > 0.001 ? 'visible' : 'hidden'));
  const smogVisible = useTransform(smog, (o) => (o > 0.001 ? 'visible' : 'hidden'));
  const layer = { camera, middle, viewWidth };

  return (
    <section
      ref={sectionRef}
      className="road-trip"
      style={{ height: `calc(100vh - ${NAV}px + ${scrollLength}px)` }}
      aria-label={t('A road trip through the project')}
    >
      <div className="road-stage">
        <div className="road-view" style={{ width: viewWidth, transform: `scale(${scale})` }}>
          <Sky {...layer} />
          <FarMountains {...layer} />
          <Hills {...layer} />
          <motion.div className="road-smog" style={{ opacity: smog, visibility: smogVisible }} aria-hidden="true" />
          <motion.div className="road-world" style={{ x: onTheRoad }} aria-hidden="true">
            <Countryside middle={middle} />
          </motion.div>
          <Foreground {...layer} />

          {/* Darkens everything behind it at night. The neon, the lanterns and the headlights come after it, so they glow. */}
          <motion.div className="road-night" style={{ opacity: nightTint, visibility: nightVisible }} aria-hidden="true" />
          <HillLights {...layer} />
          <Lanterns {...layer} />
          <Truck x={truckX} camera={camera} speed={speed} riders={riders} atNight={atNight} onHonk={honkSound} />
          <motion.div className="road-world" style={{ x: onTheRoad }}>
            <RoadSigns camera={camera} riders={riders} onFocusFinish={() => driveTo(STOPS.length - 1)} />
          </motion.div>
          <Headlights x={truckX} on={atNight} />
        </div>
        <Dashboard progress={progress} middle={middle} speed={speed} stop={stop} riders={riders} onDriveTo={driveTo} />
      </div>
    </section>
  );
}
