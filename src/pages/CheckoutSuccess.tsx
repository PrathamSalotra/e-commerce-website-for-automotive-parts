import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { CheckCircle2, ArrowRight, Package, Download } from 'lucide-react';
import { motion } from 'motion/react';

export default function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const { clearCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (sessionId) {
      clearCart();
    }
  }, [sessionId, clearCart]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-24 text-center">
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
      >
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8 text-green-600">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">ORDER CONFIRMED</h1>
        <p className="text-gray-500 mb-12 text-lg">Thank you for your purchase. Your parts are being prepped for shipment. Order id: <span className="font-bold text-gray-900">#{sessionId?.slice(-8).toUpperCase()}</span></p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm text-left">
            <Package className="w-8 h-8 text-red-600 mb-4" />
            <h3 className="font-black text-gray-900 mb-2">TRACKING</h3>
            <p className="text-sm text-gray-500 mb-4">You'll receive an email with tracking information once your order ships.</p>
            <button className="text-sm font-bold text-red-600 hover:underline">View Tracking Details</button>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm text-left">
            <Download className="w-8 h-8 text-red-600 mb-4" />
            <h3 className="font-black text-gray-900 mb-2">INVOICE</h3>
            <p className="text-sm text-gray-500 mb-4">A digital receipt has been sent to your email. You can also download it here.</p>
            <button className="text-sm font-bold text-red-600 hover:underline">Download PDF</button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => navigate('/')} 
            className="bg-gray-900 text-white px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all"
          >
            Continue Shopping
          </button>
          <button 
            onClick={() => navigate('/profile')} 
            className="bg-white border border-gray-200 text-gray-900 px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all"
          >
            View Order History <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
