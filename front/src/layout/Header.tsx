import React, { useState } from 'react';
import { Bell, Menu, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import NotificationDropdown from './NotificationDropdown';

interface HeaderProps {
    onMenuClick: () => void;
    title?: string;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
    const navigate = useNavigate();
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    return (
        <header className="h-20 bg-white/70 backdrop-blur-xl border-b border-white/20 sticky top-0 z-30 transition-all duration-300">
            <div className="h-full px-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={onMenuClick}
                        className="p-2.5 lg:hidden text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                    >
                        <Menu size={24} />
                    </button>

                    <div className="hidden lg:flex items-center space-x-2 text-slate-400">
                        <span className="text-xs font-bold uppercase tracking-widest text-[#1a5f4a]/40">System Dashboard</span>
                    </div>
                </div>

                <div className="flex items-center space-x-3 sm:space-x-6">
                    {/* Notifications */}
                    <div className="relative">
                        <button
                            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                            className={`relative p-2.5 rounded-xl transition-all hover:scale-105 active:scale-95 group ${isNotificationOpen ? 'bg-emerald-50 text-[#1a5f4a]' : 'text-slate-500 hover:bg-slate-100'}`}
                        >
                            <Bell size={22} />
                            <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-accent-500 border-2 border-white rounded-full group-hover:animate-pulse"></span>
                        </button>

                        <NotificationDropdown
                            isOpen={isNotificationOpen}
                            onClose={() => setIsNotificationOpen(false)}
                        />
                    </div>

                    <div className="h-8 w-[1px] bg-slate-200 hidden sm:block"></div>

                    {/* Profile */}
                    <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => navigate('/dashboard/profile')}>
                        <div className="hidden sm:text-right">
                            <p className="text-sm font-black text-slate-800 tracking-tight group-hover:text-[#1a5f4a] transition-colors">{user?.first_name} {user?.last_name}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{user?.role === 'faculty' ? 'Instructor' : user?.role}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1a5f4a] to-[#144a3a] border-2 border-white shadow-lg flex items-center justify-center text-white font-black transition-transform group-hover:rotate-6 duration-300">
                            {user?.first_name?.[0] || 'U'}
                        </div>
                        <div className="hidden sm:block text-slate-400 group-hover:translate-x-0.5 transition-transform duration-300">
                            <ChevronDown size={16} />
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
