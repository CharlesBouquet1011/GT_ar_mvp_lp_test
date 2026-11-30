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
  isFound: boolean;
  debugHitboxes: boolean;
  hitbox: THREE.Box3 | undefined;
  onHit: (error: VRError) => void;
  onInspect: (error: VRError | null) => void;
}

interface SceneProps {
  onErrorFound: (error: VRError) => void;
  onFalseClick: (position: THREE.Vector3) => void;
  onInspect: (error: VRError | null) => void;
  foundIds: Set<string>;
  debugHitboxes: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Hitzone invisible pour chaque erreur (sphère ou boîte englobante)
// ─────────────────────────────────────────────────────────────────────────────
function HitZone({ error, isFound, debugHitboxes, hitbox, onHit, onInspect }: HitZoneProps) {
  const [flash, setFlash] = useState<'found' | null>(null);
  const { gl } = useThree();
  const isSphere = error.hitbox === 'sphere';
  const hitboxCenter = hitbox?.getCenter(new THREE.Vector3());
  const hitboxSize = hitbox?.getSize(new THREE.Vector3());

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

  if (!isSphere && (!hitboxCenter || !hitboxSize)) return null;

  return (
    <mesh
      position={isSphere ? error.position : hitboxCenter!.toArray()}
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
      {isSphere ? (
        <sphereGeometry args={[error.radius, 16, 16]} />
      ) : (
        <boxGeometry args={hitboxSize!.toArray()} />
      )}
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
          {isSphere ? (
            <sphereGeometry args={[error.radius + 0.015, 16, 16]} />
          ) : (
            <boxGeometry
              args={[
                hitboxSize!.x + 0.03,
                hitboxSize!.y + 0.03,
                hitboxSize!.z + 0.03,
              ]}
            />
          )}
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
// Modèle 3D .glb
// ─────────────────────────────────────────────────────────────────────────────
function TableModel({
  onHitboxesReady,
}: {
  onHitboxesReady: (hitboxes: Map<string, THREE.Box3>) => void;
}) {
  const { scene } = useGLTF('/models/table_setup.glb');

  useEffect(() => {
    scene.updateMatrixWorld(true);
    const meshes: THREE.Mesh[] = [];
    // Active les ombres sur tous les meshes
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        meshes.push(child as THREE.Mesh);
        const worldPosition = child.getWorldPosition(new THREE.Vector3());
        console.log('Mesh:', child.name, 'World position:', worldPosition);
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const hitboxes = new Map<string, THREE.Box3>();
    VR_ERRORS.forEach((error) => {
      if (error.hitbox === 'sphere') return;

      const meshName = error.meshName;
      const candidates = meshName
        ? meshes.filter(
            (mesh) => mesh.name === meshName || mesh.name.startsWith(meshName),
          )
        : meshes;
      const target = new THREE.Vector3(...error.position);
      let closestBox: THREE.Box3 | undefined;
      let closestDistance = Infinity;

      candidates.forEach((mesh) => {
        const bounds = new THREE.Box3().setFromObject(mesh);
        if (bounds.isEmpty()) return;

        const center = bounds.getCenter(new THREE.Vector3());
        const distance = center.distanceToSquared(target);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestBox = bounds;
        }
      });

      if (closestBox) {
        const paddedBox = closestBox.clone().expandByScalar(error.padding ?? 0.012);
        if (error.maxHitboxSize) {
          const center = paddedBox.getCenter(new THREE.Vector3());
          const size = paddedBox
            .getSize(new THREE.Vector3())
            .min(new THREE.Vector3(...error.maxHitboxSize));
          paddedBox.setFromCenterAndSize(center, size);
        }
        hitboxes.set(error.id, paddedBox);
      } else {
        console.warn(`No mesh found for VR error "${error.id}".`);
      }
    });

    onHitboxesReady(hitboxes);
  }, [scene, onHitboxesReady]);

  return <primitive object={scene} />;
}

// ─────────────────────────────────────────────────────────────────────────────
// Raycaster pour faux clics (clic dans le vide)
// ─────────────────────────────────────────────────────────────────────────────
function FalseClickDetector({
  foundIds,
  onFalseClick,
  debugHitboxes,
}: {
  foundIds: Set<string>;
  onFalseClick: (pos: THREE.Vector3) => void;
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

      if (intersects.length > 0) {
        if (debugHitboxes) {
          const { x, y, z } = intersects[0].point;
          console.log([x, y, z]);
        }
        const hitZoneHit = intersects.some(
          (intersection) => intersection.object.userData?.isHitZone,
        );
        if (!hitZoneHit) {
          onFalseClick(intersects[0].point);
        }
      }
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
  const [hitboxes, setHitboxes] = useState<Map<string, THREE.Box3>>();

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
        <TableModel onHitboxesReady={setHitboxes} />
      </Suspense>

      {/* Zones de collision pour chaque erreur */}
      {VR_ERRORS.map((err) => (
        <HitZone
          key={err.id}
          error={err}
          isFound={foundIds.has(err.id)}
          debugHitboxes={debugHitboxes}
          hitbox={hitboxes?.get(err.id)}
          onHit={onErrorFound}
          onInspect={onInspect}
        />
      ))}

      {/* Détecteur de faux clics */}
      <FalseClickDetector
        foundIds={foundIds}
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

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'h' && !event.repeat) {
        setDebugHitboxes((enabled) => !enabled);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Démarre la session au montage
  useEffect(() => {
    startedAtRef.current = Date.now();
    vrAnalytics.vrSessionStarted();
    return () => {
      // Fin de session au démontage
      const duration = (Date.now() - startedAtRef.current) / 1000;
      vrAnalytics.vrSessionEnded(duration);
    };
  }, []);

  const handleErrorFound = useCallback((error: VRError) => {
    setFoundIds((prev) => {
      if (prev.has(error.id)) return prev;
      const next = new Set(prev);
      next.add(error.id);

      // Tracking
      vrAnalytics.vrErrorFound(error.analyticsId, error.analyticsName, startedAtRef.current);

      // Toast
      setLastFound(error);
      setTimeout(() => setLastFound(null), 2000);

      // Complétion ?
      if (next.size === TOTAL_ERRORS) {
        setIsCompleted(true);
        vrAnalytics.vrDemoCompleted(TOTAL_ERRORS, falseClickCount, startedAtRef.current);
      }

      return next;
    });
  }, [falseClickCount]);

  const handleInspect = useCallback((error: VRError | null) => {
    setInspectedError(error);
  }, []);

  const handleFalseClick = useCallback((pos: THREE.Vector3) => {
    setFalseClickCount((c) => c + 1);
    vrAnalytics.vrFalseClick(pos.x, pos.y, pos.z);
    setLastFalseClick(true);
    setTimeout(() => setLastFalseClick(false), 1200);
  }, []);

  const handleRestart = () => {
    setFoundIds(new Set());
    setFalseClickCount(0);
    setIsCompleted(false);
    setLastFound(null);
    setInspectedError(null);
    startedAtRef.current = Date.now();
    vrAnalytics.vrSessionStarted();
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
