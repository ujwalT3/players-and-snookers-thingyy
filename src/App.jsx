import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import PromoPage from './pages/PromoPage';
import QrPosterPage from './pages/QrPosterPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PromoPage />} />
        <Route path="/qr" element={<QrPosterPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
