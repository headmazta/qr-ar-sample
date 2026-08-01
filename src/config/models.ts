export type ModelSkin = {
  id: string
  label: string
  /** Optional texture override applied to the loaded mesh materials */
  color?: string
}

export type KarapatanModel = {
  id: string
  name: string
  description: string
  /** Path to the GLB model under /public */
  modelUrl: string
  /** MindAR compiled image target for the matching QR code */
  targetUrl: string
  /** Preview image of the QR used for onboarding */
  qrPreviewUrl: string
  /** Uniform scale applied after the model loads */
  scale: number
  /** Vertical offset above the QR plane */
  yOffset: number
  skins: ModelSkin[]
}

/**
 * Map route IDs (/karapatan/:id) to 3D assets + MindAR targets.
 * Add a new entry here when you introduce another QR experience.
 */
export const KARAPATAN_MODELS: Record<string, KarapatanModel> = {
  '1': {
    id: '1',
    name: 'Karapatan One',
    description:
      'Schoolchild in uniform writing at a desk — try different uniform tints.',
    modelUrl: '/models/model-1.glb',
    targetUrl: '/targets/target-1.mind',
    qrPreviewUrl: '/qr/karapatan-1.png',
    scale: 2.2,
    yOffset: 0.05,
    skins: [
      { id: 'default', label: 'Default' },
      { id: 'navy', label: 'Navy', color: '#1e3a5f' },
      { id: 'forest', label: 'Forest', color: '#14532d' },
    ],
  },
  '2': {
    id: '2',
    name: 'Karapatan Two',
    description: 'Second QR experience — duck character with alternate skins.',
    modelUrl: '/models/model-2.glb',
    targetUrl: '/targets/target-2.mind',
    qrPreviewUrl: '/qr/karapatan-2.png',
    scale: 2.4,
    yOffset: 0.85,
    skins: [
      { id: 'default', label: 'Default' },
      { id: 'teal', label: 'Teal', color: '#0d9488' },
      { id: 'rose', label: 'Rose', color: '#e11d48' },
    ],
  },
}

export function getModelById(id: string | undefined): KarapatanModel | null {
  if (!id) return null
  return KARAPATAN_MODELS[id] ?? null
}
