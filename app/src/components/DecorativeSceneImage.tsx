import { useState } from 'react';

import { UI_ASSETS, type SceneDecorId } from '../uiAssets';

export interface DecorativeSceneImageProps {
  scene: SceneDecorId;
  className: string;
}

export function DecorativeSceneImage({ scene, className }: DecorativeSceneImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      className={`scene-decor ${className}`}
      src={UI_ASSETS.decor[scene]}
      alt=""
      aria-hidden="true"
      onError={() => setFailed(true)}
    />
  );
}
