import { Sky } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Enemy {
  id: number;
  pos: THREE.Vector3;
  health: number;
  alive: boolean;
  state: "idle" | "chase" | "shoot";
  shootTimer: number;
  wanderTimer: number;
  wanderDir: THREE.Vector3;
  mesh: React.RefObject<THREE.Group | null>;
}

interface Bullet {
  id: number;
  pos: THREE.Vector3;
  dir: THREE.Vector3;
  isPlayer: boolean;
  life: number;
  mesh: React.RefObject<THREE.Mesh | null>;
}

interface Crate {
  id: number;
  pos: THREE.Vector3;
  type: "rifle_ammo" | "medkit" | "armor_pack";
  picked: boolean;
  mesh: React.RefObject<THREE.Mesh | null>;
}

interface HudData {
  health: number;
  armor: number;
  kills: number;
  alive: number;
  ammo: number;
  maxAmmo: number;
  zoneTimer: number;
  zoneShrinking: boolean;
  zonePhase: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const ZONE_RADII = [200, 100, 50, 20];
const ZONE_DURATIONS = [90, 90, 90, 9999];
const ENEMY_COUNT = 20;
const CRATE_COUNT = 15;
const BULLET_SPEED = 40;
const BULLET_RANGE = 80;
const PLAYER_SPEED = 8;
const TERRAIN_SIZE = 500;

function randomPos(range = 180): THREE.Vector3 {
  return new THREE.Vector3(
    (Math.random() - 0.5) * range,
    0,
    (Math.random() - 0.5) * range,
  );
}

function initEnemies(): Enemy[] {
  return Array.from({ length: ENEMY_COUNT }, (_, i) => ({
    id: i,
    pos: randomPos(180),
    health: 80,
    alive: true,
    state: "idle",
    shootTimer: 0,
    wanderTimer: Math.random() * 3,
    wanderDir: new THREE.Vector3(
      Math.random() - 0.5,
      0,
      Math.random() - 0.5,
    ).normalize(),
    mesh: { current: null } as React.RefObject<THREE.Group | null>,
  }));
}

function initCrates(): Crate[] {
  const types: Crate["type"][] = ["rifle_ammo", "medkit", "armor_pack"];
  return Array.from({ length: CRATE_COUNT }, (_, i) => ({
    id: i,
    pos: randomPos(200),
    type: types[i % 3],
    picked: false,
    mesh: { current: null } as React.RefObject<THREE.Mesh | null>,
  }));
}

// ─── Scene Components ─────────────────────────────────────────────────────────
function Terrain() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[TERRAIN_SIZE, TERRAIN_SIZE, 1, 1]} />
      <meshLambertMaterial color="#3d5a1e" />
    </mesh>
  );
}

function Buildings() {
  const buildings = useRef(
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 300,
      z: (Math.random() - 0.5) * 300,
      w: 4 + Math.random() * 8,
      h: 3 + Math.random() * 6,
      d: 4 + Math.random() * 8,
    })),
  );
  return (
    <>
      {buildings.current.map((b) => (
        <mesh
          key={b.id}
          position={[b.x, b.h / 2, b.z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshLambertMaterial color="#5a5a5a" />
        </mesh>
      ))}
    </>
  );
}

function Trees() {
  const trees = useRef(
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 350,
      z: (Math.random() - 0.5) * 350,
    })),
  );
  return (
    <>
      {trees.current.map((t) => (
        <group key={t.id} position={[t.x, 0, t.z]}>
          <mesh position={[0, 1, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.3, 2, 6]} />
            <meshLambertMaterial color="#5c3d1e" />
          </mesh>
          <mesh position={[0, 3, 0]} castShadow>
            <sphereGeometry args={[1.3, 7, 7]} />
            <meshLambertMaterial color="#1a4a1a" />
          </mesh>
        </group>
      ))}
    </>
  );
}

// ─── Main Game Scene ──────────────────────────────────────────────────────────
interface GameSceneProps {
  onHudUpdate: (data: HudData) => void;
  onGameOver: (won: boolean, kills: number, time: number) => void;
  active: boolean;
}

function GameScene({ onHudUpdate, onGameOver, active }: GameSceneProps) {
  const { camera } = useThree();

  // Player
  const playerPosRef = useRef(new THREE.Vector3(0, 0, 0));
  const playerHealthRef = useRef(100);
  const playerArmorRef = useRef(50);
  const playerRef = useRef<THREE.Group>(null);

  // Camera
  const cameraYaw = useRef(0);
  const cameraPitch = useRef(0.3);
  const isPointerLocked = useRef(false);

  // Weapons
  const ammoRef = useRef(30);
  const maxAmmoRef = useRef(30);
  const shootCooldownRef = useRef(0);
  const isReloading = useRef(false);

  // Game entities
  const enemiesRef = useRef<Enemy[]>(initEnemies());
  const bulletsRef = useRef<Bullet[]>([]);
  const cratesRef = useRef<Crate[]>(initCrates());
  const bulletIdRef = useRef(0);

  // Zone
  const zonePhaseRef = useRef(0);
  const zoneTimerRef = useRef(ZONE_DURATIONS[0]);
  const zoneRadiusRef = useRef(ZONE_RADII[0]);
  const zoneMeshRef = useRef<THREE.Mesh>(null);

  // HUD timer
  const hudTimerRef = useRef(0);

  // Game stats
  const killsRef = useRef(0);
  const gameTimeRef = useRef(0);
  const gameOverFiredRef = useRef(false);

  // Keys
  const keys = useRef<Record<string, boolean>>({});

  // Input setup
  useEffect(() => {
    if (!active) return;
    const canvas = document.querySelector("canvas");

    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
      if (
        e.code === "KeyR" &&
        !isReloading.current &&
        ammoRef.current < maxAmmoRef.current
      ) {
        isReloading.current = true;
        setTimeout(() => {
          ammoRef.current = maxAmmoRef.current;
          isReloading.current = false;
        }, 2000);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isPointerLocked.current) {
        cameraYaw.current += e.movementX * 0.002;
        cameraPitch.current = Math.max(
          -0.4,
          Math.min(0.7, cameraPitch.current + e.movementY * 0.002),
        );
      }
    };

    const onPointerLockChange = () => {
      isPointerLocked.current = document.pointerLockElement === canvas;
    };

    const onClick = () => {
      if (!canvas) return;
      if (!isPointerLocked.current) {
        canvas.requestPointerLock();
        return;
      }
      // Shoot
      if (
        ammoRef.current <= 0 ||
        isReloading.current ||
        shootCooldownRef.current > 0
      )
        return;
      ammoRef.current -= 1;
      shootCooldownRef.current = 0.15;
      const dir = new THREE.Vector3(
        -Math.sin(cameraYaw.current),
        Math.sin(-cameraPitch.current * 0.5),
        -Math.cos(cameraYaw.current),
      ).normalize();
      bulletsRef.current.push({
        id: bulletIdRef.current++,
        pos: playerPosRef.current.clone().add(new THREE.Vector3(0, 1.2, 0)),
        dir,
        isPlayer: true,
        life: BULLET_RANGE / BULLET_SPEED,
        mesh: { current: null } as React.RefObject<THREE.Mesh | null>,
      });
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("pointerlockchange", onPointerLockChange);
    canvas?.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      canvas?.removeEventListener("click", onClick);
      if (document.pointerLockElement) document.exitPointerLock();
    };
  }, [active]);

  useFrame((_, delta) => {
    if (!active) return;

    const dt = Math.min(delta, 0.05);
    gameTimeRef.current += dt;

    const player = playerPosRef.current;

    // ── Player movement ──
    const moveDir = new THREE.Vector3();
    if (keys.current.KeyW) moveDir.z -= 1;
    if (keys.current.KeyS) moveDir.z += 1;
    if (keys.current.KeyA) moveDir.x -= 1;
    if (keys.current.KeyD) moveDir.x += 1;

    if (moveDir.lengthSq() > 0) {
      moveDir.normalize();
      const angle = cameraYaw.current;
      const rotated = new THREE.Vector3(
        moveDir.x * Math.cos(angle) - moveDir.z * Math.sin(angle),
        0,
        moveDir.x * Math.sin(angle) + moveDir.z * Math.cos(angle),
      );
      player.x += rotated.x * PLAYER_SPEED * dt;
      player.z += rotated.z * PLAYER_SPEED * dt;
      player.x = Math.max(-240, Math.min(240, player.x));
      player.z = Math.max(-240, Math.min(240, player.z));
    }

    if (playerRef.current) {
      playerRef.current.position.copy(player);
      playerRef.current.rotation.y = cameraYaw.current;
    }

    // ── Camera ──
    const camDist = 6;
    const camHeight = 3;
    const camX = player.x - Math.sin(cameraYaw.current) * camDist;
    const camZ = player.z - Math.cos(cameraYaw.current) * camDist;
    const camY = player.y + camHeight + Math.sin(cameraPitch.current) * camDist;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(player.x, player.y + 1, player.z);

    if (shootCooldownRef.current > 0) shootCooldownRef.current -= dt;

    // ── Loot pickup (E) ──
    if (keys.current.KeyE) {
      for (const crate of cratesRef.current) {
        if (crate.picked) continue;
        if (crate.pos.distanceTo(player) < 3) {
          crate.picked = true;
          if (crate.mesh.current) crate.mesh.current.visible = false;
          if (crate.type === "rifle_ammo") ammoRef.current = maxAmmoRef.current;
          else if (crate.type === "medkit")
            playerHealthRef.current = Math.min(
              100,
              playerHealthRef.current + 50,
            );
          else if (crate.type === "armor_pack")
            playerArmorRef.current = Math.min(100, playerArmorRef.current + 50);
        }
      }
    }

    // ── Zone ──
    zoneTimerRef.current -= dt;
    const phase = zonePhaseRef.current;
    if (zoneTimerRef.current <= 0 && phase < ZONE_RADII.length - 1) {
      zonePhaseRef.current += 1;
      zoneTimerRef.current = ZONE_DURATIONS[zonePhaseRef.current];
    }
    const targetRadius = ZONE_RADII[zonePhaseRef.current];
    zoneRadiusRef.current += (targetRadius - zoneRadiusRef.current) * dt * 0.3;
    if (zoneMeshRef.current) {
      const r = zoneRadiusRef.current;
      zoneMeshRef.current.scale.set(r, 1, r);
    }

    const distFromCenter = Math.sqrt(player.x * player.x + player.z * player.z);
    if (distFromCenter > zoneRadiusRef.current) {
      playerHealthRef.current -= 2 * dt;
    }

    // ── Bullets ──
    for (const bullet of bulletsRef.current) {
      if (bullet.life <= 0) continue;
      bullet.life -= dt;
      bullet.pos.addScaledVector(bullet.dir, BULLET_SPEED * dt);
      if (bullet.mesh.current) {
        bullet.mesh.current.position.copy(bullet.pos);
        bullet.mesh.current.visible = bullet.life > 0;
      }
      if (bullet.isPlayer) {
        for (const e of enemiesRef.current) {
          if (!e.alive) continue;
          if (bullet.pos.distanceTo(e.pos) < 0.8) {
            e.health -= 25;
            bullet.life = 0;
            if (e.health <= 0) {
              e.alive = false;
              killsRef.current += 1;
              if (e.mesh.current) e.mesh.current.visible = false;
            }
          }
        }
      } else {
        if (bullet.pos.distanceTo(player) < 0.5) {
          bullet.life = 0;
          const dmg = 25;
          if (playerArmorRef.current > 0) {
            const armorAbsorb = Math.min(playerArmorRef.current, dmg * 0.6);
            playerArmorRef.current -= armorAbsorb;
            playerHealthRef.current -= dmg - armorAbsorb;
          } else {
            playerHealthRef.current -= dmg;
          }
        }
      }
    }
    if (bulletsRef.current.length > 200) {
      bulletsRef.current = bulletsRef.current.filter((b) => b.life > 0);
    }

    // ── Enemy AI ──
    for (const e of enemiesRef.current) {
      if (!e.alive) continue;
      const distToPlayer = e.pos.distanceTo(player);
      if (distToPlayer < 30) e.state = "shoot";
      else if (distToPlayer < 60) e.state = "chase";
      else e.state = "idle";

      if (e.state === "idle") {
        e.wanderTimer -= dt;
        if (e.wanderTimer <= 0) {
          e.wanderDir = new THREE.Vector3(
            Math.random() - 0.5,
            0,
            Math.random() - 0.5,
          ).normalize();
          e.wanderTimer = 2 + Math.random() * 3;
        }
        e.pos.addScaledVector(e.wanderDir, 2 * dt);
        e.pos.x = Math.max(-240, Math.min(240, e.pos.x));
        e.pos.z = Math.max(-240, Math.min(240, e.pos.z));
      } else if (e.state === "chase") {
        const dir = player.clone().sub(e.pos).normalize();
        e.pos.addScaledVector(dir, 4 * dt);
      } else if (e.state === "shoot") {
        e.shootTimer -= dt;
        if (e.shootTimer <= 0) {
          e.shootTimer = 2;
          const dir = player.clone().sub(e.pos).normalize();
          dir.x += (Math.random() - 0.5) * 0.15;
          dir.z += (Math.random() - 0.5) * 0.15;
          dir.normalize();
          bulletsRef.current.push({
            id: bulletIdRef.current++,
            pos: e.pos.clone().add(new THREE.Vector3(0, 1.2, 0)),
            dir,
            isPlayer: false,
            life: BULLET_RANGE / BULLET_SPEED,
            mesh: { current: null } as React.RefObject<THREE.Mesh | null>,
          });
        }
      }
      if (e.mesh.current) {
        e.mesh.current.position.copy(e.pos);
        const lookDir = player.clone().sub(e.pos);
        if (lookDir.lengthSq() > 0.01) {
          e.mesh.current.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        }
      }
    }

    // Zone damage to enemies
    for (const e of enemiesRef.current) {
      if (!e.alive) continue;
      const de = Math.sqrt(e.pos.x * e.pos.x + e.pos.z * e.pos.z);
      if (de > zoneRadiusRef.current) {
        e.health -= 1 * dt;
        if (e.health <= 0) {
          e.alive = false;
          if (e.mesh.current) e.mesh.current.visible = false;
        }
      }
    }

    // ── Game over checks ──
    if (!gameOverFiredRef.current) {
      const aliveEnemies = enemiesRef.current.filter((e) => e.alive).length;
      if (playerHealthRef.current <= 0) {
        gameOverFiredRef.current = true;
        onGameOver(false, killsRef.current, Math.floor(gameTimeRef.current));
      } else if (aliveEnemies === 0) {
        gameOverFiredRef.current = true;
        onGameOver(true, killsRef.current, Math.floor(gameTimeRef.current));
      }
    }

    // ── HUD update ──
    hudTimerRef.current += dt;
    if (hudTimerRef.current >= 0.1) {
      hudTimerRef.current = 0;
      const aliveEnemies = enemiesRef.current.filter((e) => e.alive).length;
      onHudUpdate({
        health: Math.max(0, Math.round(playerHealthRef.current)),
        armor: Math.max(0, Math.round(playerArmorRef.current)),
        kills: killsRef.current,
        alive: aliveEnemies,
        ammo: ammoRef.current,
        maxAmmo: maxAmmoRef.current,
        zoneTimer: Math.max(0, Math.round(zoneTimerRef.current)),
        zoneShrinking:
          zoneRadiusRef.current - ZONE_RADII[zonePhaseRef.current] > 2,
        zonePhase: zonePhaseRef.current,
      });
    }
  });

  const enemies = enemiesRef.current;
  const crates = cratesRef.current;
  const bullets = bulletsRef.current;

  return (
    <>
      <Sky sunPosition={[100, 20, 100]} />
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[50, 50, 50]}
        intensity={1}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <fog attach="fog" args={["#1a2a1a", 50, 300]} />

      <Terrain />
      <Buildings />
      <Trees />

      {/* Player */}
      <group ref={playerRef}>
        <mesh position={[0, 1, 0]} castShadow>
          <capsuleGeometry args={[0.3, 0.8, 4, 8]} />
          <meshLambertMaterial color="#4a5c2a" />
        </mesh>
        <mesh position={[0, 1.9, 0]} castShadow>
          <sphereGeometry args={[0.25, 8, 8]} />
          <meshLambertMaterial color="#d4a574" />
        </mesh>
        <mesh position={[0, 2.05, 0]} castShadow>
          <sphereGeometry args={[0.27, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshLambertMaterial color="#2c3820" />
        </mesh>
        <mesh position={[0.35, 1.1, -0.4]} rotation={[0.3, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 0.08, 0.7]} />
          <meshLambertMaterial color="#1a1a1a" />
        </mesh>
      </group>

      {/* Enemies */}
      {enemies.map((e) => (
        <group
          key={e.id}
          ref={e.mesh as React.RefObject<THREE.Group>}
          position={[e.pos.x, 0, e.pos.z]}
        >
          <mesh position={[0, 1, 0]} castShadow>
            <capsuleGeometry args={[0.3, 0.8, 4, 8]} />
            <meshLambertMaterial color="#8B0000" />
          </mesh>
          <mesh position={[0, 1.9, 0]} castShadow>
            <sphereGeometry args={[0.25, 8, 8]} />
            <meshLambertMaterial color="#d4a574" />
          </mesh>
          <mesh position={[0, 2.0, 0]} castShadow>
            <sphereGeometry
              args={[0.27, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]}
            />
            <meshLambertMaterial color="#4a0000" />
          </mesh>
          <mesh position={[0.35, 1.1, -0.4]} rotation={[0.3, 0, 0]} castShadow>
            <boxGeometry args={[0.08, 0.08, 0.7]} />
            <meshLambertMaterial color="#222" />
          </mesh>
        </group>
      ))}

      {/* Loot Crates */}
      {crates.map((c) => (
        <mesh
          key={c.id}
          ref={c.mesh as React.RefObject<THREE.Mesh>}
          position={[c.pos.x, 0.4, c.pos.z]}
          castShadow
        >
          <boxGeometry args={[0.8, 0.8, 0.8]} />
          <meshLambertMaterial
            color={
              c.type === "medkit"
                ? "#ff4466"
                : c.type === "armor_pack"
                  ? "#4488ff"
                  : "#ffcc00"
            }
          />
        </mesh>
      ))}

      {/* Bullets */}
      {bullets.map((b) => (
        <mesh
          key={b.id}
          ref={b.mesh as React.RefObject<THREE.Mesh>}
          position={[b.pos.x, b.pos.y, b.pos.z]}
        >
          <sphereGeometry args={[0.1, 4, 4]} />
          <meshBasicMaterial color={b.isPlayer ? "#00ffff" : "#ff4400"} />
        </mesh>
      ))}

      {/* Storm Zone ring */}
      <mesh
        ref={zoneMeshRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.1, 0]}
      >
        <ringGeometry args={[0.97, 1, 64]} />
        <meshBasicMaterial
          color="#ff00ff"
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[0.8, 0.97, 64]} />
        <meshBasicMaterial
          color="#ff00ff"
          transparent
          opacity={0.08}
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  );
}

// ─── HUD Component ────────────────────────────────────────────────────────────
function HUD({ data }: { data: HudData }) {
  return (
    <div className="absolute inset-0 pointer-events-none select-none">
      {/* Top-left */}
      <div className="absolute top-4 left-4 bg-black/70 border border-cyan-500/40 rounded px-3 py-2 text-cyan-400 font-mono text-sm">
        <span className="text-yellow-400 font-bold">KILLS: {data.kills}</span>
        <span className="mx-3 text-gray-500">|</span>
        <span>ALIVE: {data.alive + 1}</span>
      </div>

      {/* Top-center */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center">
        {data.zoneShrinking && (
          <div className="text-fuchsia-400 font-bold text-sm animate-pulse bg-black/70 border border-fuchsia-500/50 rounded px-3 py-1 mb-1">
            ⚠ ZONE CLOSING
          </div>
        )}
        <div className="bg-black/70 border border-white/20 rounded px-3 py-1 text-white/70 font-mono text-xs">
          ZONE {data.zonePhase + 1} — {data.zoneTimer}s
        </div>
      </div>

      {/* Bottom-left: health + armor */}
      <div className="absolute bottom-6 left-4 flex flex-col gap-2 min-w-[180px]">
        <div>
          <div className="flex justify-between text-xs font-mono mb-1">
            <span className="text-green-400">HEALTH</span>
            <span className="text-white">{data.health}%</span>
          </div>
          <div className="h-3 bg-black/60 border border-green-500/40 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 transition-all"
              style={{ width: `${Math.max(0, data.health)}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs font-mono mb-1">
            <span className="text-blue-400">ARMOR</span>
            <span className="text-white">{data.armor}%</span>
          </div>
          <div className="h-3 bg-black/60 border border-blue-500/40 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all"
              style={{ width: `${Math.max(0, data.armor)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom-center: weapon + ammo */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/70 border border-white/20 rounded px-4 py-2 text-center">
        <div className="text-yellow-400 font-bold font-mono text-sm">M4A1</div>
        <div className="text-white font-mono text-lg">
          {data.ammo}{" "}
          <span className="text-white/40 text-sm">/ {data.maxAmmo}</span>
        </div>
      </div>

      {/* Bottom-right: controls */}
      <div className="absolute bottom-6 right-4 text-right text-white/40 font-mono text-xs space-y-0.5">
        <div>WASD — Move</div>
        <div>Mouse — Look</div>
        <div>Click — Shoot</div>
        <div>E — Loot</div>
        <div>R — Reload</div>
      </div>

      {/* Click hint */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/20 text-sm pointer-events-none">
        Click to capture mouse
      </div>
    </div>
  );
}

// ─── Minimap Overlay ──────────────────────────────────────────────────────────
function MinimapOverlay({ hudData }: { hudData: HudData }) {
  return (
    <div
      className="border border-cyan-500/40 rounded bg-black/70"
      style={{
        width: 150,
        height: 150,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          borderRadius: "50%",
          border: "2px solid rgba(255,0,255,0.6)",
          width: `${(ZONE_RADII[hudData.zonePhase] / 200) * 140}px`,
          height: `${(ZONE_RADII[hudData.zonePhase] / 200) * 140}px`,
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-50%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: "#00ffff",
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-50%)",
          boxShadow: "0 0 6px #00ffff",
        }}
      />
      <div
        className="absolute bottom-1 right-1 text-white/30 font-mono"
        style={{ fontSize: 8 }}
      >
        ALIVE: {hudData.alive}
      </div>
    </div>
  );
}

// ─── Root Game Component ──────────────────────────────────────────────────────
export default function Game() {
  const [gameScreen, setGameScreen] = useState<"menu" | "playing" | "gameover">(
    "menu",
  );
  const [gameKey, setGameKey] = useState(0);
  const [hudData, setHudData] = useState<HudData>({
    health: 100,
    armor: 50,
    kills: 0,
    alive: ENEMY_COUNT,
    ammo: 30,
    maxAmmo: 30,
    zoneTimer: 90,
    zoneShrinking: false,
    zonePhase: 0,
  });
  const [gameResult, setGameResult] = useState<{
    won: boolean;
    kills: number;
    time: number;
  } | null>(null);

  const handleHudUpdate = useCallback((data: HudData) => {
    setHudData(data);
  }, []);

  const handleGameOver = useCallback(
    (won: boolean, kills: number, time: number) => {
      setGameResult({ won, kills, time });
      setGameScreen("gameover");
      if (document.pointerLockElement) document.exitPointerLock();
    },
    [],
  );

  const startGame = () => {
    setGameKey((k) => k + 1);
    setGameScreen("playing");
    setGameResult(null);
    setHudData({
      health: 100,
      armor: 50,
      kills: 0,
      alive: ENEMY_COUNT,
      ammo: 30,
      maxAmmo: 30,
      zoneTimer: 90,
      zoneShrinking: false,
      zonePhase: 0,
    });
  };

  return (
    <div className="w-screen h-screen bg-black overflow-hidden relative">
      <Canvas
        shadows
        camera={{ fov: 75, near: 0.1, far: 1000, position: [0, 5, 10] }}
        className="absolute inset-0"
        style={{ background: "#1a2a1a" }}
      >
        {gameScreen === "playing" && (
          <GameScene
            key={gameKey}
            onHudUpdate={handleHudUpdate}
            onGameOver={handleGameOver}
            active={gameScreen === "playing"}
          />
        )}
      </Canvas>

      {/* Menu */}
      {gameScreen === "menu" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90">
          <div className="text-center">
            <h1
              className="text-7xl font-black tracking-widest mb-2"
              style={{
                fontFamily: "'Orbitron', 'Courier New', monospace",
                color: "#00ffff",
                textShadow: "0 0 30px #00ffff, 0 0 60px #00ffff88",
              }}
            >
              BATTLE
            </h1>
            <p
              className="text-2xl tracking-[0.4em] mb-12 font-bold"
              style={{
                fontFamily: "'Orbitron', 'Courier New', monospace",
                color: "#ff00ff",
                textShadow: "0 0 20px #ff00ff",
              }}
            >
              ROYALE
            </p>
            <div className="space-y-3 text-white/50 text-sm mb-10 font-mono">
              <p>20 enemies · One survivor · Last standing wins</p>
              <p>
                🟡 Yellow = Ammo &nbsp; 🔴 Red = Medkit &nbsp; 🔵 Blue = Armor
              </p>
            </div>
            <button
              type="button"
              data-ocid="menu.primary_button"
              onClick={startGame}
              className="px-12 py-4 text-xl font-black tracking-widest border-2 border-cyan-400 text-cyan-400 rounded-none hover:bg-cyan-400 hover:text-black transition-all duration-200"
              style={{
                fontFamily: "'Orbitron', 'Courier New', monospace",
                boxShadow: "0 0 20px #00ffff66",
              }}
            >
              DEPLOY
            </button>
            <p className="mt-6 text-gray-400 text-sm tracking-widest uppercase">
              Made by- Kunal Motwani
            </p>
          </div>
          <div className="absolute bottom-4 text-white/20 text-xs">
            © {new Date().getFullYear()} Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              className="underline"
              target="_blank"
              rel="noreferrer"
            >
              caffeine.ai
            </a>
          </div>
        </div>
      )}

      {/* Playing HUD */}
      {gameScreen === "playing" && (
        <>
          <HUD data={hudData} />
          <div className="absolute top-4 right-4 pointer-events-none">
            <div className="text-xs text-cyan-400/60 mb-1 text-right font-mono">
              MINIMAP
            </div>
            <MinimapOverlay hudData={hudData} />
          </div>
        </>
      )}

      {/* Game Over */}
      {gameScreen === "gameover" && gameResult && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/85">
          <div className="text-center">
            <h2
              className="text-6xl font-black mb-4 tracking-widest"
              style={{
                fontFamily: "'Orbitron', 'Courier New', monospace",
                color: gameResult.won ? "#00ffff" : "#ff4444",
                textShadow: gameResult.won
                  ? "0 0 30px #00ffff, 0 0 60px #00ffff66"
                  : "0 0 30px #ff4444, 0 0 60px #ff444466",
              }}
            >
              {gameResult.won ? "VICTORY ROYALE!" : "YOU DIED"}
            </h2>
            <div className="space-y-2 text-white/70 font-mono text-lg mb-8">
              <p>
                Kills:{" "}
                <span className="text-yellow-400 font-bold">
                  {gameResult.kills}
                </span>
              </p>
              <p>
                Time Survived:{" "}
                <span className="text-cyan-400 font-bold">
                  {Math.floor(gameResult.time / 60)}m {gameResult.time % 60}s
                </span>
              </p>
            </div>
            <button
              type="button"
              data-ocid="gameover.primary_button"
              onClick={startGame}
              className="px-10 py-3 text-lg font-black tracking-widest border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black transition-all duration-200"
              style={{
                fontFamily: "'Orbitron', 'Courier New', monospace",
                boxShadow: "0 0 20px #00ffff44",
              }}
            >
              PLAY AGAIN
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
