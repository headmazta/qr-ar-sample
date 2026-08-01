import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import QRCode from 'qrcode'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const outDir = path.join(root, 'public', 'qr')

const baseUrl = (process.env.AR_BASE_URL || 'http://localhost:3000').replace(
  /\/$/,
  '',
)
const ids = ['1', '2']

await fs.mkdir(outDir, { recursive: true })

for (const id of ids) {
  const url = `${baseUrl}/karapatan/${id}`
  const file = path.join(outDir, `karapatan-${id}.png`)
  await QRCode.toFile(file, url, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 1024,
    color: {
      dark: '#14201c',
      light: '#ffffff',
    },
  })
  console.log(`Wrote ${file}`)
  console.log(`  → ${url}`)
}

console.log(`
Next: compile MindAR image targets from these QR images.
  1. Open https://hiukim.github.io/mind-ar-js-doc/tools/compile
  2. Upload public/qr/karapatan-1.png → download as public/targets/target-1.mind
  3. Upload public/qr/karapatan-2.png → download as public/targets/target-2.mind

Or run: npm run compile:targets  (uses the local compiler page helper)
`)
