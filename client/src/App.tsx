import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import SeoHead from './components/SeoHead';

const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const PublicLayout = lazy(() => import('./layouts/PublicLayout'));

const About = lazy(() => import('./pages/About'));
const Booking = lazy(() => import('./pages/Booking'));
const Contact = lazy(() => import('./pages/Contact'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Home = lazy(() => import('./pages/Home'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Services = lazy(() => import('./pages/Services'));

const AiSettings = lazy(() => import('./pages/admin/AiSettings'));
const Appointments = lazy(() => import('./pages/admin/Appointments'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const Enquiries = lazy(() => import('./pages/admin/Enquiries'));
const ForgotPassword = lazy(() => import('./pages/admin/ForgotPassword'));
const GalleryAdmin = lazy(() => import('./pages/admin/GalleryAdmin'));
const Login = lazy(() => import('./pages/admin/Login'));
const ServicesAdmin = lazy(() => import('./pages/admin/ServicesAdmin'));
const SettingsAdmin = lazy(() => import('./pages/admin/SettingsAdmin'));

function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#101318] text-white">
      Loading...
    </div>
  );
}

export default function App() {
  return (
    <>
      <SeoHead />

      <Suspense fallback={<PageLoader />}>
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
      </Suspense>
    </>
  );
}
