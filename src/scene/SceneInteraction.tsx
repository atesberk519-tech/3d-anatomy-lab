git add.import { useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useViewerStore } from '../store/useViewerStore';
import { useQuizStore } from '../store/useQuizStore';
import { useAITeacherStore } from '../store/useAITeacherStore';
import { handleOralExamSceneClick } from '../hooks/useOralExam';
import { resolveMeshToBone } from '../data/meshMap';
import { resolveMuscleMesh } from '../data/muscleMeshMap';
import { resolveInsertionMesh } from '../data/insertionMap';
import { resolveJointMesh } from '../data/jointMeshMap';
import { resolveNerveMesh } from '../data/nerveMeshMap';
import { resolveVesselMesh } from '../data/vessels';
import { MUSCLES_BY_ID } from '../data/muscles';
import { evaluateDissectionVisibility } from '../utils/dissectionVisibility';
import { getActiveClippingPlane } from './ClippingManager';
import { sceneRegistry } from './sceneRegistry';

const TAP_MOVEMENT_THRESHOLD_PX = 7;

/**
 * İskelet, Kas Sistemi ve 3D Palpasyon Pinleri için TEK birleşik raycaster ve
 * katman soyma (gizleme) yöneticisi.
 * - 7 px tap-vs-drag koruması (dokunmatik ve fare).
 * - En öndeki görünür, gizlenmemiş mesh'i (kas, tendon, fasya veya kemik) seçer.
 * - Gizli kemik/kas/fasyaları kesinlikle yok sayar; tıklama doğrudan alttaki yapıya geçer.
 */
export function SceneInteraction() {
  const { camera, gl, invalidate } = useThree();
  const hideSelectionSeq = useViewerStore((s) => s.hideSelectionSeq);
  const hideMeshBatch = useViewerStore((s) => s.hideMeshBatch);

  // 1) Seçili yapıyı (kemik VEYA kas/fasya/tendon) gizleme isteği
  useEffect(() => {
    if (hideSelectionSeq === 0) return;

    const state = useViewerStore.getState();
    const hiddenSet = new Set(state.hiddenMeshNames);
    const targets: string[] = [];

    if (state.selectedSystem === 'joint') {
      for (const item of sceneRegistry.jointMeshes) {
        if (hiddenSet.has(item.meshName)) continue;
        if (state.selectedMeshName) {
          if (item.meshName === state.selectedMeshName) targets.push(item.meshName);
        } else if (state.selectedJointId && item.jointId === state.selectedJointId) {
          targets.push(item.meshName);
        }
      }
    } else if (state.selectedSystem === 'nerve') {
      for (const item of sceneRegistry.nerveMeshes) {
        if (hiddenSet.has(item.meshName)) continue;
        if (state.selectedMeshName) {
          if (item.meshName === state.selectedMeshName) targets.push(item.meshName);
        } else if (state.selectedNerveId && item.nerveId === state.selectedNerveId) {
          targets.push(item.meshName);
        }
      }
    } else if (state.selectedSystem === 'muscle') {
      for (const item of sceneRegistry.muscleMeshes) {
        if (hiddenSet.has(item.meshName)) continue;
        if (item.category === 'fascia' && !state.showFascia) continue;
        if (state.selectedMeshName) {
          if (item.meshName === state.selectedMeshName) targets.push(item.meshName);
        } else if (state.selectedMuscleId && item.muscleId === state.selectedMuscleId) {
          targets.push(item.meshName);
        }
      }
    } else {
      for (const item of sceneRegistry.skeletonMeshes) {
        if (hiddenSet.has(item.meshName)) continue;
        if (state.selectedMeshName) {
          if (item.meshName === state.selectedMeshName) targets.push(item.meshName);
        } else if (state.selectedBoneId && item.boneId === state.selectedBoneId) {
          targets.push(item.meshName);
        } else if (
          state.selectedAuxiliaryId &&
          item.auxiliaryId === state.selectedAuxiliaryId
        ) {
          targets.push(item.meshName);
        }
      }
    }

    if (targets.length > 0) {
      hideMeshBatch(targets, true);
    }
  }, [hideSelectionSeq, hideMeshBatch]);

  // 2) Birleşik tap-vs-drag raycasting (pinler -> kaslar + kemikler mesafe sıralı)
  useEffect(() => {
    const domElement = gl.domElement;
    const raycaster = new THREE.Raycaster() as THREE.Raycaster & {
      firstHitOnly?: boolean;
    };
    raycaster.firstHitOnly = true;

    const pointerNdc = new THREE.Vector2();
    let downInfo: { x: number; y: number; pointerId: number } | null = null;

    const handlePointerDown = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      downInfo = {
        x: event.clientX,
        y: event.clientY,
        pointerId: event.pointerId,
      };
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!downInfo || event.pointerId !== downInfo.pointerId) return;

      const movedPx = Math.hypot(
        event.clientX - downInfo.x,
        event.clientY - downInfo.y,
      );
      downInfo = null;

      if (movedPx > TAP_MOVEMENT_THRESHOLD_PX) return;

      const rect = domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);

      const viewerState = useViewerStore.getState();
      const quizState = useQuizStore.getState();
      const hiddenSet = new Set(viewerState.hiddenMeshNames);

      // A) SINAV MODU — aktif sorunun sistemine ait görünür mesh'ler taranır
      if (quizState.stage === 'active') {
        const question = quizState.questions[quizState.currentIndex];
        if (!question) return;

        let targetMeshes: THREE.Mesh[] = [];
        if (question.system === 'bone') {
          targetMeshes = sceneRegistry.skeletonMeshes
            .filter((item) => item.mesh.visible && !hiddenSet.has(item.meshName))
            .map((item) => item.mesh);
        } else if (question.system === 'muscle') {
          targetMeshes = sceneRegistry.muscleMeshes
            .filter(
              (item) =>
                item.mesh.visible &&
                item.category !== 'fascia' &&
                !hiddenSet.has(item.meshName),
            )
            .map((item) => item.mesh);
        } else if (question.system === 'joint') {
          targetMeshes = sceneRegistry.jointMeshes
            .filter((item) => item.mesh.visible && !hiddenSet.has(item.meshName))
            .map((item) => item.mesh);
        } else {
          targetMeshes = sceneRegistry.nerveMeshes
            .filter((item) => item.mesh.visible && !hiddenSet.has(item.meshName))
            .map((item) => item.mesh);
        }

        if (targetMeshes.length === 0) return;
        const hits = raycaster.intersectObjects(targetMeshes, false);
        if (hits.length === 0) return;

        const hitMesh = hits[0].object;
        if (!(hitMesh instanceof THREE.Mesh)) return;

        const rawName =
          (typeof hitMesh.userData?.anatomyRawName === 'string' &&
            hitMesh.userData.anatomyRawName) ||
          hitMesh.name;
        const rawMatName =
          typeof hitMesh.userData?.anatomyRawMaterialName === 'string'
            ? hitMesh.userData.anatomyRawMaterialName
            : '';

        if (quizState.quizHideMode) {
          viewerState.hideMeshBatch([rawName], false);
          return;
        }

        if (
          quizState.config.mode === 'find_on_3d' &&
          quizState.currentAnswer === null
        ) {
          if (question.system === 'bone') {
            const match = resolveMeshToBone(rawName);
            quizState.submit3DAnswer(
              'bone',
              rawName,
              match.boneId,
              match.side,
              match.displayPartName,
            );
          } else if (question.system === 'muscle') {
            const match = resolveMuscleMesh(rawName);
            quizState.submit3DAnswer(
              'muscle',
              rawName,
              match.muscleId,
              match.side,
              match.displayPartName,
            );
          } else if (question.system === 'joint') {
            const match = resolveJointMesh(rawName, rawMatName);
            quizState.submit3DAnswer(
              'joint',
              rawName,
              match.jointId,
              match.side,
              match.displayPartName,
            );
          } else {
            const match = resolveNerveMesh(rawName, rawMatName);
            quizState.submit3DAnswer(
              'nerve',
              rawName,
              match.nerveId,
              match.side,
              match.displayPartName,
            );
          }
        }
        return;
      }

      // B) NORMAL LABORATUVAR MODU
      // 1) Önce görünür 3D palpasyon pinlerini kontrol et (iskelet görünürse)
      const pinsMesh = sceneRegistry.pinsInstancedMesh;
      if (
        viewerState.showSkeleton &&
        pinsMesh &&
        sceneRegistry.visibleLandmarks.length > 0
      ) {
        const pinHits = raycaster.intersectObject(pinsMesh, false);
        if (pinHits.length > 0 && typeof pinHits[0].instanceId === 'number') {
          const hitLandmark =
            sceneRegistry.visibleLandmarks[pinHits[0].instanceId];
          if (hitLandmark) {
            viewerState.selectLandmark(hitLandmark, {
              focus: false,
              from3D: true,
            });
            return;
          }
        }
      }

      const hasSel = Boolean(
        viewerState.selectedBoneId ||
        viewerState.selectedMuscleId ||
        viewerState.selectedJointId ||
        viewerState.selectedNerveId ||
        viewerState.selectedMeshName ||
        viewerState.selectedAuxiliaryId,
      );

      // 2) Tüm görünür, gizlenmemiş, soldurulmamış sinir + tutunma izi + eklem/bağ + kas + iskelet mesh'lerini tek dizide topla
      const candidateMeshes: THREE.Mesh[] = [];
      const dRules = {
        hiddenIds: viewerState.hiddenIds,
        fadedIds: viewerState.fadedIds,
        isolatedIds: viewerState.isolatedIds,
        keepSkeletonOnIsolate: viewerState.keepSkeletonOnIsolate,
        musclePeelLevel: viewerState.musclePeelLevel,
      };

      if (viewerState.showVascular) {
        for (const item of sceneRegistry.vesselMeshes) {
          if (!item.mesh.visible || hiddenSet.has(item.meshName)) continue;
          const dm = evaluateDissectionVisibility(item.vesselId, 'vessel', undefined, dRules);
          if (dm !== 'visible') continue;
          candidateMeshes.push(item.mesh);
        }
      }

      if (viewerState.showNerves) {
        for (const item of sceneRegistry.nerveMeshes) {
          if (!item.mesh.visible || hiddenSet.has(item.meshName)) continue;
          const dm = evaluateDissectionVisibility(item.nerveId, 'nerve', undefined, dRules);
          if (dm !== 'visible') continue;
          candidateMeshes.push(item.mesh);
        }
      }

      if (viewerState.showInsertions) {
        for (const item of sceneRegistry.insertionMeshes) {
          if (!item.mesh.visible || hiddenSet.has(item.meshName)) continue;
          const dm = evaluateDissectionVisibility(
            item.muscleId,
            'insertion',
            item.muscleId ? MUSCLES_BY_ID[item.muscleId]?.depthLayer : undefined,
            dRules,
          );
          if (dm !== 'visible') continue;
          candidateMeshes.push(item.mesh);
        }
      }

      if (viewerState.showJoints) {
        for (const item of sceneRegistry.jointMeshes) {
          if (!item.mesh.visible || hiddenSet.has(item.meshName)) continue;
          const dm = evaluateDissectionVisibility(item.jointId, 'joint', undefined, dRules);
          if (dm !== 'visible') continue;
          candidateMeshes.push(item.mesh);
        }
      }

      if (viewerState.showMuscles) {
        // Kaslar %25 veya altı hayalet saydamlıktayken kullanıcı alttaki kemik/tutunma izine tıklayabilsin
        const musclesInteractive = viewerState.musclesOpacity > 25;
        if (musclesInteractive) {
          for (const item of sceneRegistry.muscleMeshes) {
            if (!item.mesh.visible || hiddenSet.has(item.meshName)) continue;
            if (item.category === 'fascia' && !viewerState.showFascia) continue;
            const dm = evaluateDissectionVisibility(
              item.muscleId,
              'muscle',
              item.muscleId ? MUSCLES_BY_ID[item.muscleId]?.depthLayer : undefined,
              dRules,
            );
            // X-Ray soldurulmuş kaslar tıklamayı geçirir (altındaki derin kasa ilk tıkta ulaşılır)
            if (dm !== 'visible') continue;
            candidateMeshes.push(item.mesh);
          }
        }
      }

      if (viewerState.showSkeleton) {
        for (const item of sceneRegistry.skeletonMeshes) {
          if (!item.mesh.visible || hiddenSet.has(item.meshName)) continue;
          const dm = evaluateDissectionVisibility(item.boneId, 'bone', undefined, dRules);
          // İzole referans iskeleti veya X-Ray soldurulmuş kemik tıklama geçirgendir
          if (dm !== 'visible') continue;
          // İzolasyon açıkken hayalet kemikler tıklamayı yakalamasın
          if (viewerState.isIsolated && hasSel) {
            if (viewerState.selectedSystem !== 'bone') continue;
            if (viewerState.selectedMeshName) {
              if (item.meshName !== viewerState.selectedMeshName) continue;
            } else if (viewerState.selectedBoneId) {
              if (item.boneId !== viewerState.selectedBoneId) continue;
            } else if (viewerState.selectedAuxiliaryId) {
              if (item.auxiliaryId !== viewerState.selectedAuxiliaryId) continue;
            }
          }
          candidateMeshes.push(item.mesh);
        }
      }

      if (candidateMeshes.length === 0) return;

      // Mesafeye göre sıralı tek raycast — kesit düzleminin görünür tarafındaki en öndeki yapı kazanır
      const activePlane = getActiveClippingPlane();
      const rawHits = raycaster.intersectObjects(candidateMeshes, false);
      const hits = activePlane
        ? rawHits.filter((h) => activePlane.distanceToPoint(h.point) >= -1e-4)
        : rawHits;
      if (hits.length === 0) {
        if (hasSel && viewerState.sheetState !== 'minimized') {
          viewerState.setSheetState('minimized');
        }
        return;
      }

      const hitMesh = hits[0].object;
      if (!(hitMesh instanceof THREE.Mesh)) return;

      const rawName =
        (typeof hitMesh.userData?.anatomyRawName === 'string' &&
          hitMesh.userData.anatomyRawName) ||
        hitMesh.name;

      // A2) AI 3D SÖZLÜ YOKLAMA — normal detay kartını açmadan (spoiler yok!) hedefle karşılaştır
      const oralExamState = useAITeacherStore.getState().oralExam;
      if (oralExamState.active && oralExamState.status !== 'summary') {
        if (oralExamState.status !== 'waiting_click') return;

        // Yanlış tıklamalarda kısa kırmızı görsel geri bildirim için yardımcı
        const flashMeshRed = (mesh: THREE.Mesh) => {
          const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
          if (!(mat instanceof THREE.MeshStandardMaterial)) return;
          const prevEmissive = mat.emissive.clone();
          const prevIntensity = mat.emissiveIntensity;
          mat.emissive.set('#ef4444');
          mat.emissiveIntensity = 0.85;
          mat.needsUpdate = true;
          invalidate();
          window.setTimeout(() => {
            mat.emissive.copy(prevEmissive);
            mat.emissiveIntensity = prevIntensity;
            mat.needsUpdate = true;
            invalidate();
          }, 700);
        };

        let clickedSystem: 'bone' | 'muscle' | 'joint' | 'nerve' = 'bone';
        let clickedId: string | null = null;
        if (hitMesh.userData?.anatomySystem === 'nerve') {
          const rawMatName =
            typeof hitMesh.userData?.anatomyRawMaterialName === 'string'
              ? hitMesh.userData.anatomyRawMaterialName
              : '';
          clickedSystem = 'nerve';
          clickedId = resolveNerveMesh(rawName, rawMatName).nerveId;
        } else if (hitMesh.userData?.anatomySystem === 'joint') {
          const rawMatName =
            typeof hitMesh.userData?.anatomyRawMaterialName === 'string'
              ? hitMesh.userData.anatomyRawMaterialName
              : '';
          clickedSystem = 'joint';
          clickedId = resolveJointMesh(rawName, rawMatName).jointId;
        } else if (hitMesh.userData?.anatomySystem === 'muscle') {
          clickedSystem = 'muscle';
          clickedId = resolveMuscleMesh(rawName).muscleId;
        } else if (hitMesh.userData?.anatomySystem === 'insertion') {
          const rawMatName =
            typeof hitMesh.userData?.anatomyRawMaterialName === 'string'
              ? hitMesh.userData.anatomyRawMaterialName
              : '';
          clickedSystem = 'muscle';
          clickedId = resolveInsertionMesh(rawName, rawMatName).muscleId;
        } else {
          clickedSystem = 'bone';
          clickedId = resolveMeshToBone(rawName).boneId;
        }

        const currentTarget = oralExamState.questions[oralExamState.currentIndex];
        if (
          !currentTarget ||
          clickedSystem !== currentTarget.system ||
          clickedId !== currentTarget.id
        ) {
          flashMeshRed(hitMesh);
        }

        void handleOralExamSceneClick(clickedSystem, clickedId, rawName);
        return;
      }

      // Çoklu seçim modu veya masaüstü Ctrl/Cmd/Shift + Tık
      const isMultiModifier =
        viewerState.multiSelectMode ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey;

      if (hitMesh.userData?.anatomySystem === 'vessel') {
        const match = resolveVesselMesh(rawName, '');
        if (isMultiModifier && match.vesselId) {
          viewerState.toggleSelectedId(match.vesselId);
        } else {
          viewerState.selectVesselFrom3D({
            vesselId: match.vesselId,
            category: match.category,
            meshName: rawName,
            partLabel: match.displayPartName,
            side: match.side,
          });
        }
      } else if (hitMesh.userData?.anatomySystem === 'nerve') {
        const rawMatName =
          typeof hitMesh.userData?.anatomyRawMaterialName === 'string'
            ? hitMesh.userData.anatomyRawMaterialName
            : '';
        const match = resolveNerveMesh(rawName, rawMatName);
        if (isMultiModifier && match.nerveId) {
          viewerState.toggleSelectedId(match.nerveId);
        } else {
          viewerState.selectNerveMeshFromScene(
            rawName,
            match.nerveId,
            match.materialKind,
            match.side,
            match.displayPartName,
          );
        }
      } else if (hitMesh.userData?.anatomySystem === 'joint') {
        const rawMatName =
          typeof hitMesh.userData?.anatomyRawMaterialName === 'string'
            ? hitMesh.userData.anatomyRawMaterialName
            : '';
        const match = resolveJointMesh(rawName, rawMatName);
        if (isMultiModifier && match.jointId) {
          viewerState.toggleSelectedId(match.jointId);
        } else {
          viewerState.selectJointMeshFromScene(
            rawName,
            match.jointId,
            match.structureType,
            match.side,
            match.displayPartName,
          );
        }
      } else if (hitMesh.userData?.anatomySystem === 'insertion') {
        const rawMatName =
          typeof hitMesh.userData?.anatomyRawMaterialName === 'string'
            ? hitMesh.userData.anatomyRawMaterialName
            : '';
        const match = resolveInsertionMesh(rawName, rawMatName);
        viewerState.selectInsertionFromScene(
          rawName,
          match.muscleId,
          match.attachmentType,
          match.side,
          match.displayMuscleName,
        );
      } else if (hitMesh.userData?.anatomySystem === 'muscle') {
        const match = resolveMuscleMesh(rawName);
        if (isMultiModifier && match.muscleId) {
          viewerState.toggleSelectedId(match.muscleId);
        } else {
          viewerState.selectMuscleMeshFromScene(
            rawName,
            match.muscleId,
            match.category,
            match.side,
            match.displayPartName,
          );
        }
      } else {
        const match = resolveMeshToBone(rawName);
        if (isMultiModifier && match.boneId) {
          viewerState.toggleSelectedId(match.boneId);
        } else {
          viewerState.selectMeshFromScene(
            rawName,
            match.boneId,
            match.auxiliaryId,
            match.side,
            match.displayPartName,
          );
        }
      }
    };

    const handlePointerCancel = () => {
      downInfo = null;
    };

    domElement.addEventListener('pointerdown', handlePointerDown);
    domElement.addEventListener('pointerup', handlePointerUp);
    domElement.addEventListener('pointercancel', handlePointerCancel);

    return () => {
      domElement.removeEventListener('pointerdown', handlePointerDown);
      domElement.removeEventListener('pointerup', handlePointerUp);
      domElement.removeEventListener('pointercancel', handlePointerCancel);
    };
  }, [gl, camera, invalidate]);

  return null;
}
