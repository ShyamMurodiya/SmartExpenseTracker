import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Bell, Shield, Target } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const Settings = () => {
    const { user, refreshUser } = useAuth();
    const [budget, setBudget] = useState(user?.budget?.toString() || '0');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleSaveBudget = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        try {
            await api.put('/auth/budget', { budget: parseFloat(budget) });
            await refreshUser();
            setMessage('Budget updated successfully.');
        } catch (error) {
            setMessage('Failed to update budget.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
                <p className="text-gray-400">Manage your budgeting rules and account preferences.</p>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel p-6"
            >
                <div className="flex items-center space-x-3 mb-6 border-b border-white/10 pb-4">
                    <Target className="text-accent-cyan" size={24} />
                    <h2 className="text-xl font-semibold text-white">Monthly Budget Limits</h2>
                </div>

                <form onSubmit={handleSaveBudget} className="space-y-4 max-w-md">
                    <p className="text-sm text-gray-400 mb-4">Set a monthly budget to receive intelligent alerts when your expenses exceed 80% of your limit.</p>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Monthly Budget Limit (₹)</label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₹</span>
                            <input
                                type="number"
                                min="0"
                                step="100"
                                value={budget}
                                onChange={(e) => setBudget(e.target.value)}
                                className="w-full bg-dark/50 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent-cyan"
                            />
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-colors flex items-center"
                        >
                            {loading ? <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></div> : <Save size={18} className="mr-2" />}
                            Save Changes
                        </button>
                    </div>

                    {message && (
                        <p className={`mt-4 text-sm ${message.includes('success') ? 'text-green-400' : 'text-red-400'}`}>
                            {message}
                        </p>
                    )}
                </form>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-panel p-6 opacity-70"
            >
                <div className="flex items-center space-x-3 mb-6 border-b border-white/10 pb-4">
                    <Bell className="text-accent-purple" size={24} />
                    <h2 className="text-xl font-semibold text-white">Notifications</h2>
                </div>
                <p className="text-sm text-gray-400">Push notifications and email alerts will be available in V2.</p>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-panel p-6 opacity-70"
            >
                <div className="flex items-center space-x-3 mb-6 border-b border-white/10 pb-4">
                    <Shield className="text-gray-400" size={24} />
                    <h2 className="text-xl font-semibold text-white">Security & Privacy</h2>
                </div>
                <p className="text-sm text-gray-400 mb-2">Account email: <span className="text-white">{user?.email}</span></p>
                <p className="text-sm text-gray-500">Your SMS data is parsed locally and stored securely using our state-of-the-art hackathon backend.</p>
            </motion.div>
        </div>
    );
};

export default Settings;
