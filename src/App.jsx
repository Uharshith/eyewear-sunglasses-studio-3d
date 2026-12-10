import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import FaceShapeQuiz from './components/FaceShapeQuiz';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import FrameDetail from './pages/FrameDetail';
import BookCheckup from './pages/BookCheckup';
import CartCheckout from './pages/CartCheckout';
import Login from './pages/Login';
import CustomerProfile from './pages/CustomerProfile';
import AdminDashboard from './pages/admin/AdminDashboard';

export default function App() {
  const [quizOpen, setQuizOpen] = useState(false);
  const [recommendedShape, setRecommendedShape] = useState('');

  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-zinc-900 transition-colors duration-300 dark:bg-[#09090B] dark:text-zinc-100">
              <Navbar onOpenQuiz={() => setQuizOpen(true)} />

              <main className="flex-1">
                <Routes>
                  <Route
                    path="/"
                    element={
                      <Home
                        onOpenQuiz={() => setQuizOpen(true)}
                        recommendedShape={recommendedShape}
                      />
                    }
                  />
                  <Route
                    path="/catalog"
                    element={
                      <Catalog
                        recommendedShape={recommendedShape}
                        onClearRecommendedShape={() => setRecommendedShape('')}
                        onOpenQuiz={() => setQuizOpen(true)}
                      />
                    }
                  />
                  <Route path="/frame/:id" element={<FrameDetail />} />
                  <Route path="/book-checkup" element={<BookCheckup />} />
                  <Route path="/cart" element={<CartCheckout />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/profile" element={<CustomerProfile />} />
                  <Route path="/admin" element={<AdminDashboard />} />
                </Routes>
              </main>

              <footer className="border-t border-zinc-200 bg-zinc-100/80 py-8 text-center text-xs text-zinc-500 transition-colors duration-300 dark:border-white/10 dark:bg-[#070709]">
                <p className="font-display text-base font-bold tracking-wider text-zinc-800 dark:text-zinc-300">
                  FOCAL OPTICS STUDIO
                </p>
              </footer>

              <FaceShapeQuiz
                isOpen={quizOpen}
                onClose={() => setQuizOpen(false)}
                onSelectShape={(shape) => setRecommendedShape(shape)}
              />
            </div>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}