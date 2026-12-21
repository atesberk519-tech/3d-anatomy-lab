export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

type PoseGetter = () => CameraPose | null;
type PoseSetter = (pose: CameraPose) => void;

let currentGetter: PoseGetter | null = null;
let currentSetter: PoseSetter | null = null;

export function registerCameraBridge(getter: PoseGetter, setter: PoseSetter): () => void {
  currentGetter = getter;
  currentSetter = setter;
  return () => {
    if (currentGetter === getter) currentGetter = null;
    if (currentSetter === setter) currentSetter = null;
  };
}

export function getLiveCameraPose(): CameraPose | null {
  return currentGetter ? currentGetter() : null;
}

export function applyLiveCameraPose(pose: CameraPose): void {
  currentSetter?.(pose);
}
