import { FlavorMode } from '../data/portfolioData';

let stage2ChunksPreloaded = false;
let gatewayChunkPreloaded = false;
const prefetchedModels = new Set<string>();

/** Preloads lazy JS chunks needed for Stage 02 track views. */
export function preloadStage2Chunks(): void {
  if (stage2ChunksPreloaded) return;
  stage2ChunksPreloaded = true;
  void import('../components/DeckEmblem3D');
  void import('../components/LogoWatermark3D');
}

/** Preloads the lazy PortalGateway chunk for instant Track-to-Deck returns. */
export function preloadGatewayChunk(): void {
  if (gatewayChunkPreloaded) return;
  gatewayChunkPreloaded = true;
  void import('../components/PortalGateway');
}

/** Preloads Stage 02 JS chunks and prefetches the track's .glb emblem once. */
export function preloadTrackAssets(mode: FlavorMode): void {
  preloadStage2Chunks();
  if (typeof document === 'undefined') return;
  const href = `/assets/emblem_${mode}.glb`;
  if (prefetchedModels.has(href)) return;
  prefetchedModels.add(href);
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.as = 'fetch';
  link.crossOrigin = 'anonymous';
  link.href = href;
  document.head.appendChild(link);
}
