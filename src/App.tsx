import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import LandingPage from './pages/LandingPage';
import UserDashboard from './pages/UserDashboard';
import ManufacturerDashboard from './pages/ManufacturerDashboard';
import Marketplace from './pages/Marketplace';
import ProductDetail from './pages/ProductDetail';
import HowItWorks from './pages/HowItWorks';
import Manufacturers from './pages/Manufacturers';

function AppContent() {
  const { user, profile, loading } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-industrial-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent-orange border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-industrial-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-industrial-800">
      <Navbar onOpenAuth={() => setShowAuthModal(true)} />

      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/manufacturers" element={<Manufacturers />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/design/:id" element={<ProductDetail />} />
        
        <Route 
          path="/dashboard" 
          element={
            user && profile?.user_role === 'customer' ? (
              <UserDashboard />
            ) : (
              <Navigate to="/" replace />
            )
          } 
        />
        
        <Route 
          path="/manufacturer-dashboard" 
          element={
            user && profile?.user_role === 'manufacturer' ? (
              <ManufacturerDashboard />
            ) : (
              <Navigate to="/" replace />
            )
          } 
        />
      </Routes>

      {showAuthModal && (
        <AuthModal 
          onClose={() => setShowAuthModal(false)} 
          onSuccess={() => setShowAuthModal(false)} 
        />
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
