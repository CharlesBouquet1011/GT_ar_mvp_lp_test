import React, { useRef, useState, useCallback, useEffect, Suspense } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { useGLTF, OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { VR_ERRORS, TOTAL_ERRORS, type VRError } from '../../data/vrErrors';
import { useLanguage } from '../../contexts/LanguageContext';
import { vrAnalytics } from '../../utils/vrAnalytics';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
interface HitZoneProps {
  error: VRError;
  position: [number, number, number];
  isFound: boolean;
  debugHitboxes: boolean;
  onHit: (error: VRError) => void;
  onInspect: (error: VRError | null) => void;
}

interface SceneProps {
  onErrorFound: (error: VRError) => void;
  onFalseClick: (position: THREE.Vector3 | undefined) => void;
  onInspect: (error: VRError | null) => void;
  foundIds: Set<string>;
  debugHitboxes: boolean;
}

type HitboxPositions = Map<string, [number, number, number]>;

// ─────────────────────────────────────────────────────────────────────────────
// Hitbox indépendante définie par les coordonnées de configuration.
// ─────────────────────────────────────────────────────────────────────────────
function HitZone({ error, position, isFound, debugHitboxes, onHit, onInspect }: HitZoneProps) {
  const [flash, setFlash] = useState<'found' | null>(null);
  const { gl } = useThree();

  const handleClick = useCallback((event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    if (isFound) {
      onInspect(error);
      return;
    }
    onHit(error);
    setFlash('found');
    setTimeout(() => setFlash(null), 800);
  }, [error, isFound, onHit, onInspect]);

  const color = isFound ? '#22c55e' : 'transparent';
  const opacity = isFound ? 0.35 : 0;

  return (
    <mesh
      position={position}
      raycast={debugHitboxes ? () => {} : THREE.Mesh.prototype.raycast}
      userData={{ isHitZone: true }}
      onClick={handleClick}
      onPointerOver={(event) => {
        if (!isFound) return;
        if (event.nativeEvent.pointerType !== 'touch') {
          gl.domElement.style.cursor = 'pointer';
        }
        onInspect(error);
      }}
      onPointerOut={(event) => {
        if (isFound) {
          gl.domElement.style.cursor = '';
        }
        if (isFound && event.nativeEvent.pointerType !== 'touch') {
          onInspect(null);
        }
      }}
    >
      <boxGeometry args={error.size} />
      <meshStandardMaterial
        color={debugHitboxes ? '#ff0000' : flash === 'found' ? '#22c55e' : color}
        transparent
        opacity={debugHitboxes ? 0.45 : flash === 'found' ? 0.6 : opacity}
        depthWrite={false}
        wireframe={debugHitboxes}
      />
      {/* Halo de validation visible */}
      {isFound && !debugHitboxes && (
        <mesh>
          <boxGeometry
            args={[
              error.size[0] + 0.03,
              error.size[1] + 0.03,
              error.size[2] + 0.03,
            ]}
          />
          <meshStandardMaterial
            color="#22c55e"
            transparent
            opacity={0.15}
            wireframe
          />
        </mesh>
      )}
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Modèle 3D .glb : le raycasting n'est activé que pour calibrer en mode debug.
// ─────────────────────────────────────────────────────────────────────────────
function TableModel({
  debugHitboxes,
  onCalibrated,
}: {
  debugHitboxes: boolean;
  onCalibrated: (positions: HitboxPositions) => void;
}) {
  const { scene } = useGLTF('/models/table_setup.glb');

  useEffect(() => {
    scene.updateMatrixWorld(true);
    const candidates: Array<{
      center: THREE.Vector3;
      size: THREE.Vector3;
    }> = [];

    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const worldPosition = mesh.getWorldPosition(new THREE.Vector3());
        console.log('Mesh:', child.name, 'World position:', worldPosition);
        const bounds = new THREE.Box3().setFromObject(mesh);
        if (!bounds.isEmpty()) {
          const size = bounds.getSize(new THREE.Vector3());
          if (size.x < 0.5 && size.y < 0.5 && size.z < 0.5) {
            candidates.push({
              center: bounds.getCenter(new THREE.Vector3()),
              size,
            });
          }
        }
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });

    const offsets: THREE.Vector3[] = [];

    VR_ERRORS.forEach((error) => {
      if (!error.hasMesh) return;
      const target = new THREE.Vector3(
        error.position[0],
        error.position[1] + error.offsetY,
        error.position[2],
      );
      let closest: (typeof candidates)[number] | undefined;
      let closestDistance = 0.15;

      candidates.forEach((candidate) => {
        const distance = candidate.center.distanceTo(target);
        if (distance < closestDistance) {
          closest = candidate;
          closestDistance = distance;
        }
      });

      if (closest) {
        offsets.push(closest.center.clone().sub(target));
      }
    });

    const globalOffset = offsets.length
      ? offsets.reduce((sum, offset) => sum.add(offset), new THREE.Vector3())
          .multiplyScalar(1 / offsets.length)
      : new THREE.Vector3();
    const calibratedPositions: HitboxPositions = new Map();

    VR_ERRORS.forEach((error) => {
      const adjustedTarget = new THREE.Vector3(
        error.position[0],
        error.position[1] + error.offsetY,
        error.position[2],
      ).add(globalOffset);
      let individualMesh: (typeof candidates)[number] | undefined;
      let individualMeshDistance = 0.1;

      if (error.hasMesh) {
        candidates.forEach((candidate) => {
          if (Math.max(candidate.size.x, candidate.size.z) >= 0.4) return;
          const distance = candidate.center.distanceTo(adjustedTarget);
          if (distance < individualMeshDistance) {
            individualMesh = candidate;
            individualMeshDistance = distance;
          }
        });
      }

      const finalPosition: [number, number, number] = individualMesh
        ? [
            individualMesh.center.x,
            error.position[1] + globalOffset.y + error.offsetY,
            individualMesh.center.z,
          ]
        : [
            adjustedTarget.x,
            adjustedTarget.y,
            adjustedTarget.z,
          ];
      calibratedPositions.set(error.id, finalPosition);
      console.log(
        error.id,
        individualMesh ? 'snapped_to_mesh' : 'calculated_from_offset',
        finalPosition,
      );
    });

    onCalibrated(calibratedPositions);
  }, [scene, onCalibrated]);

  useEffect(() => {
    scene.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      mesh.raycast = debugHitboxes ? THREE.Mesh.prototype.raycast : () => null;
    });
  }, [scene, debugHitboxes]);

  return <primitive object={scene} />;
}

// ─────────────────────────────────────────────────────────────────────────────
// Raycaster pour faux clics (clic dans le vide)
// ─────────────────────────────────────────────────────────────────────────────
function FalseClickDetector({
  onFalseClick,
  debugHitboxes,
}: {
  onFalseClick: (pos: THREE.Vector3 | undefined) => void;
  debugHitboxes: boolean;
}) {
  const { gl, camera, scene } = useThree();
  const raycaster = useRef(new THREE.Raycaster());

  useEffect(() => {
    const activePointers = new Map<number, { x: number; y: number; dragged: boolean }>();
    let ignoreNextClick = false;

    const handlePointerDown = (event: PointerEvent) => {
      ignoreNextClick = false;
      activePointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
        dragged: activePointers.size > 0,
      });
      if (activePointers.size > 1) {
        activePointers.forEach((pointer) => {
          pointer.dragged = true;
        });
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      const pointer = activePointers.get(event.pointerId);
      if (!pointer) return;
      const distance = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y);
      if (distance > 5 || activePointers.size > 1) pointer.dragged = true;
    };

    const handlePointerUp = (event: PointerEvent) => {
      const pointer = activePointers.get(event.pointerId);
      if (pointer) {
        const distance = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y);
        if (pointer.dragged || distance > 5) ignoreNextClick = true;
      }
      activePointers.delete(event.pointerId);
    };

    const handlePointerCancel = (event: PointerEvent) => {
      const pointer = activePointers.get(event.pointerId);
      if (pointer?.dragged || activePointers.size > 1) ignoreNextClick = true;
      activePointers.delete(event.pointerId);
    };

    const handleClickCapture = (event: MouseEvent) => {
      if (!ignoreNextClick) return;
      ignoreNextClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    };

    const handleClick = (e: MouseEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.current.setFromCamera(new THREE.Vector2(x, y), camera);
      const intersects = raycaster.current.intersectObjects(scene.children, true);

      if (debugHitboxes) {
        const target = intersects.find(
          (intersection) => !intersection.object.userData?.isHitZone,
        );
        if (target) {
          const point = target.point;
          console.log('Target coords:', [
            point.x.toFixed(4),
            point.y.toFixed(4),
            point.z.toFixed(4),
          ]);
        }
        return;
      }

      const hitZoneHit = intersects.some(
        (intersection) => intersection.object.userData?.isHitZone,
      );
      if (hitZoneHit) return;

      onFalseClick(intersects[0]?.point);
    };

    gl.domElement.addEventListener('pointerdown', handlePointerDown, true);
    gl.domElement.addEventListener('pointermove', handlePointerMove, true);
    gl.domElement.addEventListener('pointerup', handlePointerUp, true);
    gl.domElement.addEventListener('pointercancel', handlePointerCancel, true);
    gl.domElement.addEventListener('click', handleClickCapture, true);
    gl.domElement.addEventListener('click', handleClick);
    return () => {
      gl.domElement.removeEventListener('pointerdown', handlePointerDown, true);
      gl.domElement.removeEventListener('pointermove', handlePointerMove, true);
      gl.domElement.removeEventListener('pointerup', handlePointerUp, true);
      gl.domElement.removeEventListener('pointercancel', handlePointerCancel, true);
      gl.domElement.removeEventListener('click', handleClickCapture, true);
      gl.domElement.removeEventListener('click', handleClick);
    };
  }, [gl, camera, scene, onFalseClick, debugHitboxes]);

  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Scène principale
// ─────────────────────────────────────────────────────────────────────────────
function Scene({ onErrorFound, onFalseClick, onInspect, foundIds, debugHitboxes }: SceneProps) {
  const [hitboxPositions, setHitboxPositions] = useState<HitboxPositions>(
    () => new Map(
      VR_ERRORS.map((error) => [
        error.id,
        [
          error.position[0],
          error.position[1] + error.offsetY,
          error.position[2],
        ],
      ]),
    ),
  );

  useEffect(() => {
    console.log('Total hitboxes:', VR_ERRORS.length);
  }, []);

  return (
    <>
      {/* Éclairage */}
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[3, 5, 3]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-3, 3, -2]} intensity={0.4} color="#fde68a" />

      {/* Modèle de table */}
      <Suspense fallback={null}>
        <TableModel
          debugHitboxes={debugHitboxes}
          onCalibrated={setHitboxPositions}
        />
      </Suspense>

      {/* Zones de collision pour chaque erreur */}
      {VR_ERRORS.map((err) => (
        <HitZone
          key={err.id}
          error={err}
          position={hitboxPositions.get(err.id) ?? [
            err.position[0],
            err.position[1] + err.offsetY,
            err.position[2],
          ]}
          isFound={foundIds.has(err.id)}
          debugHitboxes={debugHitboxes}
          onHit={onErrorFound}
          onInspect={onInspect}
        />
      ))}

      {/* Détecteur de faux clics */}
      <FalseClickDetector
        onFalseClick={onFalseClick}
        debugHitboxes={debugHitboxes}
      />

      {/* Contrôles orbitaux pour le debug desktop */}
      <OrbitControls
        enablePan
        enableZoom
        minDistance={0.5}
        maxDistance={4}
        target={[0, 0.4, 0]}
      />
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HUD en overlay HTML
// ─────────────────────────────────────────────────────────────────────────────
interface HUDProps {
  found: number;
  total: number;
  falseClicks: number;
  notification: VRError | null;
  lastFalseClick: boolean;
  isCompleted: boolean;
  onRestart: () => void;
  onExit: () => void;
}

function VRHud({
  found,
  total,
  falseClicks,
  notification,
  lastFalseClick,
  isCompleted,
  onRestart,
  onExit,
}: HUDProps) {
  const { language, t } = useLanguage();

  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      {/* Compteur haut-gauche */}
      <div
        className="absolute top-2 left-2 sm:top-4 sm:left-4 pointer-events-none"
        style={{ top: 'max(0.5rem, env(safe-area-inset-top))', left: 'max(0.5rem, env(safe-area-inset-left))' }}
      >
        <div className="bg-black/70 backdrop-blur border border-white/10 rounded-xl sm:rounded-2xl px-3 py-2 sm:px-5 sm:py-3 text-white shadow-xl">
          <p className="text-[9px] sm:text-xs text-slate-400 font-mono uppercase tracking-wider sm:tracking-widest mb-1">
            {t('Erreurs trouvées')}
          </p>
          <p className="text-2xl sm:text-3xl font-bold font-mono">
            <span className="text-emerald-400">{found}</span>
            <span className="text-slate-500 text-base sm:text-xl"> / {total}</span>
          </p>
        </div>
      </div>

      {/* Faux clics haut-droit */}
      <div
        className="absolute top-2 right-2 sm:top-4 sm:right-4 pointer-events-none"
        style={{ top: 'max(0.5rem, env(safe-area-inset-top))', right: 'max(0.5rem, env(safe-area-inset-right))' }}
      >
        <div className="bg-black/70 backdrop-blur border border-white/10 rounded-xl sm:rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 text-white shadow-xl">
          <p className="text-[9px] sm:text-xs text-slate-400 font-mono uppercase tracking-wider sm:tracking-widest mb-0.5">
            {t('Faux clics')}
          </p>
          <p className="text-lg sm:text-xl font-bold font-mono text-red-400">{falseClicks}</p>
        </div>
      </div>

      {/* Toast feedback : erreur trouvée */}
      {notification && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 pointer-events-none animate-bounce-once w-[calc(100%-1rem)] sm:w-auto sm:max-w-lg">
          <div className="bg-emerald-500/90 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-2xl text-xs sm:text-sm shadow-lg flex items-start gap-2">
            <span className="font-semibold">✓</span>
            <div className="min-w-0">
              <p className="font-semibold">{notification.name[language]}</p>
              <p className="mt-1 whitespace-normal">{notification.description[language]}</p>
            </div>
          </div>
        </div>
      )}

      {/* Toast feedback : faux clic */}
      {lastFalseClick && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 pointer-events-none">
          <div className="bg-red-500/80 text-white px-4 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium shadow-lg animate-pulse whitespace-nowrap">
            {t("Pas d'erreur ici…")}
          </div>
        </div>
      )}

      {/* Bouton quitter */}
      <div
        className="absolute bottom-2 left-2 sm:bottom-4 sm:left-4 pointer-events-none"
        style={{ bottom: 'max(0.5rem, env(safe-area-inset-bottom))', left: 'max(0.5rem, env(safe-area-inset-left))' }}
      >
        <button
          onClick={onExit}
          className="pointer-events-auto bg-black/70 hover:bg-black/90 text-white border border-white/20 rounded-full px-4 py-2 text-sm font-medium transition-colors"
        >
          {t('← Quitter')}
        </button>
      </div>

      {/* Overlay de complétion */}
      {isCompleted && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center pointer-events-none p-4">
          <div className="bg-midnight-900 border border-gold-500/40 rounded-3xl p-5 sm:p-10 w-full max-w-md max-h-full overflow-y-auto text-center shadow-2xl pointer-events-none">
            <div className="text-5xl mb-4">🏆</div>
            <h2 className="text-2xl font-serif font-bold text-white mb-2">
              {t('Bravo, toutes les erreurs trouvées !')}
            </h2>
            <p className="text-slate-300 text-sm mb-6">
              {falseClicks > 0
                ? t(falseClicks === 1
                    ? 'Vous avez réalisé {count} faux clic.'
                    : 'Vous avez réalisé {count} faux clics.'
                  ).replace('{count}', String(falseClicks))
                : t('Zéro faux clic — performance parfaite !')}
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <button
                onClick={onRestart}
                className="pointer-events-auto bg-gold-500 hover:bg-gold-400 text-midnight-950 font-semibold rounded-full px-6 py-2.5 transition-colors"
              >
                {t('Rejouer')}
              </button>
              <button
                onClick={onExit}
                className="pointer-events-auto bg-white/10 hover:bg-white/20 text-white rounded-full px-6 py-2.5 transition-colors"
              >
                {t('Quitter')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Composant principal exporté
// ─────────────────────────────────────────────────────────────────────────────
interface VRSceneProps {
  onExit: () => void;
}

export function VRScene({ onExit }: VRSceneProps) {
  const [debugHitboxes, setDebugHitboxes] = useState(false);
  const [foundIds, setFoundIds] = useState<Set<string>>(new Set());
  const [falseClickCount, setFalseClickCount] = useState(0);
  const [lastFound, setLastFound] = useState<VRError | null>(null);
  const [inspectedError, setInspectedError] = useState<VRError | null>(null);
  const [lastFalseClick, setLastFalseClick] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const startedAtRef = useRef<number>(Date.now());
  const foundIdsRef = useRef(foundIds);
  const positiveClicksRef = useRef(0);
  const negativeClicksRef = useRef(0);
  const completedRef = useRef(false);
  const summarySentRef = useRef(false);
  const debugHitboxesRef = useRef(debugHitboxes);
  const lifecycleRef = useRef(0);
  const sessionInitializedRef = useRef(false);
  debugHitboxesRef.current = debugHitboxes;

  const sendSessionSummary = useCallback((completed: boolean) => {
    if (summarySentRef.current || debugHitboxesRef.current) return;
    summarySentRef.current = true;
    const durationSec = Math.max(0, (Date.now() - startedAtRef.current) / 1000);
    vrAnalytics.vrSessionSummary(
      Math.min(positiveClicksRef.current, TOTAL_ERRORS),
      negativeClicksRef.current,
      completed,
      durationSec,
    );
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'h' && !event.repeat) {
        setDebugHitboxes((enabled) => !enabled);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Démarre la session au montage et envoie un résumé unique à sa fin.
  useEffect(() => {
    lifecycleRef.current += 1;
    if (!sessionInitializedRef.current) {
      sessionInitializedRef.current = true;
      startedAtRef.current = Date.now();
      if (!debugHitboxesRef.current) {
        vrAnalytics.vrSessionStarted();
      }
    }

    return () => {
      const cleanupLifecycle = lifecycleRef.current;
      void Promise.resolve().then(() => {
        if (lifecycleRef.current !== cleanupLifecycle) return;
        sendSessionSummary(completedRef.current);
        const duration = (Date.now() - startedAtRef.current) / 1000;
        if (!debugHitboxesRef.current) {
          vrAnalytics.vrSessionEnded(duration);
        }
      });
    };
  }, [sendSessionSummary]);

  const handleErrorFound = useCallback((error: VRError) => {
    if (debugHitboxesRef.current || foundIdsRef.current.has(error.id)) return;
    const next = new Set(foundIdsRef.current);
    next.add(error.id);
    foundIdsRef.current = next;
    setFoundIds(next);

    positiveClicksRef.current = Math.min(positiveClicksRef.current + 1, TOTAL_ERRORS);
    const timeSinceStartSec = Math.max(0, (Date.now() - startedAtRef.current) / 1000);
    vrAnalytics.vrPositiveClick(
      error.analyticsId,
      next.size,
      negativeClicksRef.current,
      timeSinceStartSec,
    );
    vrAnalytics.vrErrorFound(error.analyticsId, error.analyticsName, startedAtRef.current);

    setLastFound(error);
    setTimeout(() => setLastFound(null), 2000);

    if (next.size === TOTAL_ERRORS) {
      completedRef.current = true;
      setIsCompleted(true);
      vrAnalytics.vrDemoCompleted(TOTAL_ERRORS, negativeClicksRef.current, startedAtRef.current);
      sendSessionSummary(true);
    }
  }, [sendSessionSummary]);

  const handleInspect = useCallback((error: VRError | null) => {
    setInspectedError(error);
  }, []);

  const handleFalseClick = useCallback((pos: THREE.Vector3 | undefined) => {
    if (debugHitboxesRef.current) return;
    negativeClicksRef.current += 1;
    setFalseClickCount(negativeClicksRef.current);
    const timeSinceStartSec = Math.max(0, (Date.now() - startedAtRef.current) / 1000);
    const clickCoords: [number, number, number] | undefined = pos
      ? [pos.x, pos.y, pos.z]
      : undefined;
    vrAnalytics.vrNegativeClick(
      negativeClicksRef.current,
      foundIdsRef.current.size,
      clickCoords,
      timeSinceStartSec,
    );
    if (pos) {
      vrAnalytics.vrFalseClick(pos.x, pos.y, pos.z);
    }
    setLastFalseClick(true);
    setTimeout(() => setLastFalseClick(false), 1200);
  }, []);

  const handleRestart = () => {
    const emptyFoundIds = new Set<string>();
    foundIdsRef.current = emptyFoundIds;
    setFoundIds(emptyFoundIds);
    setFalseClickCount(0);
    positiveClicksRef.current = 0;
    negativeClicksRef.current = 0;
    summarySentRef.current = false;
    completedRef.current = false;
    setIsCompleted(false);
    setLastFound(null);
    setInspectedError(null);
    setLastFalseClick(false);
    startedAtRef.current = Date.now();
    if (!debugHitboxesRef.current) {
      vrAnalytics.vrSessionStarted();
    }
  };

  return (
    <div className="relative w-full h-full bg-midnight-950">
      <Canvas
        shadows
        camera={{ position: [0, 1.2, 1.8], fov: 60, near: 0.01, far: 50 }}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.domElement.style.touchAction = 'none';
        }}
        style={{ width: '100%', height: '100%', touchAction: 'none' }}
      >
        {/* Environment HDRI pour l'éclairage ambiant */}
        <Environment preset="apartment" />

        <Scene
          onErrorFound={handleErrorFound}
          onFalseClick={handleFalseClick}
          onInspect={handleInspect}
          foundIds={foundIds}
          debugHitboxes={debugHitboxes}
        />
      </Canvas>

      <VRHud
        found={foundIds.size}
        total={TOTAL_ERRORS}
        falseClicks={falseClickCount}
        notification={inspectedError ?? lastFound}
        lastFalseClick={lastFalseClick}
        isCompleted={isCompleted}
        onRestart={handleRestart}
        onExit={onExit}
      />
    </div>
  );
}

// Préchargement du modèle
useGLTF.preload('/models/table_setup.glb');
