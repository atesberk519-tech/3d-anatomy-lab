import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { checkWebGLSupport } from '../utils/webglCheck';
import { useViewerStore } from '../store/useViewerStore';
import { CameraRig } from './CameraRig';
import { SkeletonModel } from './SkeletonModel';
import { MusclesModel } from './MusclesModel';
import { InsertionsModel } from './InsertionsModel';
import { JointsModel } from './JointsModel';
import { NervesModel } from './NervesModel';
import { VascularModel } from './VascularModel';
import { ClippingManager } from './ClippingManager';
import { BellExamPin } from './BellExamPin';
import { AnatomicalPlanes } from './AnatomicalPlanes';
import { SceneInteraction } from './SceneInteraction';

/**
 * Harici HDRI indirmeden Three.js `RoomEnvironment` + `PMREMGenerator` ile
 * yumuşak tıbbi stüdyo ortam yansıması (IBL) üretir ve unmount'ta temizler.
 */
function StudioEnvironment() {
  const { gl, scene, invalidate } = useThree();

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);

    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.52;
    invalidate();

    return () => {
      if (scene.environment === envTarget.texture) {
        scene.environment = null;
      }
      roomEnv.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
    };
  }, [gl, scene, invalidate]);

  return null;
}

/**
 * WebGL bağlam kaybı / kurtarma olaylarını React StrictMode güvenli biçimde dinler.
 */
function WebGLContextMonitor() {
  const { gl, invalidate } = useThree();
  const setWebglContextLost = useViewerStore((s) => s.setWebglContextLost);

  useEffect(() => {
    const canvas = gl.domElement;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglContextLost(true);
    };

    const handleContextRestored = () => {
      setWebglContextLost(false);
      invalidate();
    };

    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

    return () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
    };
  }, [gl, invalidate, setWebglContextLost]);

  return null;
}

export function AnatomyCanvas() {
  const webglSupport = useMemo(() => checkWebGLSupport(), []);

  if (!webglSupport.supported) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-950 p-6">
        <div className="max-w-md rounded-xl border border-rose-500/30 bg-slate-900/95 p-6 text-center shadow-xl">
          <h2 className="text-base font-semibold text-slate-100">
            WebGL Desteği Bulunamadı
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {webglSupport.reason ??
              '3D görüntüleyiciyi çalıştırmak için tarayıcınızda WebGL etkin olmalıdır.'}
          </p>
          <p className="mt-3 text-xs text-slate-400">
            Tarayıcı ayarlarından donanım hızlandırmayı etkinleştirip sayfayı yenileyin.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="anatomy-canvas-host relative h-full w-full touch-none overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#142033_0%,#0a111f_58%,#050912_100%)]">
      <Canvas
        dpr={[1, 1.5]}
        shadows={false}
        frameloop="demand"
        camera={{ position: [0, 0, 3.45], fov: 42, near: 0.04, far: 100 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: true,
          preserveDrawingBuffer: false,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.localClippingEnabled = true;
        }}
      >
        {/* Stüdyo ortam yansıması (IBL) ile dengelenmiş 3 noktalı tıbbi ışık */}
        <StudioEnvironment />
        <ambientLight intensity={0.14} color="#dbeafe" />
        <hemisphereLight args={['#e6f0ff', '#0f172a', 0.36]} />
        {/* Ana yönlü ışık (ön-sağ-üst sıcak nötr — kemik çıkıntı gölgelendirmesi) */}
        <directionalLight position={[3.6, 5.2, 4.4]} intensity={1.38} color="#fff7ea" />
        {/* Yan dolgu ışığı (sol-ön soğuk nötr — kas lif derinliği) */}
        <directionalLight position={[-4.4, 2.2, 2.6]} intensity={0.56} color="#bae6fd" />
        {/* Arka kenar / rim ışığı (silüet ayrımı) */}
        <directionalLight position={[0.4, 3.2, -5.2]} intensity={0.92} color="#93c5fd" />

        <WebGLContextMonitor />
        <CameraRig />
        <SkeletonModel />
        <MusclesModel />
        <InsertionsModel />
        <JointsModel />
        <NervesModel />
        <VascularModel />
        <ClippingManager />
        <BellExamPin />
        <AnatomicalPlanes />
        <SceneInteraction />
      </Canvas>
    </div>
  );
}
