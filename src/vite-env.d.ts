/// <reference types="vite/client" />

declare module 'mind-ar/dist/mindar-image-three.prod.js' {
  export class MindARThree {
    constructor(options: {
      container: HTMLElement
      imageTargetSrc: string
      maxTrack?: number
      uiLoading?: string
      uiScanning?: string
      uiError?: string
      filterMinCF?: number | null
      filterMinAllowableError?: number | null
    })
    start(): Promise<void>
    stop(): void
    renderer: import('three').WebGLRenderer
    scene: import('three').Scene
    camera: import('three').Camera
    addAnchor(targetIndex: number): {
      group: import('three').Group
      targetIndex: number
      onTargetFound: (() => void) | undefined
      onTargetLost: (() => void) | undefined
    }
  }
}
