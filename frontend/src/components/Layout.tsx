import React from 'react';
import { Outlet, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, ReceiptText, UploadCloud, Settings, LogOut, Wallet } from 'lucide-react';

const Layout = () => {
    const { user, loading, logout } = useAuth();
    const navigate = useNavigate();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-dark">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-cyan"></div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { to: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
        { to: '/transactions', icon: <ReceiptText size={20} />, label: 'Transactions' },
        { to: '/import', icon: <UploadCloud size={20} />, label: 'Import SMS' },
        { to: '/settings', icon: <Settings size={20} />, label: 'Settings' },
    ];

    return (
        <div className="min-h-screen bg-dark flex flex-col md:flex-row font-sans">
            {/* Sidebar */}
            <aside className="w-full md:w-64 glass-panel flex flex-col justify-between m-4 mb-0 md:m-6 md:mr-0 p-6 z-10 sticky top-4 md:h-[calc(100vh-3rem)]">
                <div>
                    <div className="flex items-center space-x-3 mb-10">
                        <div className="bg-gradient-to-tr from-accent-cyan to-accent-purple p-2 rounded-xl text-white">
                            <Wallet size={24} />
                        </div>
                        <h1 className="text-xl font-bold text-white tracking-wide">Smart<span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan to-accent-purple">Exp</span></h1>
                    </div>

                    <nav className="space-y-2">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                className={({ isActive }) =>
                                    `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                                        ? 'bg-white/10 text-white shadow-lg border border-white/5'
                                        : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                                    }`
                                }
                            >
                                {item.icon}
                                <span className="font-medium">{item.label}</span>
                            </NavLink>
                        ))}
                    </nav>
                </div>

                <div className="mt-8 pt-6 border-t border-white/10">
                    <div className="mb-4 text-sm text-gray-400 truncate">
                        {user.email}
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 text-red-400 hover:text-red-300 transition-colors w-full px-4 py-2 rounded-xl hover:bg-red-500/10"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6 overflow-y-auto w-full max-w-7xl mx-auto">
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
