import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { ShoppingCart, Package, AlertCircle } from 'lucide-react';
import { formatINR } from '../../utils/currency';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchaseLoading, setPurchaseLoading] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const { user } = useAuth();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('/api/products/all');
      setProducts(res.data);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (product) => {
    const stock = Number(product.quantity) || 0;
    if (stock === 0) return;

    if (!user || !user.customer_id) {
      setMessage({ type: 'error', text: 'Customer profile not found. Please log in again.' });
      return;
    }
    
    setPurchaseLoading(product.product_id);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        product_id: product.product_id,
        customer_id: user.customer_id,
        quantity: 1,
        sale_date: new Date().toISOString().split('T')[0]
      };

      console.log("[Purchase] Processing for user:", user.username, "Customer ID:", user.customer_id);
      console.log("[Purchase] Sending payload:", payload);
      await axios.post('/api/products/purchase', payload);
      
      setMessage({ type: 'success', text: `Successfully purchased ${product.product_name}!` });
      fetchProducts(); // Refresh stock immediately
    } catch (err) {
      console.error("[Purchase] Error:", err);
      setMessage({ type: 'error', text: err.response?.data?.message || 'Purchase failed' });
    } finally {
      setPurchaseLoading(null);
    }
  };

  const getStockStatus = (stock) => {
    const s = Number(stock) || 0;
    if (s === 0) return { label: 'Out of Stock', color: 'text-red-400', bg: 'bg-red-500/10' };
    if (s <= 10) return { label: 'Low Stock', color: 'text-yellow-400', bg: 'bg-yellow-500/10' };
    return { label: 'In Stock', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
  };

  if (loading) return <div className="p-10 text-center text-gray-400">Loading Products...</div>;

  return (
    <div className="p-8 space-y-8 bg-dark min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-extrabold text-white">Our Collections</h1>
          <p className="text-gray-400 mt-2">Premium linens for your lifestyle.</p>
        </div>
      </div>

      {message.text && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-lg text-center border ${
            message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
          }`}
        >
          {message.text}
        </motion.div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {products.map((product) => {
          const status = getStockStatus(product.quantity);
          const stock = Number(product.quantity) || 0;

          return (
            <motion.div
              key={product.product_id}
              whileHover={{ y: -10 }}
              className="glass-card flex flex-col overflow-hidden group"
            >
              <div className="relative h-64 overflow-hidden">
                <img 
                  src={product.image_url || 'https://images.unsplash.com/photo-1594913785162-e6785b423cb1?auto=format&fit=crop&w=500&q=80'} 
                  alt={product.product_name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold ${status.bg} ${status.color} border border-white/10 backdrop-blur-md`}>
                  {status.label}
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col space-y-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-xl font-bold text-white group-hover:text-accent-cyan transition-colors">{product.product_name}</h3>
                  <span className="text-2xl font-black text-accent-blue">{formatINR(product.unit_price)}</span>
                </div>
                
                <p className="text-gray-400 text-sm flex-1 leading-relaxed">
                  {product.category || 'Premium product collection'}
                </p>

                <div className="pt-4 flex items-center justify-between border-t border-white/5">
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <Package size={14} />
                    <span>{stock} available</span>
                  </div>
                  
                  <button 
                    onClick={() => handlePurchase(product)}
                    disabled={stock === 0 || purchaseLoading === product.product_id}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-xl transition-all duration-300 font-bold ${
                      stock === 0 
                      ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                      : 'bg-accent-blue hover:bg-accent-blue/80 text-white shadow-lg shadow-accent-blue/20 hover:shadow-accent-blue/40'
                    }`}
                  >
                    {purchaseLoading === product.product_id ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <ShoppingCart size={18} />
                        <span>Purchase</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Products;
