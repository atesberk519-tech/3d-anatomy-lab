import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { checkWebGLSupport } from '../utils/webglCheck';
import { useViewerStore } from '../store/useViewerStore';
import { CameraRig } from './CameraRig';
import { SkeletonModel } from './SkeletonModel';
import { MusclesModel } from './MusclesModel';
import { SceneInteraction } from './SceneInteraction';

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
    <div className="anatomy-canvas-host relative h-full w-full overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#16243a_0%,#0b1322_56%,#050912_100%)]">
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
          gl.toneMappingExposure = 1.08;
        }}
      >
        {/* 3 noktalı tıbbi stüdyo aydınlatması (kemik çıkıntı ve derinlik kontrastı için) */}
        <ambientLight intensity={0.22} color="#dbeafe" />
        <hemisphereLight args={['#e2eeff', '#0f172a', 0.52]} />
        {/* Ana yönlü ışık (ön-sağ-üst sıcak nötr) */}
        <directionalLight position={[3.6, 5.2, 4.4]} intensity={1.75} color="#fff9ee" />
        {/* Yan dolgu ışığı (sol-ön soğuk nötr — yüzey kıvrımlarını belirginleştirir) */}
        <directionalLight position={[-4.4, 2.2, 2.6]} intensity={0.72} color="#bae6fd" />
        {/* Arka kenar / rim ışığı (silüeti koyu laboratuvar arka planından ayırır) */}
        <directionalLight position={[0.4, 3.2, -5.2]} intensity={1.15} color="#93c5fd" />

        <WebGLContextMonitor />
        <CameraRig />
        <SkeletonModel />
        <MusclesModel />
        <SceneInteraction />
      </Canvas>
    </div>
  );
}
