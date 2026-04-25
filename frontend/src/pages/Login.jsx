import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(email, password);
    if (!result.success) {
      setError(result.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card w-full max-w-md p-10 space-y-8"
      >
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-accent-cyan">Login</h2>
          <p className="mt-2 text-gray-400">Welcome back to AJRA Tex</p>
        </div>

        {error && <div className="bg-red-500/10 text-red-400 p-3 rounded-lg text-center border border-red-500/20">{error}</div>}

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400">Email Address</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500 group-focus-within:text-accent-blue">
                <Mail size={18} />
              </div>
              <input
                type="email"
                required
                className="block w-full pl-10 pr-3 py-3 bg-dark border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-blue focus:border-transparent transition-all"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400">Password</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500 group-focus-within:text-accent-blue">
                <Lock size={18} />
              </div>
              <input
                type="password"
                required
                className="block w-full pl-10 pr-3 py-3 bg-dark border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-blue focus:border-transparent transition-all"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="w-full btn-primary py-4 text-lg">Sign In</button>
        </form>

        <p className="text-center text-gray-400">
          Don't have an account? <Link to="/signup" className="text-accent-cyan hover:underline">Sign up</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
