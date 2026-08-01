import { useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getModelById, type KarapatanModel } from '../config/models'
import { useMindAR } from '../hooks/useMindAR'

const FALLBACK_MODEL: KarapatanModel = {
  id: '0',
  name: 'Unavailable',
  description: '',
  modelUrl: '',
  targetUrl: '',
  qrPreviewUrl: '',
  scale: 1,
  yOffset: 0,
  skins: [{ id: 'default', label: 'Default' }],
}

export function ARPage() {
  const { id } = useParams<{ id: string }>()
  const model = useMemo(() => getModelById(id), [id])
  const containerRef = useRef<HTMLDivElement>(null)
  const [started, setStarted] = useState(false)
  const [skinId, setSkinId] = useState('default')

  const activeSkin = useMemo(() => {
    const skins = model?.skins ?? FALLBACK_MODEL.skins
    return skins.find((s) => s.id === skinId) ?? skins[0]
  }, [model, skinId])

  const { status, error } = useMindAR(containerRef, {
    model: model ?? FALLBACK_MODEL,
    activeSkin,
    enabled: Boolean(model) && started,
  })

  if (!model) {
    return (
      <main className="page error-page">
        <h1>Experience not found</h1>
        <p>
          No 3D model is registered for <code>/karapatan/{id}</code>.
        </p>
        <Link className="btn" to="/">
          Back home
        </Link>
      </main>
    )
  }

  return (
    <main className="page ar-page">
      <div ref={containerRef} className="ar-viewport" />

      <div className="ar-chrome">
        <header className="ar-top">
          <Link to="/" className="back-link">
            ← Home
          </Link>
          <div>
            <p className="eyebrow">{model.name}</p>
            <h1>ID {model.id}</h1>
          </div>
        </header>

        {!started && (
          <section className="ar-gate">
            <img
              src={model.qrPreviewUrl}
              alt={`Target QR for ${model.name}`}
              className="qr-preview"
              width={180}
              height={180}
            />
            <p>
              Allow camera access, then point your phone at this QR code to
              anchor the model.
            </p>
            <button type="button" className="btn primary" onClick={() => setStarted(true)}>
              Start camera &amp; AR
            </button>
          </section>
        )}

        {started && (
          <section className="ar-controls">
            <p className={`status status-${status}`} role="status">
              {statusLabel(status, error)}
            </p>

            <div className="skins" role="group" aria-label="Model skins">
              {model.skins.map((skin) => (
                <button
                  key={skin.id}
                  type="button"
                  className={skin.id === activeSkin.id ? 'skin active' : 'skin'}
                  onClick={() => setSkinId(skin.id)}
                  style={
                    skin.color
                      ? ({ '--skin-swatch': skin.color } as CSSProperties)
                      : undefined
                  }
                >
                  {skin.label}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

function statusLabel(
  status: 'idle' | 'starting' | 'tracking' | 'lost' | 'error',
  error: string | null,
) {
  switch (status) {
    case 'starting':
      return 'Starting camera…'
    case 'tracking':
      return 'QR locked — model anchored'
    case 'lost':
      return 'Point the camera at the QR code'
    case 'error':
      return error ?? 'Camera or AR failed to start'
    default:
      return 'Ready'
  }
}
