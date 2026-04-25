import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Package, ShoppingBag, 
  Users, AlertCircle, CheckCircle, BarChart3, PieChart as PieChartIcon 
} from 'lucide-react';

import KPICard from '../../components/KPICard';
import ChartContainer from '../../components/charts/ChartContainer';
import { formatINR, formatNumericINR } from '../../utils/currency';

const COLORS = ['#00ffff', '#007bff', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const Dashboard = () => {
  const [kpis, setKpis] = useState({});
  const [productsReceived, setProductsReceived] = useState([]);
  const [defectiveVsGood, setDefectiveVsGood] = useState([]);
  const [monthlySupply, setMonthlySupply] = useState([]);
  const [yearlySales, setYearlySales] = useState([]);
  const [profitData, setProfitData] = useState([]);
  const [stockLevels, setStockLevels] = useState([]);
  const [dealerContribution, setDealerContribution] = useState([]);
  const [customerPurchase, setCustomerPurchase] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          kpiRes, prRes, dvgRes, msRes, ysRes, pRes, slRes, dcRes, cpRes
        ] = await Promise.all([
          axios.get('/api/dashboard/kpis'),
          axios.get('/api/dashboard/products-received'),
          axios.get('/api/dashboard/defective-vs-good'),
          axios.get('/api/dashboard/monthly-supply'),
          axios.get('/api/dashboard/yearly-sales'),
          axios.get('/api/dashboard/profit'),
          axios.get('/api/dashboard/stock-levels'),
          axios.get('/api/dashboard/dealer-contribution'),
          axios.get('/api/dashboard/customer-purchase'),
        ]);

        setKpis(kpiRes.data);
        setProductsReceived(prRes.data);
        setDefectiveVsGood(dvgRes.data);
        setMonthlySupply(msRes.data);
        
        // Format money data for charts
        setYearlySales(ysRes.data.map(item => ({ ...item, sales: formatNumericINR(item.sales) })));
        setProfitData(pRes.data.map(item => ({ ...item, profit: formatNumericINR(item.profit) })));
        
        setStockLevels(slRes.data);
        setDealerContribution(dcRes.data);
        setCustomerPurchase(cpRes.data.map(item => ({ ...item, total_spent: formatNumericINR(item.total_spent) })));

        // Alert Logic
        const stockAlerts = slRes.data
          .filter(p => (Number(p.stock_quantity) || 0) <= 10)
          .map(p => ({
            id: p.name,
            message: (Number(p.stock_quantity) || 0) === 0 
              ? `${p.name} is OUT OF STOCK!` 
              : `${p.name} stock is running low (${p.stock_quantity} left)`,
            type: (Number(p.stock_quantity) || 0) === 0 ? 'error' : 'warning'
          }));
        setAlerts(stockAlerts);

        setLoading(false);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="p-10 text-center text-gray-400">Loading Dashboard...</div>;

  return (
    <div className="p-8 space-y-8 bg-dark min-h-screen">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-accent-cyan to-accent-blue bg-clip-text text-transparent">
          Admin Dashboard
        </h1>
        <div className="text-gray-400 text-sm">Last 12 Months Analytics</div>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-3">
          {alerts.map((alert, i) => (
            <motion.div 
              key={i}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className={`p-4 rounded-lg flex items-center space-x-3 border ${
                alert.type === 'error' 
                ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'
              }`}
            >
              <AlertCircle size={20} />
              <span>{alert.message}</span>
            </motion.div>
          ))}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <KPICard title="Total Products Received" value={Number(kpis.total_received) || 0} icon={<Package />} color="#00ffff" />
        <KPICard title="Total Good Products" value={Number(kpis.total_good) || 0} icon={<CheckCircle />} color="#10b981" />
        <KPICard title="Total Defective" value={Number(kpis.total_defective) || 0} icon={<AlertCircle />} color="#ef4444" />
        <KPICard title="Total Sales" value={formatINR(kpis.total_sales)} icon={<ShoppingBag />} color="#007bff" />
        <KPICard title="Total Profit (5%)" value={formatINR(kpis.total_profit)} icon={<TrendingUp />} color="#8b5cf6" />
        <KPICard title="Current Inventory" value={Number(kpis.current_inventory) || 0} icon={<Layers />} color="#f59e0b" />
        <KPICard title="Total Dealers" value={Number(kpis.total_dealers) || 0} icon={<Users />} color="#00ffff" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartContainer title="Products Received by Product">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={productsReceived}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#001a35', border: 'none' }}
                cursor={{ fill: '#ffffff05' }}
              />
              <Bar dataKey="total_received" fill="#00ffff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="Defective vs Good Products">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={defectiveVsGood}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                <Cell fill="#ef4444" />
                <Cell fill="#10b981" />
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#001a35', border: 'none' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="Monthly Supply Trends">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlySupply}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#001a35', border: 'none' }} />
              <Line type="monotone" dataKey="total" stroke="#007bff" strokeWidth={3} dot={{ fill: '#007bff' }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="Yearly Sales (Monthly Breakdown)">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={yearlySales}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip 
                formatter={(value) => formatINR(value)}
                contentStyle={{ backgroundColor: '#001a35', border: 'none' }}
              />
              <Bar dataKey="sales" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="Profit Analytics">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={profitData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip 
                formatter={(value) => formatINR(value)}
                contentStyle={{ backgroundColor: '#001a35', border: 'none' }}
              />
              <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981' }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="Current Stock Levels">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={stockLevels}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis type="number" stroke="#94a3b8" />
              <YAxis dataKey="name" type="category" stroke="#94a3b8" width={100} />
              <Tooltip contentStyle={{ backgroundColor: '#001a35', border: 'none' }} />
              <Bar dataKey="stock_quantity" fill="#f59e0b" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="Dealer Contribution">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={dealerContribution}
                dataKey="contribution"
                nameKey="name"
                outerRadius={80}
                label
              >
                {dealerContribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#001a35', border: 'none' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="Customer Purchase Analytics">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={customerPurchase}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip 
                formatter={(value) => formatINR(value)}
                contentStyle={{ backgroundColor: '#001a35', border: 'none' }}
              />
              <Bar dataKey="total_spent" fill="#007bff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </div>
  );
};

// Helper for dynamic icons
const Layers = ({ size }) => <BarChart3 size={size} />;

export default Dashboard;
