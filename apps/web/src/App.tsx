import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { MenuPage } from './pages/MenuPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { TrackingPage } from './pages/TrackingPage';

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<MenuPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders/:id/confirmation" element={<ConfirmationPage />} />
        <Route path="orders/:id" element={<TrackingPage />} />
        <Route
          path="track"
          element={
            <Navigate
              to={
                sessionStorage.getItem('lastOrderId')
                  ? `/orders/${sessionStorage.getItem('lastOrderId')}`
                  : '/'
              }
              replace
            />
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
