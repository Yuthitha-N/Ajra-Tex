import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { PlusCircle, Package, Users, Calendar, AlertCircle } from 'lucide-react';

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [formData, setFormData] = useState({
    product_id: '',
    dealer_id: '',
    quantity_received: '',
    defective_quantity: '0',
    entry_date: new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, dealerRes] = await Promise.all([
          axios.get('/api/products/all'),
          axios.get('/api/dashboard/dealers')
        ]);
        setProducts(prodRes.data);
        setDealers(dealerRes.data);
      } catch (err) {
        console.error('Error fetching inventory requirements:', err);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Client-side validation
    if (!formData.product_id || !formData.dealer_id || !formData.quantity_received) {
        setMessage({ type: 'error', text: 'Please fill in all required fields' });
        return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
          product_id: parseInt(formData.product_id),
          dealer_id: parseInt(formData.dealer_id),
          quantity_received: parseInt(formData.quantity_received),
          defective_quantity: parseInt(formData.defective_quantity || 0),
          entry_date: formData.entry_date
      };

      console.log("[Inventory] Submitting payload:", payload);
      await axios.post('/api/inventory/add', payload);
      setMessage({ type: 'success', text: 'Inventory entry added and stock updated successfully!' });
      
      // Reset form
      setFormData({
        product_id: '',
        dealer_id: '',
        quantity_received: '',
        defective_quantity: '0',
        entry_date: new Date().toISOString().split('T')[0]
      });
    } catch (err) {
      console.error("Inventory Submit Error:", err);
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to add inventory entry' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 bg-dark min-h-screen">
      <div className="flex items-center space-x-4 mb-8">
        <div className="p-3 bg-accent-blue/10 rounded-xl text-accent-blue">
          <PlusCircle size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-white">Add Inventory Entry</h1>
          <p className="text-gray-400">Stock updates automatically based on good quantity.</p>
        </div>
      </div>

      {message.text && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-lg text-center border ${
            message.type === 'success' 
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
            : 'bg-red-500/10 border-red-500/20 text-red-400'
          }`}
        >
          {message.text}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="glass-card p-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400 flex items-center space-x-2">
              <Package size={16} />
              <span>Select Product</span>
            </label>
            <select
              name="product_id"
              required
              className="block w-full px-4 py-3 bg-dark border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-blue transition-all cursor-pointer"
              value={formData.product_id}
              onChange={handleChange}
            >
              <option value="" disabled>Choose a product</option>
              {products.map(p => (
                <option key={p.product_id} value={p.product_id}>{p.product_name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400 flex items-center space-x-2">
              <Users size={16} />
              <span>Select Dealer</span>
            </label>
            <select
              name="dealer_id"
              required
              className="block w-full px-4 py-3 bg-dark border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-blue transition-all cursor-pointer"
              value={formData.dealer_id}
              onChange={handleChange}
            >
              <option value="" disabled>Choose a dealer</option>
              {dealers.map(d => (
                <option key={d.dealer_id} value={d.dealer_id}>{d.dealer_name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400">Quantity Received</label>
            <input
              type="number"
              name="quantity_received"
              required
              min="1"
              className="block w-full px-4 py-3 bg-dark border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-blue transition-all"
              placeholder="e.g. 100"
              value={formData.quantity_received}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400 flex items-center space-x-2">
              <AlertCircle size={16} className="text-red-400" />
              <span>Defective Quantity</span>
            </label>
            <input
              type="number"
              name="defective_quantity"
              required
              min="0"
              className="block w-full px-4 py-3 bg-dark border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-blue transition-all"
              placeholder="e.g. 5"
              value={formData.defective_quantity}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400 flex items-center space-x-2">
              <Calendar size={16} />
              <span>Entry Date</span>
            </label>
            <input
              type="date"
              name="entry_date"
              required
              className="block w-full px-4 py-3 bg-dark border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-blue transition-all"
              value={formData.entry_date}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="pt-4">
          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-4 text-lg btn-emerald flex items-center justify-center space-x-2 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {loading ? 'Processing...' : (
              <>
                <PlusCircle size={20} />
                <span>Add Inventory Entry</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Inventory;
