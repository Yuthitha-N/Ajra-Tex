import React from 'react';
import { motion } from 'framer-motion';

const ChartContainer = ({ title, children }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 min-h-[400px]"
    >
      <h3 className="text-xl font-bold mb-8 text-gray-200">{title}</h3>
      <div className="w-full h-[300px]">
        {children}
      </div>
    </motion.div>
  );
};

export default ChartContainer;
