import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../lib/utils';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { stripePromise } from '../lib/stripe';
import { motion } from 'motion/react';

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, cartTotal } = useCart();
  const { user, signIn } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();

  const handleCheckout = async () => {
    if (!user) {
      signIn();
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(item => ({
            name: item.product?.name,
            price: item.product?.price,
            quantity: item.quantity,
            images: item.product?.images,
          })),
          userId: user.uid,
        }),
      });

      const session = await response.json();
      if (session.error) throw new Error(session.error);

      const stripe = await stripePromise;
      if (stripe) {
        const { error } = await stripe.redirectToCheckout({ sessionId: session.id });
        if (error) throw error;
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Checkout failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
          <ShoppingBag className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-black text-gray-900 mb-4">YOUR CART IS EMPTY</h2>
        <p className="text-gray-500 mb-8 max-w-sm mx-auto">Looks like you haven't added any performance parts to your build yet.</p>
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 bg-red-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-red-700 transition-all"
        >
          Browse Parts <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-4xl font-black text-gray-900 mb-12 tracking-tight">SHOPPING CART</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6">
          {items.map((item) => (
            <motion.div 
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              key={item.productId} 
              className="flex gap-6 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm"
            >
              <div className="w-24 h-24 sm:w-32 sm:h-32 bg-gray-50 rounded-2xl flex-shrink-0 p-4">
                <img 
                  src={item.product?.images?.[0] || 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?q=80&w=2672&auto=format&fit=crop'} 
                  alt={item.product?.name} 
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex-1 flex flex-col justify-between">
                <div className="flex justify-between gap-4">
                  <div>
                    <Link to={`/product/${item.productId}`} className="text-lg font-bold text-gray-900 hover:text-red-600 transition-colors">
                      {item.product?.name}
                    </Link>
                    <p className="text-sm text-gray-500 font-medium">{item.product?.category}</p>
                  </div>
                  <p className="text-xl font-black text-gray-900">{formatCurrency((item.product?.price || 0) * item.quantity)}</p>
                </div>

                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                    <button 
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="p-1.5 hover:bg-white rounded-lg transition-all"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="p-1.5 hover:bg-white rounded-lg transition-all"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button 
                    onClick={() => removeFromCart(item.productId)}
                    className="flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" /> <span>Remove</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white p-8 rounded-3xl border border-gray-100 shadow-xl">
            <h2 className="text-xl font-black text-gray-900 mb-6 uppercase tracking-wider">Order Summary</h2>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-bold text-gray-900">{formatCurrency(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="font-bold text-green-600 italic">Calculated at checkout</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax</span>
                <span className="font-bold text-gray-900">{formatCurrency(cartTotal * 0.08)}</span>
              </div>
              <div className="h-px bg-gray-100 my-4" />
              <div className="flex justify-between text-xl font-black text-gray-900">
                <span>Total</span>
                <span>{formatCurrency(cartTotal * 1.08)}</span>
              </div>
            </div>

            <button 
              onClick={handleCheckout}
              disabled={isProcessing}
              className="w-full bg-red-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-red-700 transition-all flex items-center justify-center gap-2 mb-6 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {isProcessing ? 'Processing...' : (
                <>CHECKOUT <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>

            <div className="space-y-4">
              <div className="flex gap-3 text-xs text-gray-500">
                <ShieldCheck className="w-5 h-5 text-green-500 flex-shrink-0" />
                <p>Secure SSL Encrypted Payment through Stripe. Your data is protected.</p>
              </div>
              <div className="flex gap-3 text-xs text-gray-500">
                <Truck className="w-5 h-5 text-gray-900 flex-shrink-0" />
                <p>Free standard shipping on orders over $500. Same day shipping before 4PM EST.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
