/**
 * Builds a stylized low-poly schoolchild writing at a desk and exports GLB.
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'

// GLTFExporter (three r150) uses FileReader; polyfill for Node.
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    result = null
    onloadend = null
    onerror = null
    readAsArrayBuffer(blob) {
      Promise.resolve(blob.arrayBuffer())
        .then((buf) => {
          this.result = buf
          this.onloadend?.()
        })
        .catch((err) => {
          this.onerror?.(err)
        })
    }
  }
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outPath = path.resolve(__dirname, '../public/models/model-1.glb')

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.65,
    metalness: opts.metalness ?? 0.05,
    flatShading: true,
  })
}

function box(w, h, d, color, opts) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, opts))
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function cyl(rTop, rBot, h, color, opts) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(rTop, rBot, h, 10),
    mat(color, opts),
  )
  mesh.castShadow = true
  return mesh
}

function sphere(r, color, opts) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(r, 12, 10),
    mat(color, opts),
  )
  mesh.castShadow = true
  return mesh
}

const root = new THREE.Group()
root.name = 'SchoolChildWriting'

// --- Desk ---
const desk = new THREE.Group()
desk.name = 'Desk'
const deskTop = box(1.35, 0.06, 0.72, '#8b5a2b', { roughness: 0.8 })
deskTop.position.set(0, 0.78, 0)
desk.add(deskTop)

const apron = box(1.28, 0.08, 0.64, '#6f4518')
apron.position.set(0, 0.71, 0)
desk.add(apron)

for (const [x, z] of [
  [-0.58, -0.28],
  [0.58, -0.28],
  [-0.58, 0.28],
  [0.58, 0.28],
]) {
  const leg = box(0.07, 0.72, 0.07, '#5c3a1e')
  leg.position.set(x, 0.36, z)
  desk.add(leg)
}

// Book / notebook on desk
const notebook = box(0.42, 0.02, 0.3, '#f4f1e8')
notebook.position.set(0.12, 0.82, 0.02)
desk.add(notebook)

const notebookSpine = box(0.03, 0.025, 0.3, '#c45c26')
notebookSpine.position.set(-0.08, 0.822, 0.02)
desk.add(notebookSpine)

// Lined writing (thin dark strips)
for (let i = 0; i < 5; i++) {
  const line = box(0.28, 0.002, 0.008, '#3d4f66')
  line.position.set(0.14, 0.832, -0.08 + i * 0.045)
  desk.add(line)
}

// Handwritten squiggles (short bars as "writing")
const ink = mat('#1e293b', { roughness: 0.9 })
for (let i = 0; i < 4; i++) {
  const stroke = new THREE.Mesh(
    new THREE.BoxGeometry(0.16 - i * 0.02, 0.003, 0.012),
    ink,
  )
  stroke.position.set(0.12 + i * 0.01, 0.834, -0.06 + i * 0.045)
  stroke.rotation.y = (i % 2 === 0 ? -1 : 1) * 0.08
  desk.add(stroke)
}

root.add(desk)

// --- Chair ---
const chair = new THREE.Group()
chair.name = 'Chair'
chair.position.set(0, 0, 0.55)

const seat = box(0.5, 0.05, 0.45, '#6b7280')
seat.position.set(0, 0.42, 0)
chair.add(seat)

const back = box(0.5, 0.45, 0.05, '#6b7280')
back.position.set(0, 0.67, 0.2)
chair.add(back)

for (const [x, z] of [
  [-0.2, -0.18],
  [0.2, -0.18],
  [-0.2, 0.18],
  [0.2, 0.18],
]) {
  const leg = box(0.05, 0.42, 0.05, '#4b5563')
  leg.position.set(x, 0.21, z)
  chair.add(leg)
}
root.add(chair)

// --- Child ---
const child = new THREE.Group()
child.name = 'SchoolChild'
child.position.set(0, 0.45, 0.48)

// Legs (uniform pants — navy)
const pantL = box(0.14, 0.28, 0.16, '#1e3a5f')
pantL.position.set(-0.1, 0.12, 0.02)
child.add(pantL)
const pantR = box(0.14, 0.28, 0.16, '#1e3a5f')
pantR.position.set(0.1, 0.12, 0.02)
child.add(pantR)

// Shoes
const shoeL = box(0.14, 0.06, 0.22, '#111827')
shoeL.position.set(-0.1, -0.04, 0.04)
child.add(shoeL)
const shoeR = box(0.14, 0.06, 0.22, '#111827')
shoeR.position.set(0.1, -0.04, 0.04)
child.add(shoeR)

// Torso — white school shirt
const torso = box(0.38, 0.38, 0.22, '#f8fafc')
torso.position.set(0, 0.42, 0)
child.add(torso)

// Collar
const collar = box(0.4, 0.06, 0.24, '#ffffff')
collar.position.set(0, 0.6, 0)
child.add(collar)

// School tie
const tie = box(0.06, 0.22, 0.04, '#b91c1c')
tie.position.set(0, 0.48, 0.12)
child.add(tie)
const tieKnot = box(0.08, 0.06, 0.05, '#991b1b')
tieKnot.position.set(0, 0.58, 0.12)
child.add(tieKnot)

// Sweater vest accent (school uniform)
const vest = box(0.4, 0.28, 0.23, '#1d4ed8')
vest.position.set(0, 0.38, 0)
child.add(vest)

// Head
const head = sphere(0.16, '#f0c7a4')
head.position.set(0, 0.78, 0.02)
child.add(head)

// Hair
const hair = sphere(0.17, '#3b2314', { roughness: 0.95 })
hair.scale.set(1.05, 0.75, 1.1)
hair.position.set(0, 0.88, 0)
child.add(hair)
const bang = box(0.28, 0.06, 0.12, '#3b2314')
bang.position.set(0, 0.9, 0.1)
child.add(bang)

// Eyes
const eyeL = sphere(0.025, '#111827')
eyeL.position.set(-0.055, 0.8, 0.14)
child.add(eyeL)
const eyeR = sphere(0.025, '#111827')
eyeR.position.set(0.055, 0.8, 0.14)
child.add(eyeR)

// Smile
const smile = box(0.06, 0.012, 0.01, '#b45309')
smile.position.set(0, 0.74, 0.15)
child.add(smile)

// Upper arms (shirt sleeves)
const armL = box(0.11, 0.26, 0.11, '#f8fafc')
armL.position.set(-0.26, 0.48, 0.02)
armL.rotation.z = 0.35
child.add(armL)

const armR = box(0.11, 0.26, 0.11, '#f8fafc')
armR.position.set(0.26, 0.48, -0.02)
armR.rotation.z = -0.55
armR.rotation.x = -1.05
child.add(armR)

// Forearms / hands writing pose
const forearmR = box(0.09, 0.2, 0.09, '#f0c7a4')
forearmR.position.set(0.18, 0.62, -0.22)
forearmR.rotation.x = -1.35
forearmR.rotation.z = -0.25
child.add(forearmR)

const handR = box(0.1, 0.06, 0.08, '#f0c7a4')
handR.position.set(0.14, 0.78, -0.32)
child.add(handR)

const forearmL = box(0.09, 0.18, 0.09, '#f0c7a4')
forearmL.position.set(-0.22, 0.55, -0.12)
forearmL.rotation.x = -0.9
forearmL.rotation.z = 0.4
child.add(forearmL)

const handL = box(0.09, 0.05, 0.07, '#f0c7a4')
handL.position.set(-0.08, 0.78, -0.18)
child.add(handL)

// Pencil in writing hand
const pencil = cyl(0.012, 0.012, 0.28, '#fbbf24')
pencil.rotation.z = Math.PI / 2
pencil.rotation.y = 0.35
pencil.position.set(0.2, 0.8, -0.28)
child.add(pencil)
const pencilTip = cyl(0.004, 0.012, 0.04, '#d6d3d1')
pencilTip.rotation.z = Math.PI / 2
pencilTip.rotation.y = 0.35
pencilTip.position.set(0.06, 0.81, -0.22)
child.add(pencilTip)
const eraser = cyl(0.014, 0.014, 0.03, '#f9a8d4')
eraser.rotation.z = Math.PI / 2
eraser.rotation.y = 0.35
eraser.position.set(0.34, 0.79, -0.34)
child.add(eraser)

root.add(child)

// Ground-center the whole scene on the QR plane
const box3 = new THREE.Box3().setFromObject(root)
const center = box3.getCenter(new THREE.Vector3())
const size = box3.getSize(new THREE.Vector3())
root.position.sub(center)
root.position.y += size.y / 2

const scene = new THREE.Scene()
scene.add(root)

const exporter = new GLTFExporter()
const arrayBuffer = await new Promise((resolve, reject) => {
  exporter.parse(
    scene,
    (result) => {
      if (result instanceof ArrayBuffer) resolve(result)
      else reject(new Error('Expected binary GLB ArrayBuffer'))
    },
    (err) => reject(err),
    { binary: true },
  )
})

await fs.mkdir(path.dirname(outPath), { recursive: true })
await fs.writeFile(outPath, Buffer.from(arrayBuffer))
console.log(`Wrote ${outPath} (${arrayBuffer.byteLength} bytes)`)
