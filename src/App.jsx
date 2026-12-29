import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import PromoPage from './pages/PromoPage';
import QrPosterPage from './pages/QrPosterPage';
import VerifyCouponPage from './pages/VerifyCouponPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PromoPage />} />
        <Route path="/qr" element={<QrPosterPage />} />
        <Route path="/verify" element={<VerifyCouponPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
