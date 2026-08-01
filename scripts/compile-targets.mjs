/**
 * Compiles MindAR .mind targets from QR PNGs using mind-ar's browser Compiler
 * inside a headless Chromium session (puppeteer).
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'node:http'
import puppeteer from 'puppeteer'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const qrDir = path.join(root, 'public', 'qr')
const targetDir = path.join(root, 'public', 'targets')
const mindArDist = path.join(root, 'node_modules', 'mind-ar', 'dist')

const ids = ['1', '2']

async function fileExists(p) {
  try {
    await fs.access(p)
    return true
  } catch {
    return false
  }
}

if (!(await fileExists(path.join(mindArDist, 'mindar-image.prod.js')))) {
  console.error('mind-ar is not installed. Run npm install first.')
  process.exit(1)
}

await fs.mkdir(targetDir, { recursive: true })

const mime = {
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.html': 'text/html',
  '.wasm': 'application/wasm',
}

const html = `<!doctype html>
<html>
  <body>
    <script type="module">
      import { Compiler } from '/vendor/mindar-image.prod.js'

      window.compileTarget = async (imageUrl) => {
        const compiler = new Compiler()
        const img = new Image()
        img.crossOrigin = 'anonymous'
        await new Promise((resolve, reject) => {
          img.onload = resolve
          img.onerror = () => reject(new Error('Failed to load ' + imageUrl))
          img.src = imageUrl
        })
        await compiler.compileImageTargets([img], () => {})
        const data = await compiler.exportData()
        return Array.from(new Uint8Array(data))
      }

      window.__compilerReady = true
    </script>
  </body>
</html>`

const server = createServer(async (req, res) => {
  try {
    const url = req.url?.split('?')[0] ?? '/'

    if (url === '/' || url === '/index.html') {
      res.writeHead(200, { 'Content-Type': mime['.html'] })
      res.end(html)
      return
    }

    if (url.startsWith('/vendor/')) {
      const rel = url.slice('/vendor/'.length)
      const filePath = path.join(mindArDist, rel)
      if (!filePath.startsWith(mindArDist)) {
        res.writeHead(403)
        res.end('forbidden')
        return
      }
      const body = await fs.readFile(filePath)
      res.writeHead(200, {
        'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream',
      })
      res.end(body)
      return
    }

    if (url.startsWith('/qr/')) {
      const name = path.basename(url)
      const body = await fs.readFile(path.join(qrDir, name))
      res.writeHead(200, { 'Content-Type': mime['.png'] })
      res.end(body)
      return
    }

    res.writeHead(404)
    res.end('not found')
  } catch (err) {
    res.writeHead(500)
    res.end(String(err))
  }
})

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const { port } = server.address()
const origin = `http://127.0.0.1:${port}`

const browser = await puppeteer.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
})

try {
  const page = await browser.newPage()
  page.setDefaultTimeout(180_000)
  page.on('console', (msg) => console.log('browser:', msg.text()))
  page.on('pageerror', (err) => console.error('pageerror:', err.message))
  await page.goto(origin, { waitUntil: 'networkidle0' })
  await page.waitForFunction(() => window.__compilerReady === true, {
    timeout: 60_000,
  })

  for (const id of ids) {
    const qrFile = path.join(qrDir, `karapatan-${id}.png`)
    if (!(await fileExists(qrFile))) {
      console.error(`Missing ${qrFile}. Run: npm run generate:qr`)
      process.exitCode = 1
      continue
    }

    console.log(`Compiling target for karapatan/${id}…`)
    const bytes = await page.evaluate(async (imageUrl) => {
      return window.compileTarget(imageUrl)
    }, `${origin}/qr/karapatan-${id}.png`)

    const out = path.join(targetDir, `target-${id}.mind`)
    await fs.writeFile(out, Buffer.from(bytes))
    console.log(`Wrote ${out} (${bytes.length} bytes)`)
  }
} finally {
  await browser.close()
  server.close()
}

console.log('Done.')
