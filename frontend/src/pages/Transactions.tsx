import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Search, ArrowUpRight, ArrowDownRight, Receipt } from 'lucide-react';
import api from '../utils/api';

const Transactions = () => {
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchTransactions = async () => {
        try {
            const res = await api.get('/transactions');
            setTransactions(res.data);
        } catch (error) {
            console.error('Error fetching transactions:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    const handleDelete = async (id: number) => {
        if (!window.confirm('Delete this transaction?')) return;
        try {
            await api.delete(`/transactions/${id}`);
            setTransactions(transactions.filter(t => t.id !== id));
        } catch (error) {
            console.error('Error deleting transaction:', error);
        }
    };

    const filtered = transactions.filter(t =>
        t.merchant.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Transactions</h1>
                    <p className="text-gray-400">View and manage your financial history.</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input
                        type="text"
                        placeholder="Search merchant or category..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full md:w-64 bg-dark/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent-cyan"
                    />
                </div>
            </div>

            <div className="glass-panel overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/10 bg-white/5">
                                <th className="p-4 text-sm font-semibold text-gray-400 uppercase tracking-wider">Date</th>
                                <th className="p-4 text-sm font-semibold text-gray-400 uppercase tracking-wider">Merchant</th>
                                <th className="p-4 text-sm font-semibold text-gray-400 uppercase tracking-wider">Category</th>
                                <th className="p-4 text-sm font-semibold text-gray-400 uppercase tracking-wider">Amount</th>
                                <th className="p-4 text-sm font-semibold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-500">Loading transactions...</td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-16 text-center">
                                        <div className="flex flex-col items-center justify-center text-gray-500">
                                            <Receipt size={48} className="mb-4 opacity-50" />
                                            <p>No transactions found.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((trx, i) => (
                                    <motion.tr
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        key={trx.id}
                                        className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                    >
                                        <td className="p-4 text-gray-300">
                                            {new Date(trx.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </td>
                                        <td className="p-4 font-medium text-white">{trx.merchant}</td>
                                        <td className="p-4">
                                            <span className="px-3 py-1 bg-white/10 rounded-full text-xs text-gray-300">{trx.category}</span>
                                        </td>
                                        <td className={`p-4 font-semibold flex items-center ${trx.type === 'credit' ? 'text-green-400' : 'text-white'}`}>
                                            {trx.type === 'credit' ? <ArrowDownRight size={16} className="mr-1" /> : <ArrowUpRight size={16} className="mr-1 text-red-400" />}
                                            ₹{trx.amount.toLocaleString()}
                                        </td>
                                        <td className="p-4 text-right">
                                            <button
                                                onClick={() => handleDelete(trx.id)}
                                                className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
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

export default Transactions;
