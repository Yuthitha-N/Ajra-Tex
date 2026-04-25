import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ShoppingBag, LayoutDashboard, CheckCircle, Package, Layers, Home as HomeIcon } from 'lucide-react';

import { formatINR } from '../utils/currency';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get('/api/products/all');
        // Get the first 8 products to showcase on the home page
        setProducts(res.data.slice(0, 8));
      } catch (err) {
        console.error('Error fetching showcase products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center text-center px-6">
        <div className="absolute inset-0 bg-gradient-to-b from-dark-navy/50 to-dark pointer-events-none"></div>
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-4xl"
        >
          <h1 className="text-6xl md:text-8xl font-extrabold mb-6 bg-gradient-to-r from-accent-cyan via-accent-blue to-accent-emerald bg-clip-text text-transparent">
            AJRA Tex
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 mb-10 leading-relaxed">
            Advanced Web-Based Analytics for Modern Textile Manufacturing. 
            Empowering data-driven decisions through real-time stock and sales insights.
          </p>
          <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-6">
            <Link to="/signup" className="btn-cyan px-10 py-4 text-lg">Get Started</Link>
            <Link to="/login" className="btn-primary px-10 py-4 text-lg">Login Now</Link>
          </div>
        </motion.div>
      </section>

      {/* About Section */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h2 className="text-4xl font-bold text-accent-cyan">About AJRA Tex</h2>
            <p className="text-gray-400 text-lg leading-relaxed">
              AJRA Tex is a leading provider of premium textile products, specializing in high-quality linens for home, kitchen, and dining. Our commitment to excellence and innovation drives us to deliver the best products to our customers.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 text-gray-300">
                <CheckCircle className="text-accent-emerald" />
                <span>Premium Quality</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-300">
                <CheckCircle className="text-accent-emerald" />
                <span>Innovative Designs</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-300">
                <CheckCircle className="text-accent-emerald" />
                <span>Real-time Analytics</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-300">
                <CheckCircle className="text-accent-emerald" />
                <span>Global Reach</span>
              </div>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass-card p-8 bg-accent-blue/5 border-accent-blue/20"
          >
            <div className="text-center space-y-4">
              <LayoutDashboard size={64} className="mx-auto text-accent-blue" />
              <h3 className="text-2xl font-bold">Analytics Power</h3>
              <p className="text-gray-400">
                Our advanced dashboard provides deep insights into inventory levels, sales performance, and dealer contributions, ensuring you stay ahead in the market.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Product Showcase */}
      <section className="py-20 px-6 bg-dark-navy/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Our Premium Products</h2>
            <p className="text-gray-400">Discover our wide range of textile essentials.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {loading ? (
              <div className="col-span-1 sm:col-span-2 lg:col-span-4 text-center text-gray-400">Loading showcase...</div>
            ) : products.length > 0 ? (
              products.map((product) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(0, 255, 255, 0.2)' }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3 }}
                  className="glass-card flex flex-col items-center text-center cursor-pointer group overflow-hidden p-0"
                >
                  <div className="w-full h-48 bg-dark-navy/40 mb-4 overflow-hidden relative">
                    <img 
                      src={product.image_url || 'https://images.unsplash.com/photo-1594913785162-e6785b423cb1?auto=format&fit=crop&w=500&q=80'} 
                      alt={product.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 pt-2">
                    <h3 className="text-xl font-bold mb-1 group-hover:text-accent-cyan transition-colors">{product.name}</h3>
                    
                    <p className="text-gray-400 text-sm line-clamp-2">{product.name}</p>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-1 sm:col-span-2 lg:col-span-4 text-center text-gray-400">No products available.</div>
            )}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-6 text-center max-w-4xl mx-auto">
        <h2 className="text-4xl font-bold mb-8">Contact Us</h2>
        <p className="text-gray-400 mb-12">
          Interested in our products or have any questions? Reach out to us today and our team will be happy to assist you.
        </p>
        <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-8">
          <div className="glass-card px-8 py-4">Email: mail@ajratex.com</div>
          <div className="glass-card px-8 py-4">Phone: 91-4324-235184</div>
        </div>
      </section>
    </div>
  );
};

export default Home;
