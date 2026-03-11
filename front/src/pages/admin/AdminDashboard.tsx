import { useState, useEffect } from 'react';
import { Users, Server, Shield, ArrowRight, UserCheck, UserPlus, Database, Bell } from 'lucide-react';
import { userApi } from '../../services/api';
import { logger } from '../../utils/logger';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeSessions: 42, // Mock or fetch if available
        systemStatus: 'Healthy',
        pendingTickets: 0
    });
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState('Admin');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const userString = localStorage.getItem('user');
                const user = userString ? JSON.parse(userString) : null;
                if (user?.first_name) setUserName(user.first_name);

                const usersRes = await userApi.getAllUsers();
                const ticketsRes = await userApi.getSupportTickets();

                setStats(prev => ({
                    ...prev,
                    totalUsers: usersRes.data.results || 0,
                    pendingTickets: ticketsRes.data.results || 0
                }));

                // Try system stats if they exist
                try {
                    const systemRes = await userApi.getSystemStats();
                    setStats(prev => ({
                        ...prev,
                        ...systemRes.data.data
                    }));
                } catch (e) {
                    logger.warn("System stats endpoint not active");
                }

            } catch (err: any) {
                logger.error(`Failed to fetch dashboard data: ${err}`);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#1a5f4a] border-t-transparent"></div>
            </div>
        );
    }

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="space-y-8 pb-12"
        >
            {/* Admin Welcome Section */}
            <motion.div
                variants={itemVariants}
                className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-slate-900 to-slate-800 p-12 shadow-2xl border border-white/5"
            >
                <div className="absolute top-0 right-0 w-[40%] h-full opacity-10 pointer-events-none">
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500 rounded-full blur-[100px]" />
                </div>

                <div className="relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex items-center gap-3 mb-6"
                    >
                        <span className="px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-blue-300 text-[10px] font-black uppercase tracking-[0.2em] border border-white/10">
                            Command Center
                        </span>
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                        <span className="text-white/40 text-[10px] font-bold uppercase tracking-widest">System Online</span>
                    </motion.div>

                    <h1 className="text-5xl md:text-6xl font-black text-white mb-4 tracking-tighter">
                        Control Panel, <span className="text-blue-400">{userName}</span>
                    </h1>
                    <p className="text-white/60 text-lg font-medium max-w-xl leading-relaxed">
                        System is currently <span className="text-emerald-400 font-bold">{stats.systemStatus}</span>.
                        You have <span className="text-blue-300 font-bold">{stats.totalUsers} registered users</span> to manage.
                    </p>
                </div>
            </motion.div>

            {/* Admin Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Pending Help', value: stats.pendingTickets, icon: Bell, color: 'text-orange-600', bg: 'bg-orange-50' },
                    { label: 'Active Now', value: stats.activeSessions, icon: UserCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Database', value: 'Live', icon: Database, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        variants={itemVariants}
                        whileHover={{ y: -5 }}
                        className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all relative overflow-hidden group"
                    >
                        <div className={`absolute top-0 right-0 w-24 h-24 ${stat.bg} opacity-30 rounded-bl-[3rem] -z-1 transition-all group-hover:scale-110`} />
                        <div className="flex flex-col h-full justify-between relative z-10">
                            <div className={`p-4 ${stat.bg} rounded-2xl ${stat.color} w-fit mb-8`}>
                                <stat.icon size={24} />
                            </div>
                            <div>
                                <h4 className="text-3xl font-black text-slate-800 mb-1">{stat.value}</h4>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* System Activity/Management */}
                <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
                    <div className="flex justify-between items-end px-4">
                        <h3 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                            <span className="w-2 h-8 bg-blue-500 rounded-full"></span>
                            Quick Management
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button
                            onClick={() => navigate('/dashboard/admin/users')}
                            className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group text-left"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <UserPlus size={28} />
                            </div>
                            <h4 className="text-xl font-black text-slate-800 mb-2">User Directory</h4>
                            <p className="text-slate-500 text-sm mb-6 leading-relaxed">Manage all students, faculty, and administrative accounts.</p>
                            <div className="flex items-center gap-2 text-blue-600 text-xs font-black uppercase tracking-widest">
                                Manage Users <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                            </div>
                        </button>

                        <button
                            onClick={() => navigate('/dashboard/admin/tickets')}
                            className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group text-left"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <Shield size={28} />
                            </div>
                            <h4 className="text-xl font-black text-slate-800 mb-2">Support Center</h4>
                            <p className="text-slate-500 text-sm mb-6 leading-relaxed">Review and resolve system support tickets and user inquiries.</p>
                            <div className="flex items-center gap-2 text-orange-600 text-xs font-black uppercase tracking-widest">
                                View Tickets <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                            </div>
                        </button>
                    </div>
                </motion.div>

                {/* System Infrastructure */}
                <motion.div variants={itemVariants} className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3 px-4">
                        Infrastructure
                    </h3>
                    <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 opacity-10">
                            <Server size={120} className="-mr-8 -mt-8" />
                        </div>
                        <div className="relative z-10 space-y-8">
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 mb-4">Core Engine</p>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5">
                                        <span className="text-xs font-bold text-slate-400">Database</span>
                                        <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-black uppercase">Optimal</span>
                                    </div>
                                    <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5">
                                        <span className="text-xs font-bold text-slate-400">Services</span>
                                        <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-black uppercase">Active</span>
                                    </div>
                                    <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5">
                                        <span className="text-xs font-bold text-slate-400">Memory</span>
                                        <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-[10px] font-black uppercase">12.4 GB free</span>
                                    </div>
                                </div>
                            </div>

                            <button className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl text-xs font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-3">
                                Run Diagnostics <Server size={14} />
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
};

export default AdminDashboard;
