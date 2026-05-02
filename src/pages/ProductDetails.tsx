import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product, Review } from '../types';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../lib/utils';
import { ShoppingCart, Star, Shield, Truck, RotateCcw, ChevronLeft, Minus, Plus } from 'lucide-react';
import { motion } from 'motion/react';

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      setLoading(true);
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
        }

        const reviewsRef = collection(db, 'products', id, 'reviews');
        const reviewsSnap = await getDocs(reviewsRef);
        setReviews(reviewsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));
      } catch (error) {
        console.error("Error fetching product data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-24 animate-pulse">
      <div className="flex flex-col md:flex-row gap-12">
        <div className="flex-1 aspect-square bg-gray-100 rounded-3xl" />
        <div className="flex-1 space-y-6">
          <div className="h-10 bg-gray-100 rounded w-2/3" />
          <div className="h-6 bg-gray-100 rounded w-1/4" />
          <div className="h-24 bg-gray-100 rounded w-full" />
          <div className="h-12 bg-gray-100 rounded w-1/3" />
        </div>
      </div>
    </div>;
  }

  if (!product) {
    return <div className="max-w-7xl mx-auto px-4 py-24 text-center">
      <h2 className="text-2xl font-bold">Product not found</h2>
      <Link to="/" className="text-red-600 font-bold hover:underline">Back to catalog</Link>
    </div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-red-600 mb-8 transition-colors">
        <ChevronLeft className="w-4 h-4" /> Back to Catalog
      </Link>

      <div className="flex flex-col md:flex-row gap-16">
        {/* Product Images */}
        <div className="flex-1">
          <div className="aspect-square bg-white rounded-3xl p-12 border border-gray-100 shadow-sm mb-6 flex items-center justify-center overflow-hidden">
            <motion.img 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              src={product.images?.[0] || 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?q=80&w=2672&auto=format&fit=crop'} 
              alt={product.name} 
              className="max-h-full max-w-full object-contain"
            />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {product.images?.map((img, i) => (
              <div key={i} className="aspect-square bg-white rounded-xl p-3 border border-gray-100 cursor-pointer hover:border-red-500 transition-colors">
                <img src={img} alt={`${product.name} ${i}`} className="w-full h-full object-contain" />
              </div>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex-1">
          <div className="mb-8">
            <span className="text-sm font-black text-red-600 uppercase tracking-widest mb-2 block">{product.brand}</span>
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight mb-4 tracking-tight">{product.name}</h1>
            
            <div className="flex items-center gap-4">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-5 h-5 ${i < Math.floor(product.rating || 4.5) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                ))}
              </div>
              <span className="text-sm font-bold text-gray-400">{reviews.length || 12} Verified Reviews</span>
              {product.stock > 0 ? (
                <span className="text-xs font-bold text-green-600 bg-green-50 px-2.5 py-1 rounded-full uppercase">In Stock</span>
              ) : (
                <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-full uppercase">Out of Stock</span>
              )}
            </div>
          </div>

          <div className="text-3xl font-black text-gray-900 mb-8">{formatCurrency(product.price)}</div>

          <div className="prose prose-sm text-gray-500 mb-10 max-w-none">
            <p className="text-lg leading-relaxed">{product.description}</p>
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-10">
            <div className="flex items-center gap-2 bg-gray-100 rounded-2xl p-2 w-full sm:w-auto justify-between sm:justify-start">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-3 hover:bg-white rounded-xl transition-all shadow-sm active:scale-95"
              >
                <Minus className="w-5 h-5" />
              </button>
              <span className="w-12 text-center font-black text-xl">{quantity}</span>
              <button 
                onClick={() => setQuantity(quantity + 1)}
                className="p-3 hover:bg-white rounded-xl transition-all shadow-sm active:scale-95"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <button 
              onClick={() => addToCart(product, quantity)}
              className="w-full sm:flex-1 bg-red-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-red-700 transition-all flex items-center justify-center gap-3 active:scale-95 shadow-lg shadow-red-600/20"
            >
              <ShoppingCart className="w-6 h-6" /> ADD TO CART
            </button>
          </div>

          {/* Value Props */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-10 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-gray-900 uppercase">Fast Shipping</p>
                <p className="text-[10px] text-gray-400">Ships within 24h</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-gray-900 uppercase">2 Year Warranty</p>
                <p className="text-[10px] text-gray-400">Manufacturer coverage</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-gray-900 uppercase">Easy Returns</p>
                <p className="text-[10px] text-gray-400">30-day window</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications & Reviews */}
      <div className="mt-24">
        <div className="border-b border-gray-100 flex gap-8 mb-12">
          <button className="px-4 py-4 text-sm font-black text-red-600 border-b-2 border-red-600 uppercase tracking-widest">Specifications</button>
          <button className="px-4 py-4 text-sm font-black text-gray-400 hover:text-gray-900 uppercase tracking-widest">Compatibility</button>
          <button className="px-4 py-4 text-sm font-black text-gray-400 hover:text-gray-900 uppercase tracking-widest">Reviews ({reviews.length})</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h3 className="text-2xl font-black text-gray-900 mb-6">TECHNICAL SPECS</h3>
            <div className="space-y-4">
              {Object.entries(product.specifications || { 
                "Material": "Carbon Fiber / Ceramic",
                "Weight": "4.5 lbs",
                "Fitment": "OEM Performance Upgrade",
                "Finish": "Zinc Plated High Definition",
                "Manufacturer": "AutoGear Pro Systems"
              }).map(([key, val]) => (
                <div key={key} className="flex justify-between py-4 border-b border-gray-50">
                  <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">{key}</span>
                  <span className="text-sm font-bold text-gray-900">{val as string}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-gray-50 rounded-3xl p-8">
            <h3 className="text-2xl font-black text-gray-900 mb-6">COMPATIBILITY</h3>
            <p className="text-sm text-gray-500 mb-8 italic">Guaranteed fit for the following high-performance vehicles:</p>
            <div className="flex flex-wrap gap-2">
              {product.vehicleCompatibility?.map(v => (
                <span key={v} className="bg-white px-4 py-2 rounded-xl text-xs font-bold text-gray-600 border border-gray-100">{v}</span>
              )) || (
                <span className="bg-white px-4 py-2 rounded-xl text-xs font-bold text-gray-600 border border-gray-100">Universal Fitment</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
