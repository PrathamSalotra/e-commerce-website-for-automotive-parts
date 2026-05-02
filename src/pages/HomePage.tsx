import { useEffect, useState } from 'react';
import { collection, query, getDocs, limit, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { ChevronRight, Filter, Search, Zap } from 'lucide-react';
import { motion } from 'motion/react';

const CATEGORIES = ['Brake Pads', 'Batteries', 'Tires', 'Engine Parts', 'Lights', 'Electronics', 'Tools'];

export default function HomePage({ searchQuery }: { searchQuery: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [seeding, setSeeding] = useState(false);

  const seedSampleData = async () => {
    setSeeding(true);
    try {
      const SAMPLE_PRODUCTS = [
        {
          name: "Performance Carbon Brake Pads",
          description: "High-performance ceramic brake pads for superior stopping power and low dust generation. Ideal for street and performance driving.",
          price: 89.99,
          category: "Brake Pads",
          brand: "StopTech",
          stock: 50,
          images: ["https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=2670&auto=format&fit=crop"],
          specifications: { "Material": "Ceramic", "Warranty": "2 Years", "Position": "Front" },
          vehicleCompatibility: ["BMW M3", "Audi S4", "Mercedes C63"],
          rating: 4.8,
          reviewCount: 42
        },
        {
          name: "NGK Iridium IX Spark Plugs",
          description: "Designed specifically for the performance enthusiast. Iridium IX offers extreme ignitability and improved throttle response.",
          price: 45.50,
          category: "Engine Parts",
          brand: "NGK",
          stock: 200,
          images: ["https://images.unsplash.com/photo-1635773107348-ac1433615469?q=80&w=2670&auto=format&fit=crop"],
          specifications: { "Material": "Iridium", "Quantity": "Pack of 4", "Gap": "0.044 inches" },
          vehicleCompatibility: ["Honda Civic", "Toyota Corolla", "Subaru WRX"],
          rating: 4.9,
          reviewCount: 520
        },
        {
          name: "Michelin Pilot Sport 4S",
          description: "The benchmark for high-performance street tires. Exceptional grip in both wet and dry conditions.",
          price: 320.00,
          category: "Tires",
          brand: "Michelin",
          stock: 24,
          images: ["https://images.unsplash.com/photo-1581412344242-6e27b10214a1?q=80&w=2672&auto=format&fit=crop"],
          specifications: { "Size": "245/35ZR19", "Load Index": "93", "Speed Rating": "Y" },
          vehicleCompatibility: ["Porsche 911", "Chevrolet Corvette", "Nissan GT-R"],
          rating: 5.0,
          reviewCount: 380
        },
        {
            name: "Wireless Apple CarPlay Head Unit",
            description: "7-inch HD touchscreen with wireless CarPlay and Android Auto. Upgrade your dashboard with modern connectivity.",
            price: 399.99,
            category: "Electronics",
            brand: "Pioneer",
            stock: 20,
            images: ["https://images.unsplash.com/photo-1598128558393-70ff21433be0?q=80&w=2670&auto=format&fit=crop"],
            specifications: { "Screen Size": "7 Inch", "Bluetooth": "5.0", "Output": "50W x 4" },
            vehicleCompatibility: ["Double-DIN compatible vehicles"],
            rating: 4.6,
            reviewCount: 64
        }
      ];

      const promises = SAMPLE_PRODUCTS.map(p => addDoc(collection(db, 'products'), p));
      await Promise.all(promises);
      // Refresh will be triggered by the re-render or effect
      window.location.reload(); 
    } catch (error) {
      console.error("Error seeding:", error);
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        let q = activeCategory === 'All' 
          ? query(collection(db, 'products'), limit(50))
          : query(collection(db, 'products'), where('category', '==', activeCategory), limit(50));
        
        const snapshot = await getDocs(q);
        let items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        
        if (searchQuery) {
          const lowered = searchQuery.toLowerCase();
          items = items.filter(p => 
            p.name.toLowerCase().includes(lowered) || 
            p.description.toLowerCase().includes(lowered) ||
            p.brand.toLowerCase().includes(lowered)
          );
        }
        
        setProducts(items);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [activeCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Hero Section */}
      <section className="relative bg-gray-900 h-[500px] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?q=80&w=2672&auto=format&fit=crop" 
            alt="Auto parts background" 
            className="w-full h-full object-cover opacity-30"
          />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-xl"
          >
            <span className="inline-flex items-center gap-2 bg-red-600/20 text-red-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
              <Zap className="w-3 h-3 fill-red-400" /> Season Sale: Up to 40% Off
            </span>
            <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tighter mb-6 leading-[0.9]">
              FIND THE <br/><span className="text-red-600 text-shadow-glow">RIGHT PART</span> <br/>EVERY TIME.
            </h1>
            <p className="text-lg text-gray-400 mb-8 max-w-md">
              Over 1,000,000 premium automotive parts and accessories for every make and model. Guaranteed compatibility.
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="bg-red-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-red-700 transition-all flex items-center gap-2 group">
                Shop Catalog <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-4 rounded-xl font-bold hover:bg-white/20 transition-all">
                Search by Vehicle
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="w-full md:w-64 flex-shrink-0">
            <div className="sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Filter className="w-5 h-5" /> Filters
                </h2>
                <button className="text-xs text-red-600 font-bold hover:underline">Clear All</button>
              </div>

              <div className="space-y-8">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Categories</h3>
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={() => setActiveCategory('All')}
                      className={`text-left px-3 py-2 rounded-lg text-sm transition-all ${activeCategory === 'All' ? 'bg-red-600 text-white font-bold' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                      All Parts
                    </button>
                    {CATEGORIES.map(cat => (
                      <button 
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`text-left px-3 py-2 rounded-lg text-sm transition-all ${activeCategory === cat ? 'bg-red-600 text-white font-bold' : 'text-gray-600 hover:bg-gray-100'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-900 rounded-2xl p-6 text-white overflow-hidden relative group">
                  <div className="relative z-10">
                    <h4 className="font-bold mb-2">Need Expert Help?</h4>
                    <p className="text-xs text-gray-400 mb-4">Our mechanics are available 24/7 for consultation.</p>
                    <button className="text-xs font-bold text-red-500 bg-white px-4 py-2 rounded-lg hover:bg-red-50 transition-colors">Start Live Chat</button>
                  </div>
                  <Filter className="absolute -bottom-4 -right-4 w-24 h-24 text-white/5 rotate-12 group-hover:rotate-0 transition-transform duration-700" />
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <main className="flex-1">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight">{activeCategory === 'All' ? 'Latest Arrivals' : activeCategory}</h2>
                <p className="text-sm text-gray-500">Showing {products.length} superior performance parts</p>
              </div>
              <div className="flex items-center gap-4 text-sm font-medium">
                <span className="text-gray-400">Sort by:</span>
                <select className="bg-transparent border-none focus:ring-0 cursor-pointer font-bold text-gray-900">
                  <option>Featured</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Best Selling</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
                    <div className="aspect-square bg-gray-100 rounded-xl mb-4" />
                    <div className="h-4 bg-gray-100 rounded w-2/3 mb-2" />
                    <div className="h-3 bg-gray-100 rounded w-full mb-6" />
                    <div className="flex justify-between">
                      <div className="h-6 bg-gray-100 rounded w-1/4" />
                      <div className="h-8 bg-gray-100 rounded w-8" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {products.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-gray-100">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                  <Search className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-500 mb-8 max-w-xs mx-auto">The catalog is currently empty. Would you like to populate it with professional sample products and images?</p>
                <div className="flex flex-col items-center gap-4">
                  <button 
                    onClick={seedSampleData}
                    disabled={seeding}
                    className="bg-red-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-600/20 disabled:opacity-50"
                  >
                    {seeding ? 'Seeding Catalog...' : 'Seed Sample Catalog'}
                  </button>
                  <button 
                    onClick={() => setActiveCategory('All')}
                    className="text-gray-400 text-sm font-bold hover:text-gray-600 underline underline-offset-4"
                  >
                    View All Categories
                  </button>
                </div>
              </div>
            )}

            {/* Newsletter */}
            {!loading && (
              <div className="mt-16 bg-red-600 rounded-3xl p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden relative">
                <div className="relative z-10 max-w-lg">
                  <h3 className="text-3xl font-black mb-4">JOIN THE PIT CREW</h3>
                  <p className="text-red-100 font-medium">Get exclusive deals, maintenance tips, and first access to new arrivals directly in your inbox.</p>
                </div>
                <div className="relative z-10 w-full md:w-auto">
                  <form className="flex gap-2">
                    <input type="email" placeholder="Enter your email" className="bg-white px-6 py-4 rounded-xl text-gray-900 focus:outline-none w-full md:w-64" />
                    <button type="submit" className="bg-gray-900 text-white px-8 py-4 rounded-xl font-bold hover:bg-black transition-all">Subscribe</button>
                  </form>
                </div>
                <Zap className="absolute -top-12 -right-12 w-64 h-64 text-red-500 rotate-12 opacity-50" />
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
