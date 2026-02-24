import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Activity, AlertTriangle, ArrowDown, ArrowUp, DollarSign, Target } from 'lucide-react';
import api from '../utils/api';

const COLORS = ['#00f2fe', '#4facfe', '#8e2de2', '#4a00e0', '#f43b47', '#453a94', '#00c6ff'];

const StatCard = ({ title, value, icon, color = 'text-accent-cyan', delay = 0 }: any) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.5 }}
        className="glass-panel p-6"
    >
        <div className="flex justify-between items-start">
            <div>
                <h3 className="text-gray-400 text-sm font-medium mb-1">{title}</h3>
                <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
            </div>
            <div className={`p-3 rounded-xl bg-white/5 ${color}`}>
                {icon}
            </div>
        </div>
    </motion.div>
);

const Dashboard = () => {
    const [stats, setStats] = useState<any>(null);
    const [charts, setCharts] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, chartsRes] = await Promise.all([
                    api.get('/dashboard/stats'),
                    api.get('/dashboard/charts')
                ]);
                setStats(statsRes.data);
                setCharts(chartsRes.data);
            } catch (error) {
                console.error('Error fetching dashboard data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="p-8 text-center text-gray-400 animate-pulse">Loading dashboard...</div>;

    const getHealthColor = (score: number) => {
        if (score >= 80) return 'text-green-400';
        if (score >= 50) return 'text-yellow-400';
        return 'text-red-400';
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Dashboard overview</h1>
                    <p className="text-gray-400">Your financial intelligence insights</p>
                </div>
            </div>

            {stats?.alerts?.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl flex items-start space-x-3 text-red-400 shadow-lg shadow-red-500/5"
                >
                    <AlertTriangle className="shrink-0 mt-0.5" size={20} />
                    <div>
                        <h4 className="font-semibold">Budget Alert</h4>
                        <p className="text-sm opacity-90">{stats.alerts[0]}</p>
                    </div>
                </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Balance" value={`₹${stats.balance.toLocaleString()}`} icon={<DollarSign size={24} />} delay={0} />
                <StatCard title="Monthly Expense" value={`₹${stats.currentMonthExpense.toLocaleString()}`} icon={<ArrowDown size={24} />} color="text-red-400" delay={0.1} />
                <StatCard title="Total Income" value={`₹${stats.totalIncome.toLocaleString()}`} icon={<ArrowUp size={24} />} color="text-green-400" delay={0.2} />
                <StatCard title="Health Score" value={`${stats.healthScore}/100`} icon={<Activity size={24} />} color={getHealthColor(stats.healthScore)} delay={0.3} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="glass-panel p-6 lg:col-span-2"
                >
                    <h3 className="text-lg font-semibold text-white mb-6 flex items-center"><Activity className="mr-2 text-accent-cyan" size={20} /> Expenses Timeline</h3>
                    <div className="h-72 w-full">
                        {charts?.lineChart?.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={charts.lineChart} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                                    <XAxis dataKey="date" stroke="#ffffff50" tick={{ fill: '#ffffff50', fontSize: 12 }} />
                                    <YAxis stroke="#ffffff50" tick={{ fill: '#ffffff50', fontSize: 12 }} tickFormatter={(value) => `₹${value}`} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#18181b', borderColor: '#ffffff10', borderRadius: '12px' }}
                                        itemStyle={{ color: '#00f2fe' }}
                                    />
                                    <Line type="monotone" dataKey="amount" stroke="#4facfe" strokeWidth={3} dot={{ r: 4, fill: '#00f2fe', strokeWidth: 0 }} activeDot={{ r: 6, fill: '#fff' }} />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-400">No timeline data available</div>
                        )}
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="glass-panel p-6 flex flex-col"
                >
                    <h3 className="text-lg font-semibold text-white mb-2 flex items-center"><Target className="mr-2 text-accent-cyan" size={20} /> Top Categories</h3>
                    <div className="flex-1 min-h-[250px] relative mt-4">
                        {charts?.pieChart?.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={charts.pieChart}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {charts.pieChart.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#18181b', borderColor: '#ffffff10', borderRadius: '12px' }}
                                        formatter={(value: number) => `₹${value.toLocaleString()}`}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-500">No category data</div>
                        )}

                        {/* Custom Legend */}
                        {charts?.pieChart?.length > 0 && (
                            <div className="mt-4 space-y-2">
                                {charts.pieChart.slice(0, 4).map((entry: any, index: number) => (
                                    <div key={index} className="flex items-center justify-between text-sm">
                                        <div className="flex items-center space-x-2">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                            <span className="text-gray-300">{entry.name}</span>
                                        </div>
                                        <span className="font-semibold text-white">₹{entry.value.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
