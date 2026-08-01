import { Navigate, Route, Routes } from 'react-router-dom'
import { ARPage } from './pages/ARPage'
import { HomePage } from './pages/HomePage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/karapatan/:id" element={<ARPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
