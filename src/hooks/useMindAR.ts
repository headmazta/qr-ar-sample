import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { KarapatanModel, ModelSkin } from '../config/models'

type UseMindAROptions = {
  model: KarapatanModel
  activeSkin: ModelSkin
  enabled: boolean
}

type ArStatus = 'idle' | 'starting' | 'tracking' | 'lost' | 'error'

type MindARThreeInstance = {
  start: () => Promise<void>
  stop: () => void
  resize?: () => void
  video?: HTMLVideoElement
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.Camera
  addAnchor: (targetIndex: number) => {
    group: THREE.Group
    onTargetFound: (() => void) | undefined
    onTargetLost: (() => void) | undefined
  }
}

function applySkinColor(
  materials: THREE.MeshStandardMaterial[],
  skin: ModelSkin,
) {
  for (const material of materials) {
    if (skin.color) {
      material.color.set(skin.color)
    } else if (material.userData.originalColor) {
      material.color.copy(material.userData.originalColor)
    }
    material.needsUpdate = true
  }
}

async function ensureVideoVisible(mindarThree: MindARThreeInstance) {
  const video = mindarThree.video
  if (!video) return

  video.muted = true
  video.defaultMuted = true
  video.playsInline = true
  video.setAttribute('playsinline', 'true')
  video.setAttribute('webkit-playsinline', 'true')
  video.setAttribute('muted', 'true')
  video.style.zIndex = '0'
  video.style.opacity = '1'
  video.style.visibility = 'visible'

  try {
    await video.play()
  } catch {
    // User already tapped Start; ignore residual autoplay blocks
  }

  mindarThree.resize?.()
}

export function useMindAR(
  containerRef: React.RefObject<HTMLDivElement | null>,
  { model, activeSkin, enabled }: UseMindAROptions,
) {
  const [status, setStatus] = useState<ArStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const mindarRef = useRef<MindARThreeInstance | null>(null)
  const materialsRef = useRef<THREE.MeshStandardMaterial[]>([])
  const skinRef = useRef(activeSkin)
  skinRef.current = activeSkin

  useEffect(() => {
    applySkinColor(materialsRef.current, activeSkin)
  }, [activeSkin])

  useEffect(() => {
    if (!enabled || !containerRef.current) return

    let cancelled = false
    const container = containerRef.current

    const start = async () => {
      setStatus('starting')
      setError(null)
      materialsRef.current = []

      try {
        const { MindARThree } = await import(
          'mind-ar/dist/mindar-image-three.prod.js'
        )

        if (cancelled || !container) return

        const mindarThree = new MindARThree({
          container,
          imageTargetSrc: model.targetUrl,
          uiLoading: 'no',
          uiScanning: 'no',
          uiError: 'no',
        }) as unknown as MindARThreeInstance

        const { renderer, scene, camera } = mindarThree
        // Transparent GL clear so the camera <video> shows through
        renderer.setClearColor(0x000000, 0)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        scene.add(new THREE.AmbientLight(0xffffff, 0.85))
        const dir = new THREE.DirectionalLight(0xffffff, 0.9)
        dir.position.set(0.5, 1, 0.75)
        scene.add(dir)

        const anchor = mindarThree.addAnchor(0)
        const modelRoot = new THREE.Group()
        anchor.group.add(modelRoot)

        anchor.onTargetFound = () => setStatus('tracking')
        anchor.onTargetLost = () => setStatus('lost')

        // Start camera first so the preview appears before the GLB finishes loading
        await mindarThree.start()
        if (cancelled) {
          mindarThree.stop()
          return
        }

        await ensureVideoVisible(mindarThree)
        mindarRef.current = mindarThree
        setStatus('lost')

        const clock = new THREE.Clock()
        let mixer: THREE.AnimationMixer | null = null

        renderer.setAnimationLoop(() => {
          const delta = clock.getDelta()
          mixer?.update(delta)
          renderer.render(scene, camera)
        })

        const loader = new GLTFLoader()
        const gltf = await loader.loadAsync(model.modelUrl)
        if (cancelled) return

        const object = gltf.scene
        const collected: THREE.MeshStandardMaterial[] = []

        object.traverse((child) => {
          const mesh = child as THREE.Mesh
          if (!mesh.isMesh) return

          const sourceMaterials = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material]

          const nextMaterials = sourceMaterials.map((mat) => {
            if (mat && 'color' in mat) {
              const cloned = (mat as THREE.MeshStandardMaterial).clone()
              cloned.userData.originalColor = cloned.color.clone()
              collected.push(cloned)
              return cloned
            }
            return mat
          })

          mesh.material =
            nextMaterials.length === 1 ? nextMaterials[0] : nextMaterials
        })

        materialsRef.current = collected
        applySkinColor(collected, skinRef.current)

        const box = new THREE.Box3().setFromObject(object)
        const size = box.getSize(new THREE.Vector3())
        const maxDim = Math.max(size.x, size.y, size.z) || 1
        object.scale.setScalar((1 / maxDim) * model.scale)
        box.setFromObject(object)
        const center = box.getCenter(new THREE.Vector3())
        object.position.sub(center)
        object.position.y += model.yOffset
        modelRoot.add(object)

        if (gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(object)
          mixer.clipAction(gltf.animations[0]).play()
        }

        await ensureVideoVisible(mindarThree)
      } catch (err) {
        if (cancelled) return
        const message =
          err instanceof Error ? err.message : 'Failed to start AR session'
        setError(message)
        setStatus('error')
      }
    }

    void start()

    return () => {
      cancelled = true
      materialsRef.current = []
      if (mindarRef.current) {
        try {
          mindarRef.current.stop()
        } catch {
          // ignore stop errors during teardown
        }
        mindarRef.current = null
      }
      container.replaceChildren()
      setStatus('idle')
    }
  }, [
    enabled,
    model.id,
    model.modelUrl,
    model.targetUrl,
    model.scale,
    model.yOffset,
    containerRef,
  ])

  return { status, error }
}
