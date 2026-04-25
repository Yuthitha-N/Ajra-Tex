import React from 'react';
import { motion } from 'framer-motion';

const KPICard = ({ title, value, icon, color }) => {
  return (
    <motion.div 
      whileHover={{ scale: 1.02, boxShadow: `0 0 20px ${color}33` }}
      className="glass-card p-6 flex items-center justify-between border-l-4"
      style={{ borderLeftColor: color }}
    >
      <div>
        <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-1">{title}</p>
        <h3 className="text-3xl font-bold">{value}</h3>
      </div>
      <div className="p-3 rounded-full bg-white/5" style={{ color: color }}>
        {React.cloneElement(icon, { size: 32 })}
      </div>
    </motion.div>
  );
};

export default KPICard;
