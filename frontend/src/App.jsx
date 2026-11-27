import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import EmailBanner from './components/EmailBanner';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Browse from './pages/Browse';
import ReportItem from './pages/ReportItem';
import ItemDetail from './pages/ItemDetail';
import MyReports from './pages/MyReports';
import Login from './pages/Login';
import Signup from './pages/Signup';
import EditReport from './pages/EditReport';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-mintBg text-brandDark flex flex-col font-sans">
          <Navbar />
          <EmailBanner />
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/browse" element={<Browse />} />
              <Route path="/item/:id" element={<ItemDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* Protected Routes */}
              <Route
                path="/report"
                element={
                  <ProtectedRoute>
                    <ReportItem />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-reports"
                element={
                  <ProtectedRoute>
                    <MyReports />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/edit/:id"
                element={
                  <ProtectedRoute>
                    <EditReport />
                  </ProtectedRoute>
                }
              />

              {/* 404 Fallback */}
              <Route
                path="*"
                element={
                  <div className="max-w-md mx-auto px-4 py-20 text-center">
                    <div className="bg-surface rounded-brand border border-brandBorder p-8 shadow-brand">
                      <span className="text-5xl">🗺️</span>
                      <h2 className="mt-4 text-xl font-extrabold text-primary">Page Not Found</h2>
                      <p className="mt-1 text-xs text-brandMuted">
                        The page you are looking for does not exist or has been moved.
                      </p>
                      <Link
                        to="/"
                        className="mt-6 inline-block px-5 py-2.5 text-xs font-bold text-white bg-secondary hover:bg-secondary-hover rounded-lg shadow-sm transition-colors"
                      >
                        Return Home
                      </Link>
                    </div>
                  </div>
                }
              />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
