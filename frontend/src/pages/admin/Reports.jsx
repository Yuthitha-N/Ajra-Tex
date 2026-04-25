import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  FileText, Download, Filter, Calendar, 
  Package, DollarSign, TrendingUp 
} from 'lucide-react';
import { formatINR } from '../../utils/currency';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({
    date: '',
    month: '',
    year: '',
    product_id: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchReports();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('/api/products/all');
      setProducts(res.data);
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
      });
      const res = await axios.get(`/api/reports/all?${params.toString()}`);
      setReports(res.data);
    } catch (err) {
      console.error('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const applyFilters = (e) => {
    e.preventDefault();
    fetchReports();
  };

  const exportData = async (type) => {
    try {
      const response = await axios.get(`/api/reports/export/${type}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `reports.${type}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(`Error exporting ${type}:`, err);
    }
  };

  return (
    <div className="p-8 space-y-8 bg-dark min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-white flex items-center space-x-3">
            <FileText className="text-accent-blue" />
            <span>Sales Reports</span>
          </h1>
          <p className="text-gray-400 mt-2">Comprehensive data analysis and export module.</p>
        </div>
        <div className="flex space-x-4">
          <button 
            onClick={() => exportData('csv')}
            className="flex items-center space-x-2 bg-accent-blue/10 text-accent-blue border border-accent-blue/20 px-6 py-3 rounded-xl hover:bg-accent-blue/20 transition-all"
          >
            <Download size={20} />
            <span>Export CSV</span>
          </button>
          <button 
            onClick={() => exportData('pdf')}
            className="flex items-center space-x-2 bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20 px-6 py-3 rounded-xl hover:bg-accent-cyan/20 transition-all"
          >
            <Download size={20} />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-6 flex flex-wrap gap-6 items-end">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-400 flex items-center space-x-2">
            <Calendar size={16} />
            <span>Date</span>
          </label>
          <input 
            type="date" 
            name="date"
            className="bg-dark border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent-blue outline-none"
            value={filters.date}
            onChange={handleFilterChange}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-400 flex items-center space-x-2">
            <Calendar size={16} />
            <span>Month</span>
          </label>
          <select 
            name="month"
            className="bg-dark border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent-blue outline-none cursor-pointer"
            value={filters.month}
            onChange={handleFilterChange}
          >
            <option value="">All Months</option>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-400 flex items-center space-x-2">
            <Package size={16} />
            <span>Product</span>
          </label>
          <select 
            name="product_id"
            className="bg-dark border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent-blue outline-none cursor-pointer"
            value={filters.product_id}
            onChange={handleFilterChange}
          >
            <option value="">All Products</option>
            {products.map(p => (
              <option key={p.product_id} value={p.product_id}>{p.product_name}</option>
            ))}
          </select>
        </div>
        <button 
          onClick={fetchReports}
          className="btn-primary px-8 py-2 flex items-center space-x-2"
        >
          <Filter size={20} />
          <span>Apply Filters</span>
        </button>
      </div>

      {/* Reports Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-dark-navy/50 border-b border-white/10">
                <th className="px-6 py-4 font-bold text-gray-300">Customer</th>
                <th className="px-6 py-4 font-bold text-gray-300">Product</th>
                <th className="px-6 py-4 font-bold text-gray-300">Quantity</th>
                <th className="px-6 py-4 font-bold text-gray-300">Date</th>
                <th className="px-6 py-4 font-bold text-gray-300">Revenue</th>
                <th className="px-6 py-4 font-bold text-gray-300 text-right">Profit (5%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">Loading reports...</td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">No reports found for the selected criteria.</td>
                </tr>
              ) : (
                reports.map((report) => (
                  <motion.tr 
                    key={report.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-white/5 transition-colors group"
                  >
                    <td className="px-6 py-4 font-medium">{report.customer}</td>
                    <td className="px-6 py-4">
                      <span className="flex items-center space-x-2">
                        <Package size={16} className="text-gray-500" />
                        <span>{report.product}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4">{report.quantity}</td>
                    <td className="px-6 py-4 text-gray-400">
                      <span className="flex items-center space-x-2">
                        <Calendar size={16} />
                        <span>{new Date(report.date).toLocaleDateString()}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center space-x-1 text-accent-blue font-bold">
                        {formatINR(report.revenue)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="flex items-center justify-end space-x-1 text-accent-emerald font-bold">
                        {formatINR(report.profit)}
                      </span>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
