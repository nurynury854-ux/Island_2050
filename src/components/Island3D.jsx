// ─────────────────────────────────────────────────────────────
//  THE 3D ISLAND (used by the /island-3d page).
//
//  The same island as the 2D map, built from simple 3D shapes
//  with three.js through react-three-fiber (React components for
//  3D: <mesh> is an object, <boxGeometry> its shape,
//  <meshStandardMaterial> its surface). No 3D model files.
//
//  Like the 2D map it is driven by the game:
//    stats    → city height, forest, reservoir, land color, smog, floods
//    features → which projects exist ('none' | 'building' | 'done')
//  Positions come from islandLayout.js (the 2D map's coordinates),
//  converted with X() and Z() below.
//
//  Animation happens in useFrame (runs every frame, ~60× a second):
//  numbers glide to their new values, projects grow in, turbines spin.
// ─────────────────────────────────────────────────────────────

import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Line } from '@react-three/drei';
import * as THREE from 'three';
import { START_STATS } from '../game/constants.js';
import { ISLAND_PATH, BUILDINGS, TREES, TURBINES, TURBINES_2, NEW_TREES, PADDIES, WETLANDS } from './islandLayout.js';

// ── From 2D map coordinates to 3D ────────────────────────────
// 40 drawing pixels = 1 unit in 3D. The island's middle (430, 262) becomes the 3D origin.
const PX = 40;
const X = (x) => (x - 430) / PX;
const Z = (y) => (y - 262) / PX;
const LAND = 0.3; // height of the land above the sea

const clamp01 = (n) => Math.max(0, Math.min(1, n));
const mixColor = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), clamp01(t));

// What happens when the mouse points at or clicks something (set by the page):
//   hover(info)         shows its name     select(info, point)   opens its info card
// info = { kind: 'project' | 'place', id, title, building }
const InteractContext = createContext({ hover: () => {}, select: () => {} });

/** The mouse handlers that make a group pointable and clickable. */
function usePick(info) {
  const { hover, select } = useContext(InteractContext);
  return {
    onPointerOver: (e) => {
      e.stopPropagation(); // only the front-most thing under the mouse counts
      hover(info);
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: () => {
      hover(null);
      document.body.style.cursor = '';
    },
    onClick: (e) => {
      e.stopPropagation();
      if (e.delta > 6) return; // the mouse moved: that was a drag to turn the island, not a click
      select(info, e.point.clone());
    },
  };
}

/** A place on the island (the city, the reservoir…) that can be pointed at and clicked. */
function Place({ id, title, children }) {
  return <group {...usePick({ kind: 'place', id, title })}>{children}</group>;
}

// ── Small animation helpers ──────────────────────────────────

/** A number that glides towards `target` instead of jumping (read it as ref.current). */
function useEased(target, speed = 2.5) {
  const value = useRef(target);
  useFrame((_, dt) => {
    value.current += (target - value.current) * Math.min(1, dt * speed);
  });
  return value;
}

/** Grows its children in when `show` becomes true, and shrinks them away when it turns false. */
function Grow({ show, children, ...props }) {
  const group = useRef();
  const [mounted, setMounted] = useState(show);
  if (show && !mounted) setMounted(true);

  useLayoutEffect(() => {
    group.current?.scale.setScalar(0.001); // start tiny
  }, [mounted]);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const s = g.scale.x + ((show ? 1 : 0) - g.scale.x) * Math.min(1, dt * 5);
    g.scale.setScalar(Math.max(s, 0.001));
    if (!show && s < 0.02) setMounted(false);
  });

  return mounted ? (
    <group ref={group} {...props}>
      {children}
    </group>
  ) : null;
}

/** A project: grows in, is see-through while under construction, and names itself on hover. */
function Feature({ status, title, policy, children, ...props }) {
  const pick = usePick({ kind: 'project', id: policy, title, building: status === 'building' });
  return (
    <Grow show={status !== 'none'} {...pick} {...props}>
      <BuildingContext.Provider value={status === 'building'}>{children}</BuildingContext.Provider>
    </Grow>
  );
}
const BuildingContext = createContext(false);

/** The standard surface: flat-shaded (low-poly look), see-through while under construction. */
function Mat({ color, ...props }) {
  const building = useContext(BuildingContext);
  return <meshStandardMaterial color={color} flatShading transparent={building} opacity={building ? 0.45 : 1} {...props} />;
}

// ── The island's shape ───────────────────────────────────────

/** Turns the 2D map's SVG outline into a three.js Shape (scaled around the middle). */
function islandShape(scale = 1) {
  const tokens = ISLAND_PATH.replace(/,/g, ' ').trim().split(/\s+/);
  const shape = new THREE.Shape();
  // A shape is drawn flat and then laid down, so the map's y becomes −Z.
  const p = (x, y) => [X(x) * scale, -Z(y) * scale];
  for (let i = 0; i < tokens.length; ) {
    const cmd = tokens[i++];
    if (cmd === 'M') {
      shape.moveTo(...p(+tokens[i], +tokens[i + 1]));
      i += 2;
    } else if (cmd === 'C') {
      const n = tokens.slice(i, i + 6).map(Number);
      shape.bezierCurveTo(...p(n[0], n[1]), ...p(n[2], n[3]), ...p(n[4], n[5]));
      i += 6;
    } else if (cmd === 'Z') shape.closePath();
  }
  return shape;
}

/** Clicking empty land or sea closes the info card. */
function useDeselect() {
  const { select } = useContext(InteractContext);
  return (e) => {
    if (e.delta <= 6) select(null);
  };
}

function Island({ stats }) {
  const shapes = useMemo(() => ({ land: islandShape(1), beach: islandShape(1.06), shallow: islandShape(1.2) }), []);
  const eco = useEased(stats.ecosystem);
  const land = useRef();
  useFrame(() => land.current.color.copy(mixColor('#b5a35f', '#4fa868', eco.current / 100)));
  const deselect = useDeselect();

  return (
    <group rotation={[-Math.PI / 2, 0, 0]} onClick={deselect}>
      {/* Light blue shallow water around the coast */}
      <mesh position={[0, 0, 0.01]} receiveShadow>
        <shapeGeometry args={[shapes.shallow, 48]} />
        <meshStandardMaterial color="#5fb8c0" transparent opacity={0.55} />
      </mesh>
      {/* Beach */}
      <mesh receiveShadow>
        <extrudeGeometry args={[shapes.beach, { depth: 0.16, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.06, curveSegments: 48 }]} />
        <meshStandardMaterial color="#efdcae" flatShading />
      </mesh>
      {/* Land: green when nature is healthy, brown when it isn't */}
      <mesh receiveShadow>
        {/* The rounded edge (bevel) adds its thickness on top, so the land's top ends up exactly at LAND */}
        <extrudeGeometry args={[shapes.land, { depth: LAND - 0.04, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, curveSegments: 48 }]} />
        <meshStandardMaterial ref={land} flatShading />
      </mesh>
    </group>
  );
}

// ── Nature ───────────────────────────────────────────────────

const MOUNTAINS = [
  [545, 220, 42, 85],
  [500, 245, 36, 70],
  [588, 255, 30, 55],
  [462, 272, 26, 40],
];

function Mountains({ stats }) {
  const eco = useEased(stats.ecosystem);
  const rock = useRef([]);
  useFrame(() => rock.current.forEach((m) => m?.color.copy(mixColor('#8e7f45', '#2f7d48', eco.current / 100))));
  const mountains = MOUNTAINS.map(([x, y, hw, h], i) => {
    const r = (hw / PX) * 1.1;
    const height = (h / PX) * 1.5;
    return (
      <group key={i} position={[X(x), LAND, Z(y) - r * 0.6]}>
        <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
          <coneGeometry args={[r, height, 6]} />
          <meshStandardMaterial ref={(m) => (rock.current[i] = m)} flatShading />
        </mesh>
        {/* Snow cap */}
        <mesh position={[0, height * 0.86, 0]} castShadow>
          <coneGeometry args={[r * 0.29, height * 0.28, 6]} />
          <meshStandardMaterial color="#f4f1ea" flatShading />
        </mesh>
      </group>
    );
  });
  return (
    <Place id="forest" title="Forests and mountains">
      {mountains}
    </Place>
  );
}

function Tree({ x, y, size = 1, color = '#2f7d48' }) {
  return (
    <group position={[X(x), LAND, Z(y)]} scale={size}>
      <mesh position={[0, 0.07, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.035, 0.14, 5]} />
        <Mat color="#5b4a2f" />
      </mesh>
      <mesh position={[0, 0.3, 0]} castShadow>
        <coneGeometry args={[0.15, 0.38, 6]} />
        <Mat color={color} />
      </mesh>
    </group>
  );
}

function Forest({ stats, features }) {
  const shown = Math.round((stats.ecosystem / 100) * TREES.length);
  const young = features.reforestation;
  return (
    <>
      <Place id="forest" title="Forests and mountains">
        {TREES.map(([x, y], i) => (
          <Grow key={i} show={i < shown}>
            <Tree x={x} y={y} />
          </Grow>
        ))}
      </Place>
      <Feature status={young ?? 'none'} title="Reforestation" policy="reforestation">
        {(young === 'done' ? NEW_TREES : NEW_TREES.slice(0, 4)).map(([x, y], i) => (
          <Tree key={i} x={x} y={y} size={young === 'done' ? 0.85 : 0.5} color="#5fb15f" />
        ))}
      </Feature>
    </>
  );
}

function Water({ stats, features }) {
  const water = useEased(stats.water);
  const lake = useRef();
  const paddies = useRef([]);
  useFrame(() => {
    // Same size rule as the 2D map: the lake's radius grows with the water stat
    const rx = (8 + water.current * 0.26) / PX;
    lake.current.scale.set(rx, 1, rx * 0.53);
    const green = mixColor('#c9a86a', '#8cc63f', (water.current - 15) / 55);
    paddies.current.forEach((m) => m?.color.copy(green));
  });
  return (
    <>
      {/* Reservoir: the dry lake bed, and the water on top of it */}
      <Place id="reservoir" title="The reservoir">
      <mesh position={[X(470), LAND + 0.005, Z(315)]} scale={[36 / PX, 1, 19 / PX]} receiveShadow>
        <cylinderGeometry args={[1, 1, 0.02, 40]} />
        <meshStandardMaterial color="#cdb98c" />
      </mesh>
      <mesh ref={lake} position={[X(470), LAND + 0.02, Z(315)]}>
        <cylinderGeometry args={[1, 1, 0.02, 40]} />
        <meshStandardMaterial color="#4fb3d9" roughness={0.15} metalness={0.2} />
      </mesh>
      </Place>
      {/* Rice paddies: green with water, brown in a drought */}
      <Place id="paddies" title="Rice paddies">
      {PADDIES.map(([x, y], i) => (
        <mesh key={i} position={[X(x + 6.5), LAND + 0.012, Z(y + 4.5)]} receiveShadow>
          <boxGeometry args={[12 / PX, 0.02, 8 / PX]} />
          <meshStandardMaterial ref={(m) => (paddies.current[i] = m)} />
        </mesh>
      ))}
      </Place>
      <Feature status={features.smartIrrigation ?? 'none'} title="Smart irrigation" policy="smartIrrigation">
        {[454, 469, 484].map((x) => (
          <mesh key={x} position={[X(x), LAND + 0.03, Z(360)]}>
            <boxGeometry args={[0.03, 0.02, 24 / PX]} />
            <Mat color="#4fb3d9" />
          </mesh>
        ))}
        <mesh position={[X(469), LAND + 0.03, Z(361)]}>
          <boxGeometry args={[66 / PX, 0.02, 0.03]} />
          <Mat color="#4fb3d9" />
        </mesh>
      </Feature>
    </>
  );
}

function Wetlands({ status }) {
  return (
    <Feature status={status} title="Restored wetlands & mangroves" policy="wetland">
      {WETLANDS.map(([x, y, rx, ry], i) => (
        <group key={i} position={[X(x), LAND + 0.01, Z(y)]}>
          <mesh scale={[rx / PX, 1, ry / PX]}>
            <cylinderGeometry args={[1, 1, 0.02, 24]} />
            <Mat color="#5aa0a0" />
          </mesh>
          <mesh position={[-rx / PX / 2, 0.08, 0]} castShadow>
            <icosahedronGeometry args={[0.1, 0]} />
            <Mat color="#2e6b45" />
          </mesh>
          <mesh position={[rx / PX / 3, 0.1, -0.03]} castShadow>
            <icosahedronGeometry args={[0.12, 0]} />
            <Mat color="#2e6b45" />
          </mesh>
        </group>
      ))}
    </Feature>
  );
}

// ── The city ─────────────────────────────────────────────────

function City({ stats, features }) {
  const shown = Math.round(4 + (stats.gdp / 100) * (BUILDINGS.length - 4));
  const greenRoofs = features.greenBuilding === 'done';
  const solar = features.solar ?? 'none';
  const buildings = BUILDINGS.map(([x, by, w, h], i) => {
    const width = w / PX;
    const height = (h / PX) * 1.4;
    const hasSolar = solar === 'done' || (solar === 'building' && i % 3 === 0);
    return (
      <Grow key={i} show={i < shown} position={[X(x + w / 2), LAND, Z(by) - width / 2]}>
        <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[width, height, width * 0.9]} />
          <meshStandardMaterial color={greenRoofs ? '#e4f2e1' : '#eef1f3'} flatShading />
        </mesh>
        {/* Window stripes on the front */}
        {Array.from({ length: Math.floor(height / 0.22) }, (_, r) => (
          <mesh key={r} position={[0, 0.16 + r * 0.22, (width * 0.9) / 2 + 0.002]}>
            <planeGeometry args={[width * 0.7, 0.06]} />
            <meshStandardMaterial color="#9fb3bf" />
          </mesh>
        ))}
        {greenRoofs && (
          <mesh position={[0, height + 0.015, 0]}>
            <boxGeometry args={[width, 0.03, width * 0.9]} />
            <meshStandardMaterial color="#5fb15f" />
          </mesh>
        )}
        {hasSolar && (
          <mesh position={[0, height + 0.04, 0]} rotation={[-0.25, 0, 0]}>
            <boxGeometry args={[width * 0.85, 0.02, width * 0.6]} />
            <meshStandardMaterial color="#2f5fb3" metalness={0.5} roughness={0.3} />
          </mesh>
        )}
      </Grow>
    );
  });
  return (
    <Place id="city" title="The city">
      {buildings}
    </Place>
  );
}

function CoalPlant({ stats, status }) {
  const closed = status === 'done';
  const pick = usePick({ kind: 'place', id: 'coal', title: closed ? 'Coal plant (closed)' : 'Coal power plant' });
  const smoke = useEased(closed ? 0 : clamp01(stats.emissions / 100));
  const puffs = useRef([]);
  useFrame(({ clock }) => {
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const t = (clock.elapsedTime * 0.35 + i / puffs.current.length) % 1; // 0 → 1, then starts again
      const chimney = i % 2;
      m.position.set(X(chimney ? 320 : 306) + t * 0.6, LAND + 0.95 + t * 1.6, Z(chimney ? 334 : 337) - t * 0.2);
      m.scale.setScalar((0.12 + t * 0.35) * (0.4 + smoke.current));
      m.material.opacity = (1 - t) * 0.65 * smoke.current;
    });
  });
  return (
    <group {...pick}>
      <mesh position={[X(318), LAND + 0.15, Z(361)]} castShadow>
        <boxGeometry args={[44 / PX, 0.3, 22 / PX]} />
        <meshStandardMaterial color={closed ? '#9a938e' : '#6d6560'} flatShading />
      </mesh>
      {[
        [306, 337],
        [320, 334],
      ].map(([x, y]) => (
        <mesh key={x} position={[X(x), LAND + 0.5, Z(y)]} castShadow>
          <cylinderGeometry args={[0.07, 0.1, 0.9, 8]} />
          <meshStandardMaterial color={closed ? '#a9a29c' : '#857b74'} flatShading />
        </mesh>
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} ref={(m) => (puffs.current[i] = m)}>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color="#8d8d8d" transparent opacity={0} depthWrite={false} flatShading />
        </mesh>
      ))}
    </group>
  );
}

function Projects({ features }) {
  const f = (id) => features[id] ?? 'none';
  const mrtPoints = useMemo(
    () => [[270, 330], [300, 300], [350, 268], [405, 262], [445, 292]].map(([x, y]) => new THREE.Vector3(X(x), LAND + 0.28, Z(y))),
    [],
  );
  const wallPoints = useMemo(
    () => [[222, 296], [228, 330], [254, 354], [290, 382], [336, 398]].map(([x, y]) => new THREE.Vector3(X(x) - 0.05, 0.16, Z(y) + 0.05)),
    [],
  );
  const mrtCurve = useMemo(() => new THREE.CatmullRomCurve3(mrtPoints), [mrtPoints]);
  const wallCurve = useMemo(() => new THREE.CatmullRomCurve3(wallPoints), [wallPoints]);

  return (
    <>
      <Feature status={f('fab')} title="Chip fab" policy="fab" position={[X(395), LAND, Z(165)]}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[70 / PX, 0.36, 26 / PX]} />
          <Mat color="#f2f5f7" />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[70 / PX + 0.01, 0.07, 26 / PX + 0.01]} />
          <Mat color="#5b5fc7" />
        </mesh>
      </Feature>

      <Feature status={f('nuclear')} title="Nuclear power plant" policy="nuclear" position={[X(598), LAND, Z(185)]}>
        <mesh position={[-0.15, 0.08, 0]} castShadow>
          <boxGeometry args={[0.7, 0.16, 0.3]} />
          <Mat color="#dfe5e8" />
        </mesh>
        <mesh position={[-0.2, 0.16, 0]} castShadow>
          <sphereGeometry args={[0.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <Mat color="#f2f5f7" />
        </mesh>
        <mesh position={[0.45, 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.24, 0.6, 16, 1, true]} />
          <Mat color="#cfd8dc" side={THREE.DoubleSide} />
        </mesh>
      </Feature>

      <Feature status={f('waterRecycling')} title="Water recycling plant" policy="waterRecycling">
        {[
          [410, 338],
          [430, 340],
        ].map(([x, y]) => (
          <group key={x} position={[X(x), LAND, Z(y)]}>
            <mesh position={[0, 0.1, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.2, 0.2, 20]} />
              <Mat color="#cfe9f2" />
            </mesh>
            <mesh position={[0, 0.205, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.01, 20]} />
              <Mat color="#4fb3d9" />
            </mesh>
          </group>
        ))}
      </Feature>

      <Feature status={f('batteryStorage')} title="Grid battery storage" policy="batteryStorage">
        {[0, 1, 2].map((i) => (
          <group key={i} position={[X(354 + i * 11), LAND, Z(380)]}>
            <mesh position={[0, 0.1, 0]} castShadow>
              <boxGeometry args={[0.22, 0.2, 0.3]} />
              <Mat color="#f2f5f7" />
            </mesh>
            <mesh position={[0, 0.1, 0.151]}>
              <planeGeometry args={[0.08, 0.12]} />
              <Mat color="#3f9b5a" />
            </mesh>
          </group>
        ))}
      </Feature>

      <Feature status={f('mrt')} title="MRT metro line" policy="mrt">
        <mesh castShadow>
          <tubeGeometry args={[mrtCurve, 64, 0.045, 8]} />
          <Mat color="#e0603f" />
        </mesh>
        {mrtPoints.map((p, i) => (
          <group key={i} position={[p.x, 0, p.z]}>
            <mesh position={[0, LAND + 0.13, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.26, 6]} />
              <Mat color="#c9ced2" />
            </mesh>
            <mesh position={[0, LAND + 0.28, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 0.06, 16]} />
              <Mat color="white" />
            </mesh>
          </group>
        ))}
      </Feature>

      <Feature status={f('seaWall')} title="Sea wall" policy="seaWall">
        <mesh castShadow receiveShadow>
          <tubeGeometry args={[wallCurve, 64, 0.11, 6]} />
          <Mat color="#8d969c" />
        </mesh>
      </Feature>

      <Wetlands status={f('wetland')} />
      <FishingZone status={f('fishingQuota')} />
      <WindFarm status={f('offshoreWind')} spots={TURBINES} title="Offshore wind farm" policy="offshoreWind" />
      <WindFarm status={f('offshoreWind2')} spots={TURBINES_2} title="Offshore wind farm, phase 2" policy="offshoreWind2" partial={2} />
    </>
  );
}

// ── At sea ───────────────────────────────────────────────────

function Turbine({ x, y, spinning, phase }) {
  const rotor = useRef();
  useFrame((_, dt) => {
    if (spinning) rotor.current.rotation.z -= dt * 2.2;
  });
  return (
    <group position={[X(x), 0, Z(y)]}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.045, 1.5, 8]} />
        <Mat color="white" />
      </mesh>
      <mesh position={[0, 1.5, 0.02]} castShadow>
        <boxGeometry args={[0.08, 0.08, 0.16]} />
        <Mat color="#eef1f3" />
      </mesh>
      <group ref={rotor} position={[0, 1.5, 0.12]} rotation={[0, 0, phase]}>
        {/* Three blades, 120° apart, each sticking out from the middle */}
        {[0, 1, 2].map((b) => (
          <group key={b} rotation={[0, 0, (b * Math.PI * 2) / 3]}>
            <mesh position={[0, 0.28, 0]} castShadow>
              <boxGeometry args={[0.035, 0.55, 0.01]} />
              <Mat color="white" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function WindFarm({ status, spots, title, policy, partial = 3 }) {
  const shown = status === 'done' ? spots : spots.slice(0, partial);
  return (
    <Feature status={status} title={title} policy={policy}>
      {shown.map(([x, y], i) => (
        <Turbine key={x} x={x} y={y} spinning={status === 'done'} phase={i * 0.7} />
      ))}
    </Feature>
  );
}

function FishingZone({ status }) {
  const ring = useMemo(
    () => new THREE.EllipseCurve(X(695), Z(270), 58 / PX, 110 / PX).getPoints(64).map((p) => new THREE.Vector3(p.x, 0.03, p.y)),
    [],
  );
  const buoys = useRef([]);
  useFrame(({ clock }) => buoys.current.forEach((b, i) => b && (b.position.y = 0.06 + Math.sin(clock.elapsedTime * 2 + i) * 0.03)));
  return (
    <Feature status={status} title="Protected fishing zone (quotas)" policy="fishingQuota">
      <Line points={ring} color="white" lineWidth={1.5} dashed dashSize={0.2} gapSize={0.15} transparent opacity={0.7} />
      {[
        [695, 160],
        [752, 270],
        [695, 380],
        [638, 270],
      ].map(([x, y], i) => (
        <mesh key={i} ref={(m) => (buoys.current[i] = m)} position={[X(x), 0.06, Z(y)]} castShadow>
          <sphereGeometry args={[0.07, 12, 8]} />
          <Mat color="#f08a3c" />
        </mesh>
      ))}
    </Feature>
  );
}

function Flood({ show }) {
  return (
    <Grow show={show} position={[X(285), LAND + 0.015, Z(350)]}>
      <mesh rotation={[0, 0.6, 0]} scale={[1.1, 1, 0.55]}>
        <cylinderGeometry args={[1, 1, 0.02, 32]} />
        <meshStandardMaterial color="#3b98b5" transparent opacity={0.6} roughness={0.1} />
      </mesh>
    </Grow>
  );
}

function Clouds() {
  const group = useRef();
  useFrame((_, dt) => (group.current.rotation.y += dt * 0.02));
  return (
    <group ref={group}>
      {[
        [-6, 5.6, -4],
        [5.5, 6, 1],
        [1, 5.2, -7],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]} scale={0.75}>
          {[
            [0, 0, 0, 0.55],
            [0.5, 0.1, 0.1, 0.42],
            [-0.5, -0.05, 0, 0.4],
          ].map(([dx, dy, dz, r], j) => (
            <mesh key={j} position={[dx, dy, dz]}>
              <icosahedronGeometry args={[r, 1]} />
              <meshStandardMaterial color="white" emissive="#ffffff" emissiveIntensity={0.45} flatShading transparent opacity={0.92} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// ── Sky, smog and light ──────────────────────────────────────

/** The sky and fog turn brown and close in as the air gets worse. */
function Atmosphere({ stats }) {
  const { scene } = useThree();
  const air = useEased(stats.airQuality);
  const smogCloud = useRef();
  const sun = useRef();
  useMemo(() => {
    scene.background = new THREE.Color();
    scene.fog = new THREE.Fog('#ffffff', 10, 60);
  }, [scene]);
  useFrame(() => {
    const smog = clamp01((100 - air.current) / 100);
    const sky = mixColor('#bfe6ee', '#a99c84', smog * 1.1);
    scene.background.copy(sky);
    scene.fog.color.copy(sky);
    scene.fog.near = 14 - smog * 8;
    scene.fog.far = 60 - smog * 36;
    smogCloud.current.children.forEach((blob) => (blob.material.opacity = smog * 0.3));
    sun.current.intensity = 2.2 - smog * 0.9;
  });
  return (
    <>
      <hemisphereLight args={['#ffffff', '#3a6b5a', 0.9]} />
      <directionalLight
        ref={sun}
        position={[7, 12, 6]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      {/* Brown smog sitting over the city: a few overlapping, see-through blobs */}
      <group ref={smogCloud}>
        {[
          [X(320), 1.9, Z(300), 1.6],
          [X(370), 2.1, Z(270), 1.3],
          [X(280), 1.7, Z(330), 1.2],
          [X(400), 1.8, Z(320), 1.1],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} scale={[r, r * 0.45, r]}>
            <sphereGeometry args={[1, 20, 12]} />
            <meshStandardMaterial color="#7d7464" transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function Ocean() {
  const deselect = useDeselect();
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow onClick={deselect}>
      <circleGeometry args={[40, 64]} />
      <meshStandardMaterial color="#1f7a8f" roughness={0.35} metalness={0.1} />
    </mesh>
  );
}

// ── The selected thing: a marker above it, and the camera glides over ──

/** A small yellow arrow bobbing above whatever was clicked. */
function SelectionMarker({ point }) {
  const marker = useRef();
  useFrame(({ clock }, dt) => {
    marker.current.position.y = point.y + 0.9 + Math.sin(clock.elapsedTime * 3) * 0.08;
    marker.current.rotation.y += dt * 2;
  });
  return (
    <group ref={marker} position={[point.x, point.y + 0.9, point.z]}>
      <mesh rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.13, 0.28, 4]} />
        <meshStandardMaterial color="#f4b740" emissive="#f4b740" emissiveIntensity={0.5} flatShading />
      </mesh>
    </group>
  );
}

/**
 * Moves the camera's center of attention to the clicked point (and back to the middle when
 * nothing is selected). The camera moves along with it, so the viewing angle stays the same.
 * It also zooms in a little if you were far away.
 */
function CameraRig({ focus }) {
  const controls = useThree((s) => s.controls);
  const camera = useThree((s) => s.camera);
  const goal = useMemo(() => new THREE.Vector3(), []);
  const zoomTo = useRef(null);
  useEffect(() => {
    zoomTo.current = focus ? 9.5 : null;
  }, [focus]);

  useFrame((_, dt) => {
    if (!controls) return;
    if (focus) goal.set(focus.x, Math.min(focus.y, 1), focus.z);
    else goal.set(0, 0, 0);
    const k = Math.min(1, dt * 3);
    const step = goal.clone().sub(controls.target).multiplyScalar(k);
    controls.target.add(step);
    camera.position.add(step);
    if (zoomTo.current) {
      const offset = camera.position.clone().sub(controls.target);
      const distance = offset.length();
      if (distance > zoomTo.current + 0.05) camera.position.copy(controls.target).add(offset.setLength(distance + (zoomTo.current - distance) * k));
      else zoomTo.current = null;
    }
  });
  return null;
}

// ── The whole scene ──────────────────────────────────────────

/**
 * stats, features: what to show (like IslandMap)
 * onHover:         called with { kind, id, title, building } or null when the mouse moves over something
 * onSelect:        called with (info, point) when something is clicked, or (null) to close
 * selected:        the clicked point (a 3D position) or null: shows the marker and moves the camera
 * autoRotate:      slowly turn the island
 */
export default function Island3D({
  stats = START_STATS,
  features = {},
  onHover = () => {},
  onSelect = () => {},
  selected = null,
  autoRotate = true,
}) {
  const flooding = stats.resilience < 25 && features.seaWall !== 'done';
  const interact = useMemo(() => ({ hover: onHover, select: onSelect }), [onHover, onSelect]);
  useEffect(() => () => (document.body.style.cursor = ''), []); // never leave a pointer cursor behind
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 8.5, 12.5], fov: 40 }}
      onPointerMissed={() => {
        onHover(null);
        onSelect(null);
      }}
    >
      <InteractContext.Provider value={interact}>
        <Atmosphere stats={stats} />
        <Ocean />
        <Island stats={stats} />
        <Mountains stats={stats} />
        <Water stats={stats} features={features} />
        <Forest stats={stats} features={features} />
        <City stats={stats} features={features} />
        <CoalPlant stats={stats} status={features.coalPhaseOut ?? 'none'} />
        <Projects features={features} />
        <Flood show={flooding} />
        <Clouds />
        {selected && <SelectionMarker point={selected} />}
      </InteractContext.Provider>
      <CameraRig focus={selected} />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        minDistance={7}
        maxDistance={24}
        maxPolarAngle={1.32} // can't go below the sea
        autoRotate={autoRotate}
        autoRotateSpeed={0.5}
      />
    </Canvas>
  );
}
