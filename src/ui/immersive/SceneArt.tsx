import type { CSSProperties } from 'react';

/** Hand-painted place art. Existing model IDs and map coordinates are never changed. */
const aliases: Record<string, string> = {
  village: 'village', 'village-banner': 'village-banner', 'snow-banner': 'snow-banner', overview: 'village', epilogue: 'village',
  east: 'east', oldstreet: 'east', west: 'west', south: 'south', north: 'north',
  village_office: 'village-office', village_hall: 'village-office', office: 'village-office',
  school: 'school', school_reno: 'school', clinic: 'clinic', clinic_reno: 'clinic',
  shop: 'shop', ancestral_hall: 'temple', temple: 'temple',
  stone_bridge: 'bridge', bridge: 'bridge', river: 'bridge', old_kiln: 'kiln', kiln: 'kiln',
  threshing: 'threshing', old_tree: 'old-tree', tree: 'old-tree', family: 'courtyard', courtyard: 'courtyard',
  village_road: 'road', home_paths: 'path', street_lights: 'street-lights', canal: 'canal',
  pond_dredge: 'dredge', levee: 'levee', well: 'well',
  kindergarten: 'kindergarten', culture_square: 'square', square: 'square', stage: 'stage',
  toilet: 'toilet', garbage_house: 'garbage-house', sewage_pool: 'sewage-pool',
  bus_stop: 'bus-stop', elder_canteen: 'canteen', notice_board: 'village-office',
  greenhouse: 'greenhouse', orchard: 'orchard', cold_storage: 'cold-storage',
  express_point: 'express-point', live_room: 'live-room', machine_shed: 'machine-shed',
  kiln_reuse: 'factory', fish_upgrade: 'fishpond', processing: 'factory', homestay: 'homestay',
  arch: 'arch', viewpoint: 'viewpoint', mural: 'mural', history_hall: 'museum',
  meeting: 'village-office', ribbon: 'square', signing: 'village-office', flood: 'flood',
  livestream: 'live-room', seal: 'village-office', gala: 'stage', dividend: 'village-office',
  harvest: 'threshing', drought: 'drought', snow: 'snow', reporter: 'square',
  funeral: 'temple', wedding: 'courtyard', construction: 'construction', pigfarm: 'factory',
  solar: 'solar',
};

export const SCENE_ART_IDS = Object.freeze(Object.keys(aliases));
const assetNames = new Set(Object.values(aliases));
export function sceneAsset(id: string) {
  const name = Object.hasOwn(aliases, id) ? aliases[id] : assetNames.has(id) ? id : 'village';
  return `${import.meta.env.BASE_URL}immersive/scenes/${name}.webp`;
}

export function SceneArt({
  id, className = '', alt = '', eager = false, style,
}: { id: string; className?: string; alt?: string; eager?: boolean; style?: CSSProperties }) {
  return <img className={`scene-art ${className}`.trim()} src={sceneAsset(id)} alt={alt}
    loading={eager ? 'eager' : 'lazy'} decoding="async" style={style}
    onError={(e) => {
      const fallback = sceneAsset('village');
      // The same fallback never loops on an unavailable network or corrupted image.
      const img = e.currentTarget;
      if (!img.src.endsWith('/immersive/scenes/village.webp')) img.src = fallback;
    }} />;
}
