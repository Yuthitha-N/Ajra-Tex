import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Home, LayoutDashboard, Package, FileText, ShoppingBag } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 bg-dark-navy/80 backdrop-blur-md border-b border-white/10 px-6 py-4 flex items-center justify-between">
      <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-accent-cyan to-accent-blue bg-clip-text text-transparent">
        AJRA Tex
      </Link>

      <div className="flex items-center space-x-6">
        <Link to="/" className="flex items-center space-x-2 text-gray-300 hover:text-accent-cyan transition-colors">
          <Home size={20} />
          <span>Home</span>
        </Link>

        {user && user.role === 'user' && (
          <Link to="/products" className="flex items-center space-x-2 text-gray-300 hover:text-accent-cyan transition-colors">
            <ShoppingBag size={20} />
            <span>Products</span>
          </Link>
        )}

        {user && user.role === 'admin' && (
          <>
            <Link to="/admin/dashboard" className="flex items-center space-x-2 text-gray-300 hover:text-accent-cyan transition-colors">
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </Link>
            <Link to="/admin/inventory" className="flex items-center space-x-2 text-gray-300 hover:text-accent-cyan transition-colors">
              <Package size={20} />
              <span>Inventory</span>
            </Link>
            <Link to="/admin/reports" className="flex items-center space-x-2 text-gray-300 hover:text-accent-cyan transition-colors">
              <FileText size={20} />
              <span>Reports</span>
            </Link>
          </>
        )}

        {user ? (
          <button 
            onClick={logout}
            className="flex items-center space-x-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 px-4 py-2 rounded-lg transition-all"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        ) : (
          <div className="space-x-4">
            <Link to="/login" className="text-gray-300 hover:text-white transition-colors">Login</Link>
            <Link to="/signup" className="btn-cyan">Signup</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
