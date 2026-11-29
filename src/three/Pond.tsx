// Đầm sen 3D: ếch FrogVu, Cá Sấu Thị Trường, lá sen, xu vàng, mưa/chớp khi ra tin.
// Dựng toàn bộ bằng hình khối three.js (không cần file mô hình), chạy trên iOS/Android (expo-gl) và web.
import { Component, ReactNode, Suspense, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type PondEvent = { type: 'idle' | 'trade' | 'win' | 'lose' | 'news' | 'celebrate' | 'tap'; id: number };

const C = {
  body: '#1E8F5F',
  bodyDark: '#157A55',
  belly: '#DDF1E6',
  gold: '#E3A82B',
  white: '#FFFFFF',
  pupil: '#12201A',
  croc: '#3B5B2E',
  crocBelly: '#9DB36B',
  pad: '#2FA36B',
  padDark: '#1F7A4E',
  water: '#2C8C83',
  coin: '#F0BC4A',
};

/** Số giả ngẫu nhiên cố định theo chỉ số (thuần, không đổi giữa các lần render). */
const hash = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

// ---- Ếch -------------------------------------------------------------------

function Frog({ event, position = [0, 0, 0] as [number, number, number], scale = 1 }: { event: PondEvent; position?: [number, number, number]; scale?: number }) {
  const root = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const lids = useRef<THREE.Mesh[]>([]);
  const start = useRef({ id: -1, t: 0 });

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (start.current.id !== event.id) start.current = { id: event.id, t };
    const dt = t - start.current.t;
    const g = root.current!;
    const b = bodyRef.current!;
    // Thở nhẹ khi đứng yên
    let y = 0;
    let rotY = Math.sin(t * 0.6) * 0.25;
    let rotZ = 0;
    let squash = 1 + Math.sin(t * 2.2) * 0.025;
    const type = event.type;
    if ((type === 'win' || type === 'celebrate' || type === 'tap') && dt < 1.2) {
      // Nhảy + xoay 1 vòng khi thắng
      const p = dt / (type === 'tap' ? 0.7 : 1.2);
      y = Math.sin(Math.min(1, p) * Math.PI) * (type === 'tap' ? 0.6 : 1.3);
      if (type !== 'tap') rotY += ease(p) * Math.PI * 2;
      squash = p < 0.12 ? 1 - p * 2 : 1 + Math.sin(p * Math.PI) * 0.12;
    } else if (type === 'lose' && dt < 1.4) {
      // Bị cắn: rung + bẹp
      rotZ = Math.sin(dt * 40) * 0.25 * (1 - dt / 1.4);
      squash = 0.75 + (dt / 1.4) * 0.25;
      y = -0.15 * (1 - dt / 1.4);
    } else if (type === 'trade' && dt < 0.6) {
      squash = 0.85 + (dt / 0.6) * 0.15; // nhún lấy đà
    } else if (type === 'news' && dt < 2) {
      rotZ = Math.sin(dt * 18) * 0.06; // run run vì tin
    }
    g.position.set(position[0], position[1] + y, position[2]);
    g.rotation.set(0, rotY, rotZ);
    b.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    // Chớp mắt mỗi ~3.5 giây
    const blinking = t % 3.5 < 0.13 || (type === 'lose' && dt < 1.4);
    lids.current.forEach((l) => l && (l.visible = blinking));
  });

  const eye = (x: number, iris: string, k: number) => (
    <group position={[x, 0.78, 0.18]}>
      <mesh castShadow>
        <sphereGeometry args={[0.3, 24, 24]} />
        <meshStandardMaterial color={C.bodyDark} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.03, 0.17]}>
        <sphereGeometry args={[0.2, 24, 24]} />
        <meshStandardMaterial color={iris} roughness={0.25} />
      </mesh>
      <mesh position={[0.02, 0.03, 0.34]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial color={C.pupil} roughness={0.2} />
      </mesh>
      <mesh position={[0.06, 0.09, 0.4]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
      {/* Mí mắt (chớp) */}
      <mesh ref={(m) => { if (m) lids.current[k] = m; }} position={[0, 0.02, 0.06]} visible={false}>
        <sphereGeometry args={[0.31, 20, 20]} />
        <meshStandardMaterial color={C.bodyDark} roughness={0.5} />
      </mesh>
    </group>
  );

  return (
    <group ref={root} scale={scale}>
      {/* bóng mờ dưới chân */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.75, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.18} />
      </mesh>
      <group ref={bodyRef}>
        <mesh position={[0, 0.45, 0]} scale={[1.1, 0.78, 1]} castShadow>
          <sphereGeometry args={[0.62, 32, 32]} />
          <meshStandardMaterial color={C.body} roughness={0.35} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.36, 0.3]} scale={[0.85, 0.6, 0.55]}>
          <sphereGeometry args={[0.6, 32, 32]} />
          <meshStandardMaterial color={C.belly} roughness={0.6} />
        </mesh>
        {/* miệng cười */}
        <mesh position={[0, 0.52, 0.66]} rotation={[0.35, 0, Math.PI]}>
          <torusGeometry args={[0.17, 0.03, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#0E3B2D" />
        </mesh>
        {/* má hồng */}
        {[-0.38, 0.38].map((x) => (
          <mesh key={x} position={[x, 0.48, 0.56]} scale={[1, 0.6, 0.4]}>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshStandardMaterial color="#F28C8C" transparent opacity={0.7} />
          </mesh>
        ))}
        {eye(-0.3, C.white, 0)}
        {eye(0.3, C.gold, 1)}
        {/* chân sau */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0.55 * s, 0.15, -0.05]} rotation={[0, 0, s * 0.5]} scale={[1.3, 0.45, 0.9]}>
            <sphereGeometry args={[0.28, 20, 20]} />
            <meshStandardMaterial color={C.bodyDark} roughness={0.4} />
          </mesh>
        ))}
        {/* chân trước */}
        {[-1, 1].map((s) => (
          <mesh key={`f${s}`} position={[0.3 * s, 0.08, 0.42]} scale={[1, 0.4, 1.2]}>
            <sphereGeometry args={[0.13, 16, 16]} />
            <meshStandardMaterial color={C.bodyDark} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ---- Cá sấu Thị Trường (trùm) ---------------------------------------------

function Croc({ event }: { event: PondEvent }) {
  const g = useRef<THREE.Group>(null);
  const jaw = useRef<THREE.Group>(null);
  const start = useRef({ id: -1, t: 0 });
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (start.current.id !== event.id) start.current = { id: event.id, t };
    const dt = t - start.current.t;
    const biting = event.type === 'lose' && dt < 1.2;
    const scared = (event.type === 'win' || event.type === 'celebrate') && dt < 1.5;
    // Lượn lờ trong nước; khi bạn thua thì lao tới đớp, khi bạn thắng thì lặn xuống
    const lunge = biting ? Math.sin(Math.min(1, dt / 0.5) * Math.PI) * 1.2 : 0;
    const dive = scared ? Math.sin(Math.min(1, dt / 1.5) * Math.PI) * -0.5 : 0;
    g.current!.position.set(2.1 - lunge * 0.9, -0.02 + Math.sin(t * 1.3) * 0.05 + dive, -1.3 + lunge * 0.6 + Math.sin(t * 0.4) * 0.25);
    g.current!.rotation.y = -1.1 + Math.sin(t * 0.5) * 0.12;
    jaw.current!.rotation.x = biting ? Math.abs(Math.sin(dt * 12)) * 0.6 : 0.08 + Math.sin(t * 1.5) * 0.06;
  });
  const teeth = (z: number, y: number, flip: number) =>
    Array.from({ length: 5 }, (_, k) => (
      <mesh key={k} position={[-0.18 + k * 0.09, y, z]} rotation={[flip * Math.PI, 0, 0]}>
        <coneGeometry args={[0.03, 0.08, 6]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
    ));
  return (
    <group ref={g} scale={0.9}>
      <mesh scale={[0.55, 0.35, 1.4]} castShadow>
        <sphereGeometry args={[0.6, 24, 24]} />
        <meshStandardMaterial color={C.croc} roughness={0.7} />
      </mesh>
      {/* gai lưng */}
      {Array.from({ length: 6 }, (_, k) => (
        <mesh key={k} position={[0, 0.2, -0.6 + k * 0.22]}>
          <coneGeometry args={[0.06, 0.14, 4]} />
          <meshStandardMaterial color="#2C4522" />
        </mesh>
      ))}
      {/* hàm trên */}
      <mesh position={[0, 0.05, 0.95]} scale={[0.32, 0.12, 0.6]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={C.croc} roughness={0.7} />
      </mesh>
      {teeth(1.15, -0.02, 1)}
      {/* hàm dưới */}
      <group ref={jaw} position={[0, -0.04, 0.65]}>
        <mesh position={[0, -0.05, 0.3]} scale={[0.3, 0.08, 0.6]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={C.crocBelly} />
        </mesh>
        {teeth(0.5, 0.0, 0)}
      </group>
      {/* mắt vàng */}
      {[-0.13, 0.13].map((x) => (
        <group key={x} position={[x, 0.22, 0.55]}>
          <mesh>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshStandardMaterial color="#F2D14B" emissive="#7A5A00" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.06]} scale={[0.3, 1, 0.3]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#12201A" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ---- Đầm: nước, lá sen, hoa, xu ------------------------------------------

function Water({ stormy }: { stormy: boolean }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(30, 30, 48, 48), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as Float32Array), [geo]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const amp = stormy ? 0.18 : 0.06;
    for (let k = 0; k < pos.count; k++) {
      const x = base[k * 3];
      const y = base[k * 3 + 1];
      pos.setZ(k, Math.sin(x * 0.8 + t * 1.4) * amp + Math.cos(y * 0.9 + t * 1.1) * amp);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });
  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
      <meshStandardMaterial color={stormy ? '#1F5E5A' : C.water} roughness={0.15} metalness={0.3} transparent opacity={0.95} />
    </mesh>
  );
}

function LilyPad({ position, r = 1, flower = false }: { position: [number, number, number]; r?: number; flower?: boolean }) {
  const g = useRef<THREE.Group>(null);
  const phase = (position[0] * 3.1 + position[2] * 1.7) % 10;
  useFrame((s) => {
    const t = s.clock.elapsedTime + phase;
    g.current!.position.y = position[1] + Math.sin(t * 1.2) * 0.03;
    g.current!.rotation.y = Math.sin(t * 0.3) * 0.2;
  });
  return (
    <group ref={g} position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[r, 40, 0.3, Math.PI * 2 - 0.5]} />
        <meshStandardMaterial color={C.pad} roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[r * 1.02, 40, 0.3, Math.PI * 2 - 0.5]} />
        <meshStandardMaterial color={C.padDark} side={THREE.DoubleSide} />
      </mesh>
      {flower && (
        <group position={[r * 0.45, 0.05, -r * 0.3]}>
          {Array.from({ length: 8 }, (_, k) => (
            <mesh key={k} rotation={[0.9, (k / 8) * Math.PI * 2, 0]} position={[Math.cos((k / 8) * Math.PI * 2) * 0.08, 0.1, Math.sin((k / 8) * Math.PI * 2) * 0.08]}>
              <coneGeometry args={[0.07, 0.28, 6]} />
              <meshStandardMaterial color="#F7A8C4" roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 0.12, 0]}>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshStandardMaterial color="#F0BC4A" emissive="#F0BC4A" emissiveIntensity={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function FloatingCoins() {
  const g = useRef<THREE.Group>(null);
  const spots = useMemo(() => [[-2.4, 1.6, -2.5], [1.8, 2.1, -3], [-0.6, 2.6, -4], [2.8, 1.3, -1.2]] as [number, number, number][], []);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    g.current!.children.forEach((c, k) => {
      c.rotation.y = t * 2 + k;
      c.position.y = spots[k][1] + Math.sin(t * 1.5 + k) * 0.15;
    });
  });
  return (
    <group ref={g}>
      {spots.map((p, k) => (
        <mesh key={k} position={p} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.05, 28]} />
          <meshStandardMaterial color={C.coin} metalness={0.35} roughness={0.3} emissive="#C98F10" emissiveIntensity={0.45} />
        </mesh>
      ))}
    </group>
  );
}

/** Nổ xu vàng khi chốt lời / thắng trận. */
function CoinBurst({ event }: { event: PondEvent }) {
  const g = useRef<THREE.Group>(null);
  const N = 18;
  const vel = useMemo(() => Array.from({ length: N }, (_, k) => new THREE.Vector3((hash(k) - 0.5) * 3, 3 + hash(k + 50) * 2.5, (hash(k + 99) - 0.5) * 3)), []);
  const start = useRef({ id: -1, t: 0 });
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (start.current.id !== event.id) start.current = { id: event.id, t };
    const dt = t - start.current.t;
    const on = (event.type === 'win' || event.type === 'celebrate') && dt < 1.6;
    g.current!.visible = on;
    if (!on) return;
    g.current!.children.forEach((c, k) => {
      const v = vel[k];
      c.position.set(v.x * dt, 0.8 + v.y * dt - 4.9 * dt * dt, v.z * dt);
      c.rotation.set(t * 6 + k, t * 4, 0);
      c.scale.setScalar(Math.max(0.01, 1 - dt / 1.6));
    });
  });
  return (
    <group ref={g} visible={false}>
      {Array.from({ length: N }, (_, k) => (
        <mesh key={k}>
          <cylinderGeometry args={[0.1, 0.1, 0.03, 16]} />
          <meshStandardMaterial color={C.coin} metalness={0.35} roughness={0.25} emissive="#C98F10" emissiveIntensity={0.55} />
        </mesh>
      ))}
    </group>
  );
}

/** Tia nước khi bị cá sấu đớp. */
function Splash({ event }: { event: PondEvent }) {
  const g = useRef<THREE.Group>(null);
  const N = 14;
  const vel = useMemo(() => Array.from({ length: N }, (_, k) => new THREE.Vector3(Math.cos((k / N) * Math.PI * 2) * 1.6, 2.2 + hash(k + 7), Math.sin((k / N) * Math.PI * 2) * 1.6)), []);
  const start = useRef({ id: -1, t: 0 });
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (start.current.id !== event.id) start.current = { id: event.id, t };
    const dt = t - start.current.t;
    const on = event.type === 'lose' && dt < 1;
    g.current!.visible = on;
    if (!on) return;
    g.current!.children.forEach((c, k) => {
      const v = vel[k];
      c.position.set(v.x * dt, Math.max(-0.1, v.y * dt - 4.9 * dt * dt), v.z * dt);
      c.scale.setScalar(Math.max(0.01, 1 - dt));
    });
  });
  return (
    <group ref={g} visible={false}>
      {Array.from({ length: N }, (_, k) => (
        <mesh key={k}>
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshStandardMaterial color="#BFEFF0" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

/** Mưa + chớp khi ra tin đỏ. */
function Storm({ event, light }: { event: PondEvent; light: React.RefObject<THREE.AmbientLight | null> }) {
  const pts = useRef<THREE.Points>(null);
  const COUNT = 220;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const a = new Float32Array(COUNT * 3);
    for (let k = 0; k < COUNT; k++) {
      a[k * 3] = (hash(k) - 0.5) * 14;
      a[k * 3 + 1] = hash(k + 300) * 8;
      a[k * 3 + 2] = (hash(k + 600) - 0.5) * 10;
    }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    return g;
  }, []);
  const start = useRef({ id: -1, t: 0 });
  useFrame((s, delta) => {
    const t = s.clock.elapsedTime;
    if (start.current.id !== event.id) start.current = { id: event.id, t };
    const dt = t - start.current.t;
    const on = event.type === 'news' && dt < 3;
    pts.current!.visible = on;
    if (light.current) light.current.intensity = on && (dt % 0.9 < 0.08 || (dt > 0.2 && dt < 0.26)) ? 3 : 0.55;
    if (!on) return;
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < COUNT; k++) {
      let y = p.getY(k) - delta * 9;
      if (y < 0) y = 8;
      p.setY(k, y);
    }
    p.needsUpdate = true;
  });
  return (
    <points ref={pts} geometry={geo} visible={false}>
      <pointsMaterial color="#CFE8FF" size={0.06} transparent opacity={0.8} />
    </points>
  );
}

function CameraRig({ mode }: { mode: 'hub' | 'battle' }) {
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    const cam = s.camera;
    if (mode === 'hub') {
      // Màn dọc: lùi xa, nhìn thấp để ếch nằm giữa vùng trống giữa HUD và nút
      cam.position.set(Math.sin(t * 0.12) * 1.1, 3.4, 9.6);
      cam.lookAt(0.4, -0.2, 0);
    } else {
      // Khung ngang thấp trong màn trận
      cam.position.set(0.6 + Math.sin(t * 0.15) * 0.6, 1.9, 5.6);
      cam.lookAt(0.8, 0.5, -0.3);
    }
  });
  return null;
}

function Scene({ event, mode }: { event: PondEvent; mode: 'hub' | 'battle' }) {
  const amb = useRef<THREE.AmbientLight>(null);
  const stormy = event.type === 'news';
  return (
    <>
      <color attach="background" args={[stormy ? '#16302B' : '#BFE6D3']} />
      <fog attach="fog" args={[stormy ? '#16302B' : '#BFE6D3', 7, 18]} />
      <ambientLight ref={amb} intensity={0.55} />
      <hemisphereLight args={['#FFFFFF', '#2C8C83', 0.7]} />
      <directionalLight position={[3, 6, 4]} intensity={1.6} color="#FFF4D6" />
      <CameraRig mode={mode} />
      <Water stormy={stormy} />
      <LilyPad position={[0, 0, 0]} r={1.15} />
      <LilyPad position={[-2.6, -0.02, -1.6]} r={0.8} flower />
      <LilyPad position={[1.9, -0.02, 1.4]} r={0.6} />
      <LilyPad position={[-1.4, -0.02, 2]} r={0.5} flower />
      <Frog event={event} position={[0, 0.02, 0]} />
      <Croc event={event} />
      <FloatingCoins />
      <CoinBurst event={event} />
      <Splash event={event} />
      <Storm event={event} light={amb} />
    </>
  );
}

/** Nếu thiết bị không hỗ trợ WebGL thì hiện nội dung dự phòng thay vì văng app. */
class GLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function Pond({ event, mode = 'hub', height, fallback = null }: { event: PondEvent; mode?: 'hub' | 'battle'; height?: number; fallback?: ReactNode }) {
  return (
    <View style={height ? { height } : { flex: 1 }} pointerEvents="none">
      <GLBoundary fallback={fallback}>
        <Suspense fallback={fallback}>
          <Canvas camera={{ fov: 45, position: [0, 2.6, 6.2] }} dpr={[1, 2]} gl={{ antialias: true }}>
            <Scene event={event} mode={mode} />
          </Canvas>
        </Suspense>
      </GLBoundary>
    </View>
  );
}
