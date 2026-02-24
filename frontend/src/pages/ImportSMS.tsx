import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, MessageSquare, CheckCircle, AlertTriangle } from 'lucide-react';
import api from '../utils/api';

const ImportSMS = () => {
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');

    const handleTextSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;

        setLoading(true);
        setError('');
        setResult(null);

        try {
            const res = await api.post('/transactions/parse', { text });
            setResult(res.data);
            setText(''); // clear text on success
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error parsing SMS');
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (evt) => {
                if (evt.target?.result) {
                    setText(evt.target.result as string);
                }
            };
            reader.readAsText(file);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Import Transactions</h1>
                <p className="text-gray-400">Paste your bank SMS messages or upload a text file with SMS logs.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-panel p-6 flex flex-col"
                >
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="p-3 bg-accent-cyan/10 text-accent-cyan rounded-xl">
                            <MessageSquare size={24} />
                        </div>
                        <h2 className="text-xl font-semibold text-white">Paste SMS Logs</h2>
                    </div>

                    <form onSubmit={handleTextSubmit} className="flex-1 flex flex-col">
                        <textarea
                            className="w-full flex-1 min-h-[300px] bg-dark/50 border border-white/10 rounded-xl p-4 text-gray-300 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-accent-purple focus:border-transparent transition-all resize-none mb-4 font-mono text-sm leading-relaxed"
                            placeholder={'Acct XXXX debited with Rs. 500 on 12/03/24 by Swiggy.\nAcct XXXX credited with Rs. 50000 on 15/03/24 info: SALARY'}
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                        />

                        <div className="flex items-center justify-between mb-4">
                            <span className="text-sm text-gray-500">Or upload a log text file:</span>
                            <label className="cursor-pointer text-accent-cyan hover:text-accent-purple transition-colors flex items-center text-sm font-medium">
                                <Upload size={16} className="mr-2" /> Browse File
                                <input type="file" accept=".txt" className="hidden" onChange={handleFileUpload} />
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !text.trim()}
                            className="w-full bg-gradient-to-r from-accent-cyan to-accent-purple text-white py-3 rounded-xl font-semibold shadow-lg shadow-accent-purple/20 hover:shadow-accent-cyan/30 disabled:opacity-50 transition-all flex justify-center items-center"
                        >
                            {loading ? (
                                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                            ) : (
                                <>Process Transactions</>
                            )}
                        </button>
                    </form>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-panel p-6 flex flex-col"
                >
                    <div className="flex flex-col flex-1 h-full pt-4">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl mb-6 flex items-start space-x-3">
                                <AlertTriangle className="shrink-0" size={20} />
                                <p className="text-sm">{error}</p>
                            </div>
                        )}

                        {result ? (
                            <div className="animate-in fade-in slide-in-from-bottom-2 flex-1 flex flex-col items-center justify-center text-center">
                                <div className="bg-green-500/20 text-green-400 p-4 rounded-full mb-4 ring-8 ring-green-500/10">
                                    <CheckCircle size={48} />
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-2">Success!</h3>
                                <p className="text-gray-400 mb-6">Successfully parsed <span className="text-white font-bold">{result.count}</span> transactions from your SMS logs.</p>

                                <div className="w-full text-left bg-dark/50 p-4 rounded-xl max-h-64 overflow-y-auto space-y-3 border border-white/5">
                                    {result.transactions.map((t: any) => (
                                        <div key={t.id} className="flex items-center justify-between border-b border-white/10 pb-3 last:border-0 last:pb-0">
                                            <div>
                                                <p className="text-white font-medium">{t.merchant}</p>
                                                <p className="text-xs text-gray-500">{new Date(t.date).toLocaleDateString()} • <span className="text-accent-cyan">{t.category}</span></p>
                                            </div>
                                            <span className={`font-semibold ${t.type === 'credit' ? 'text-green-400' : 'text-red-400'}`}>
                                                {t.type === 'credit' ? '+' : '-'}₹{t.amount}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 pt-10">
                                <div className="w-24 h-24 mb-6 rounded-full border-2 border-dashed border-gray-600 flex items-center justify-center">
                                    <Upload size={32} className="text-gray-500" />
                                </div>
                                <p className="text-gray-400 max-w-xs">Results will appear here once your text is processed.</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default ImportSMS;
