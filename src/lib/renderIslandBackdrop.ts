import type { PlayerPosition } from './gameTypes';

const islandBackdrop = new Image();
islandBackdrop.src = '/assets/island/island-backdrop-v2.png';

export function drawIslandBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  viewer: PlayerPosition,
) {
  if (!islandBackdrop.complete || islandBackdrop.naturalWidth === 0) return false;
  const coverScale = Math.max(width / islandBackdrop.naturalWidth, height / islandBackdrop.naturalHeight) * 1.08;
  const drawWidth = islandBackdrop.naturalWidth * coverScale;
  const drawHeight = islandBackdrop.naturalHeight * coverScale;
  const overflowX = drawWidth - width;
  const cameraPan = Math.sin(viewer.angle) * overflowX * 0.42;
  const walkingPan = ((viewer.x - 48) / 48) * overflowX * 0.08;
  const x = (width - drawWidth) / 2 - cameraPan - walkingPan;
  const y = (height - drawHeight) / 2;
  ctx.drawImage(islandBackdrop, x, y, drawWidth, drawHeight);

  const light = ctx.createLinearGradient(0, 0, 0, height);
  light.addColorStop(0, '#8bd2f10d');
  light.addColorStop(0.52, '#fff0c200');
  light.addColorStop(1, '#18210d25');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, width, height);
  return true;
}
