import { Link } from 'react-router-dom'
import { KARAPATAN_MODELS } from '../config/models'

export function HomePage() {
  const models = Object.values(KARAPATAN_MODELS)

  return (
    <main className="page home">
      <header className="home-header">
        <p className="eyebrow">Karapatan</p>
        <h1>QR Augmented Reality</h1>
        <p className="lede">
          Scan a printed QR code with your phone camera, open the link, then
          point back at the same code to place the 3D model.
        </p>
      </header>

      <section className="experience-list" aria-label="Available experiences">
        {models.map((model) => (
          <article key={model.id} className="experience-item">
            <div className="experience-copy">
              <h2>{model.name}</h2>
              <p>{model.description}</p>
              <p className="path">/karapatan/{model.id}</p>
              <Link className="btn" to={`/karapatan/${model.id}`}>
                Open AR
              </Link>
            </div>
            <img
              src={model.qrPreviewUrl}
              alt={`QR code for ${model.name}`}
              className="qr-thumb"
              width={160}
              height={160}
            />
          </article>
        ))}
      </section>

      <ol className="steps">
        <li>Print or display a Karapatan QR code.</li>
        <li>Scan it with the native Camera app and open the link.</li>
        <li>Allow camera access, then aim at the same QR to anchor the model.</li>
      </ol>
    </main>
  )
}
