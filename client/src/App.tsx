import { Route, Routes } from 'react-router-dom';
import SeoHead from './components/SeoHead';
import AdminLayout from './layouts/AdminLayout';
import PublicLayout from './layouts/PublicLayout';
import About from './pages/About';
import Booking from './pages/Booking';
import Contact from './pages/Contact';
import Gallery from './pages/Gallery';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Services from './pages/Services';
import AiSettings from './pages/admin/AiSettings';
import Appointments from './pages/admin/Appointments';
import Dashboard from './pages/admin/Dashboard';
import Enquiries from './pages/admin/Enquiries';
import ForgotPassword from './pages/admin/ForgotPassword';
import GalleryAdmin from './pages/admin/GalleryAdmin';
import Login from './pages/admin/Login';
import ServicesAdmin from './pages/admin/ServicesAdmin';
import SettingsAdmin from './pages/admin/SettingsAdmin';

export default function App() {
  return (
    <>
      <SeoHead />
      <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="services" element={<Services />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="booking" element={<Booking />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="admin/login" element={<Login />} />
      <Route path="admin/forgot-password" element={<ForgotPassword />} />
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="services" element={<ServicesAdmin />} />
        <Route path="gallery" element={<GalleryAdmin />} />
        <Route path="enquiries" element={<Enquiries />} />
        <Route path="settings" element={<SettingsAdmin />} />
        <Route path="ai" element={<AiSettings />} />
      </Route>
      </Routes>
    </>
  );
}
