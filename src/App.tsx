import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ProductDetails from './pages/ProductDetails';
import CartPage from './pages/CartPage';
import CheckoutSuccess from './pages/CheckoutSuccess';
import AdminPage from './pages/AdminPage';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen bg-white">
            <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
            <main>
              <Routes>
                <Route path="/" element={<HomePage searchQuery={searchQuery} />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout/success" element={<CheckoutSuccess />} />
                <Route path="/admin" element={<AdminPage />} />
              </Routes>
            </main>
            <footer className="bg-gray-900 text-white py-12 mt-24">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                  <div className="col-span-1 md:col-span-2">
                    <h3 className="text-2xl font-black mb-4">AutoGear <span className="text-red-600">Pro</span></h3>
                    <p className="text-gray-400 max-w-sm mb-6">The world's leading destination for premium automotive performance parts and technical expertise.</p>
                    <div className="flex gap-4">
                      {/* Social Icons Placeholder */}
                      <div className="w-8 h-8 bg-white/10 rounded-full" />
                      <div className="w-8 h-8 bg-white/10 rounded-full" />
                      <div className="w-8 h-8 bg-white/10 rounded-full" />
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold mb-6 uppercase tracking-wider">Company</h4>
                    <ul className="space-y-4 text-gray-400 text-sm">
                      <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Stores</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Affiliates</a></li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold mb-6 uppercase tracking-wider">Support</h4>
                    <ul className="space-y-4 text-gray-400 text-sm">
                      <li><a href="#" className="hover:text-white transition-colors">Technical Help</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Shipping Info</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Returns & Refunds</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                    </ul>
                  </div>
                </div>
                <div className="pt-12 border-t border-white/10 text-center text-xs text-gray-500">
                  © {new Date().getFullYear()} AutoGear Pro Systems Inc. All rights reserved. Built for professional builders and enthusiasts.
                </div>
              </div>
            </footer>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}
