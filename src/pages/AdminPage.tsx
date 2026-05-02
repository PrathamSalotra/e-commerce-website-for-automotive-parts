import { useState } from 'react';
import { collection, addDoc, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Package, Plus, Trash2, RefreshCw } from 'lucide-react';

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
    name: "Mobil 1 Advanced Full Synthetic 5W-30",
    description: "Advanced full synthetic engine oil designed to keep your engine running like new by providing exceptional wear protection and cleaning power.",
    price: 34.99,
    category: "Fluids",
    brand: "Mobil 1",
    stock: 150,
    images: ["https://images.unsplash.com/photo-1598128558393-70ff21433be0?q=80&w=2670&auto=format&fit=crop"],
    specifications: { "Viscosity": "5W-30", "Volume": "5 Quarts", "Type": "Full Synthetic" },
    vehicleCompatibility: ["Universal"],
    rating: 4.9,
    reviewCount: 890
  },
  {
    name: "Bilstein B8 Performance Plus Shocks",
    description: "Performance shocks and struts designed to be paired with lowering springs for a firm, controlled ride.",
    price: 159.00,
    category: "Suspension",
    brand: "Bilstein",
    stock: 24,
    images: ["https://images.unsplash.com/photo-1616788473701-447558ec407a?q=80&w=2670&auto=format&fit=crop"],
    specifications: { "Type": "Monotube", "Finish": "Yellow Paint", "Series": "B8" },
    vehicleCompatibility: ["VW Golf GTI", "Audi A3", "Honda Accord"],
    rating: 4.8,
    reviewCount: 76
  },
  {
    name: "WeatherTech FloorLiner DigitalFit",
    description: "Laser-measured floor mats that accurately and completely line the interior carpet giving absolute interior protection.",
    price: 127.95,
    category: "Accessories",
    brand: "WeatherTech",
    stock: 60,
    images: ["https://images.unsplash.com/photo-1549399500-c44d172e9971?q=80&w=2670&auto=format&fit=crop"],
    specifications: { "Material": "TPE", "Color": "Black", "Warranty": "Lifetime" },
    vehicleCompatibility: ["Ford F-150", "Chevrolet Silverado", "Toyota Tacoma"],
    rating: 4.7,
    reviewCount: 1240
  },
  {
    name: "Optima RedTop High-Performance Battery",
    description: "Built to deliver a powerful burst of ignition power for a reliable start-up every time. 800 Cold Cranking Amps.",
    price: 249.99,
    category: "Batteries",
    brand: "Optima",
    stock: 15,
    images: ["https://images.unsplash.com/photo-1620932594411-e94acc8bb68b?q=80&w=2670&auto=format&fit=crop"],
    specifications: { "Voltage": "12V", "CCA": "800", "Type": "AGM" },
    vehicleCompatibility: ["Ford F-150", "Toyota Tundra", "Ram 1500"],
    rating: 4.9,
    reviewCount: 156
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
    name: "4K Dual Dash Cam System",
    description: "Ultra HD front and rear recording with night vision and parking monitor. Protect your vehicle with 360-degree awareness.",
    price: 189.99,
    category: "Electronics",
    brand: "Vantrue",
    stock: 35,
    images: ["https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=2670&auto=format&fit=crop"],
    specifications: { "Resolution": "4K UHD", "Sensor": "Sony Starvis", "WiFi": "Yes" },
    vehicleCompatibility: ["Universal"],
    rating: 4.7,
    reviewCount: 215
  },
  {
    name: "Professional Mechanics Socket Set",
    description: "150-piece chrome vanadium steel socket and wrench set. includes 1/4, 3/8, and 1/2 inch drives.",
    price: 149.95,
    category: "Tools",
    brand: "Craftsman",
    stock: 45,
    images: ["https://images.unsplash.com/photo-1581147036324-c17ac41dfa6c?q=80&w=2670&auto=format&fit=crop"],
    specifications: { "Pieces": "150", "Finish": "Polished Chrome", "Case": "Included" },
    vehicleCompatibility: ["Universal"],
    rating: 4.8,
    reviewCount: 95
  },
  {
    name: "K&N Cold Air Intake System",
    description: "Guaranteed to increase horsepower and torque. replace your restrictive factory air filter and intake housing.",
    price: 349.00,
    category: "Engine Parts",
    brand: "K&N",
    stock: 12,
    images: ["https://images.unsplash.com/photo-1597766353915-d41c88892837?q=80&w=2670&auto=format&fit=crop"],
    specifications: { "HP Gain": "+12 HP", "Filter": "Washable Cotton", "Tube Color": "Black" },
    vehicleCompatibility: ["Ford Mustang", "Chevrolet Camaro", "Dodge Challenger"],
    rating: 4.9,
    reviewCount: 128
  },
  {
    name: "LED Headlight Conversion Kit",
    description: "Brighter, whiter light with 6000K color temperature. Easy plug-and-play installation for most vehicles.",
    price: 129.99,
    category: "Lights",
    brand: "GlowPro",
    stock: 100,
    images: ["https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=2683&auto=format&fit=crop"],
    specifications: { "Brightness": "12000 Lumens", "Color": "6000K White", "Lifespan": "50,000 hrs" },
    vehicleCompatibility: ["Honda Civic", "Toyota Corolla", "Hyundai Elantra"],
    rating: 4.5,
    reviewCount: 89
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

export default function AdminPage() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Engine Parts',
    brand: '',
    stock: '',
    images: '',
  });

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus('Adding product...');
    try {
      await addDoc(collection(db, 'products'), {
        ...newProduct,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock),
        images: [newProduct.images],
        rating: 5,
        reviewCount: 0,
        specifications: {},
        vehicleCompatibility: ["Universal"]
      });
      setStatus('Product added successfully!');
      setNewProduct({ name: '', description: '', price: '', category: 'Engine Parts', brand: '', stock: '', images: '' });
    } catch (error) {
      console.error(error);
      setStatus('Error adding product.');
    } finally {
      setLoading(false);
    }
  };

  const seedData = async () => {
    setLoading(true);
    setStatus('Seeding items...');
    try {
      for (const product of SAMPLE_PRODUCTS) {
        await addDoc(collection(db, 'products'), product);
      }
      setStatus('Successfully seeded products!');
    } catch (error) {
      console.error(error);
      setStatus('Error seeding data.');
    } finally {
      setLoading(false);
    }
  };

  const clearData = async () => {
    if (!confirm('Are you sure you want to delete ALL products?')) return;
    setLoading(true);
    setStatus('Clearing...');
    try {
      const snapshot = await getDocs(collection(db, 'products'));
      const promises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(promises);
      setStatus('Successfully cleared products!');
    } catch (error) {
      console.error(error);
      setStatus('Error clearing data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-16">
      <div className="flex items-center gap-4 mb-12">
        <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center text-white">
          <Package className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-gray-900">ADMIN CONTROL</h1>
          <p className="text-gray-500 font-medium text-sm">Manage inventory and system state</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <h3 className="text-xl font-bold mb-6">Add New Product</h3>
          <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase">Product Name</label>
              <input required value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} type="text" className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-red-500 outline-none" placeholder="e.g. Carbon Fiber Intake" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase">Category</label>
              <select value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-red-500 outline-none">
                {['Engine Parts', 'Brake Pads', 'Batteries', 'Tires', 'Lights', 'Electronics', 'Tools', 'Suspension', 'Fluids', 'Accessories'].map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase">Brand</label>
              <input required value={newProduct.brand} onChange={e => setNewProduct({...newProduct, brand: e.target.value})} type="text" className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-red-500 outline-none" placeholder="e.g. Bosch" />
            </div>
            <div className="flex gap-4">
              <div className="flex-1 space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase">Price ($)</label>
                <input required value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} type="number" step="0.01" className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-red-500 outline-none" placeholder="99.99" />
              </div>
              <div className="flex-1 space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase">Stock</label>
                <input required value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} type="number" className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-red-500 outline-none" placeholder="50" />
              </div>
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase">Image URL</label>
              <input required value={newProduct.images} onChange={e => setNewProduct({...newProduct, images: e.target.value})} type="url" className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-red-500 outline-none" placeholder="https://..." />
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase">Description</label>
              <textarea required value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} rows={3} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-red-500 outline-none" placeholder="Describe the item details..." />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="md:col-span-2 bg-red-600 text-white py-4 rounded-xl font-bold hover:bg-red-700 transition-all disabled:opacity-50 active:scale-95 shadow-lg shadow-red-600/10"
            >
              Add Product to Catalog
            </button>
          </form>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <h3 className="text-xl font-bold mb-4">Quick Seed</h3>
            <p className="text-sm text-gray-500 mb-8">Populate 12+ performance parts instantly to build a rich showcase.</p>
            <button 
              onClick={seedData} 
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white py-4 rounded-xl font-bold hover:bg-black transition-all disabled:opacity-50"
            >
              <Plus className="w-5 h-5" /> Seed Products
            </button>
          </div>

          <div className="bg-red-50 p-8 rounded-3xl border border-red-100 shadow-sm">
            <h3 className="text-xl font-bold mb-4 text-red-600">Danger Zone</h3>
            <p className="text-sm text-red-500/70 mb-8">Permanently delete all catalog items. This action cannot be undone.</p>
            <button 
               onClick={clearData}
               disabled={loading}
               className="w-full flex items-center justify-center gap-2 bg-red-600 text-white py-4 rounded-xl font-bold hover:bg-red-700 transition-all disabled:opacity-50"
            >
              <Trash2 className="w-5 h-5" /> Wipe Catalog
            </button>
          </div>
        </div>
      </div>

      {status && (
        <div className="mt-8 p-4 bg-gray-900 text-white rounded-xl border border-gray-800 flex items-center gap-3 animate-slide-up">
          <RefreshCw className={`w-4 h-4 text-red-600 ${loading ? 'animate-spin' : ''}`} />
          <span className="text-xs font-black uppercase tracking-widest">{status}</span>
        </div>
      )}
    </div>
  );
}
