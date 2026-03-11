import React, { useEffect, useState } from 'react';
import { logger } from '../utils/logger';
import { motion } from 'framer-motion';
import {
    Bell, CheckCircle2, XCircle, MessageSquare,
    Ticket, Award, Clock, Trash2, CheckCircle,
    Search, RefreshCw, ArrowLeft
} from 'lucide-react';
import { userApi } from '../services/api';
import { useNavigate } from 'react-router-dom';

interface Notification {
    _id: string; // Using original backend ID
    type: 'activity' | 'message' | 'ticket' | 'grade' | 'submission';
    title: string;
    description: string;
    time: Date;
    status?: 'unread' | 'read';
    icon: React.ReactNode;
    color: string;
}

const NotificationsPage = () => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'unread' | 'message' | 'submission' | 'ticket'>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const userString = localStorage.getItem('user');
            const user = userString ? JSON.parse(userString) : null;
            if (!user) return;

            const allNotifications: Notification[] = [];

            // 1. Fetch Messages
            try {
                const messagesRes = await userApi.getMessages(user.user_id || user._id);
                messagesRes.data.data.data.forEach((msg: any) => {
                    allNotifications.push({
                        _id: msg._id,
                        type: 'message',
                        title: 'New Message',
                        description: msg.content,
                        time: new Date(msg.sent_at),
                        status: msg.is_read ? 'read' : 'unread',
                        icon: <MessageSquare size={20} />,
                        color: 'text-blue-500 bg-blue-50'
                    });
                });
            } catch (e) { logger.warn("Messages not available"); }

            // 2. Role specific
            if (user.role === 'admin') {
                try {
                    const ticketsRes = await userApi.getSupportTickets();
                    ticketsRes.data.data.data.forEach((tkt: any) => {
                        allNotifications.push({
                            _id: tkt._id,
                            type: 'ticket',
                            title: 'Support Ticket',
                            description: tkt.title,
                            time: new Date(tkt.created_at),
                            status: tkt.status === 'open' ? 'unread' : 'read',
                            icon: <Ticket size={20} />,
                            color: 'text-orange-500 bg-orange-50'
                        });
                    });
                } catch (e) { logger.warn("Tickets not available"); }

                try {
                    const activityRes = await userApi.getActivityLogs();
                    activityRes.data.data.data.forEach((log: any) => {
                        allNotifications.push({
                            _id: log._id,
                            type: 'activity',
                            title: log.action,
                            description: log.description,
                            time: new Date(log.logged_at),
                            status: 'read',
                            icon: <Clock size={20} />,
                            color: 'text-slate-500 bg-slate-50'
                        });
                    });
                } catch (e) { logger.warn("Activity logs not available"); }
            } else if (user.role === 'faculty') {
                try {
                    const subRes = await userApi.getSubmissions();
                    const facultySubmissions = subRes.data.data.data.filter((sub: any) =>
                        sub.assignment_id?.course_id?.instructor_id === (user.user_id || user._id)
                    );

                    facultySubmissions.forEach((sub: any) => {
                        allNotifications.push({
                            _id: sub._id,
                            type: 'submission',
                            title: 'New Student Submission',
                            description: `${sub.student_id?.first_name} ${sub.student_id?.last_name} submitted "${sub.assignment_id?.title}" for ${sub.assignment_id?.course_id?.course_title}.`,
                            time: new Date(sub.submitted_at),
                            status: sub.status === 'pending' ? 'unread' : 'read',
                            icon: <CheckCircle2 size={20} />,
                            color: 'text-indigo-500 bg-indigo-50'
                        });
                    });
                } catch (e) { logger.warn("Faculty submissions not available"); }

            } else if (user.role === 'student') {
                try {
                    const subRes = await userApi.getStudentSubmissions(user.user_id || user.id);
                    subRes.data.data.data.forEach((sub: any) => {
                        if (sub.status !== 'pending') {
                            const isAccepted = sub.status === 'accepted';
                            allNotifications.push({
                                _id: sub._id,
                                type: 'submission',
                                title: isAccepted ? 'Assignment Accepted' : 'Assignment Rejected',
                                description: `Your submission for "${sub.assignment_id?.title}" in ${sub.assignment_id?.course_id?.course_title} has been ${sub.status}.`,
                                time: new Date(sub.graded_at || sub.submitted_at),
                                status: 'unread',
                                icon: isAccepted ? <CheckCircle2 size={20} /> : <XCircle size={20} />,
                                color: isAccepted ? 'text-emerald-500 bg-emerald-50' : 'text-red-500 bg-red-50'
                            });
                        }
                    });
                } catch (e) { logger.warn("Submissions not available"); }

                try {
                    const gradesRes = await userApi.getStudentGrades(user.user_id || user.id);
                    gradesRes.data.data.data.forEach((grade: any) => {
                        allNotifications.push({
                            _id: grade._id,
                            type: 'grade',
                            title: 'New Grade Received',
                            description: `You received ${grade.score}% for one of your courses.`,
                            time: new Date(grade.created_at || Date.now()),
                            status: 'unread',
                            icon: <Award size={20} />,
                            color: 'text-purple-500 bg-purple-50'
                        });
                    });
                } catch (e) { logger.warn("Grades not available"); }
            }

            setNotifications(allNotifications.sort((a, b) => b.time.getTime() - a.time.getTime()));
        } catch (err) {
            logger.error(`Failed to fetch all notifications: ${err}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleDelete = async (id: string, type: string) => {
        try {
            if (type === 'message') await userApi.deleteMessage(id);
            else if (type === 'ticket') await userApi.deleteSupportTicket(id);
            else if (type === 'activity') await userApi.deleteActivityLog(id);

            // For submissions/grades, we'll just filter out locally as there's no "delete notification" endpoint for these specific logic types
            setNotifications(prev => prev.filter(n => n._id !== id));
        } catch (error) {
            logger.error(`Delete failed: ${error}`);
        }
    };

    const handleMarkRead = async (id: string, type: string) => {
        try {
            if (type === 'message') await userApi.markMessageRead(id);
            // Updating local state
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, status: 'read' } : n));
        } catch (error) {
            logger.error(`Mark read failed: ${error}`);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            const unread = notifications.filter(n => n.status === 'unread');
            for (const n of unread) {
                if (n.type === 'message') await userApi.markMessageRead(n._id);
            }
            setNotifications(prev => prev.map(n => ({ ...n, status: 'read' })));
        } catch (error) {
            logger.error(`Mark all read failed: ${error}`);
        }
    };

    const filteredNotifications = notifications.filter(n => {
        const matchesFilter = filter === 'all' || n.type === filter || (filter === 'unread' && n.status === 'unread');
        const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            n.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.05 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, x: -10 },
        visible: { opacity: 1, x: 0 }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-[#1a5f4a] hover:text-emerald-600 transition-colors mb-4 group"
                    >
                        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Back
                    </button>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tighter">Notification <span className="text-[#1a5f4a]">Center</span></h1>
                    <p className="text-slate-500 font-medium text-sm mt-1">Manage and track all system alerts and activities.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleMarkAllRead}
                        className="px-6 py-3 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-all text-xs font-black uppercase tracking-widest text-[#1a5f4a] flex items-center gap-2"
                    >
                        <CheckCircle size={14} /> Mark all read
                    </button>
                    <button
                        onClick={fetchNotifications}
                        className="p-3 bg-[#1a5f4a] text-white rounded-2xl shadow-lg hover:shadow-emerald-900/20 transition-all hover:rotate-12"
                    >
                        <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden p-8">
                {/* Controls */}
                <div className="flex flex-col md:flex-row gap-4 mb-8">
                    <div className="flex-1 relative">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search in notifications..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-[#1a5f4a]/20 transition-all"
                        />
                    </div>
                    <div className="flex items-center gap-2 p-1 bg-slate-50 rounded-2xl overflow-x-auto no-scrollbar">
                        {['all', 'unread', 'message', 'ticket'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f as any)}
                                className={`px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-white text-[#1a5f4a] shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="py-24 text-center">
                        <div className="w-12 h-12 border-4 border-[#1a5f4a] border-t-transparent rounded-full animate-spin mx-auto mb-6" />
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400">Loading your alerts...</p>
                    </div>
                ) : filteredNotifications.length > 0 ? (
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={containerVariants}
                        className="space-y-4"
                    >
                        {filteredNotifications.map((n) => (
                            <motion.div
                                key={n._id}
                                variants={itemVariants}
                                className={`group p-6 rounded-[2rem] border transition-all flex items-start gap-6 ${n.status === 'unread' ? 'bg-emerald-50/30 border-emerald-100' : 'bg-white border-slate-50 hover:border-slate-100'}`}
                            >
                                <div className={`w-14 h-14 rounded-2xl ${n.color} flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-105`}>
                                    {n.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h3 className={`text-lg font-black tracking-tight ${n.status === 'unread' ? 'text-[#1a5f4a]' : 'text-slate-800'}`}>
                                                {n.title}
                                            </h3>
                                            <div className="flex items-center gap-3 mt-1">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                                                    <Clock size={10} /> {n.time.toLocaleString()}
                                                </span>
                                                <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-[0.1em] ${n.status === 'unread' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                                    {n.status}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {n.status === 'unread' && (
                                                <button
                                                    onClick={() => handleMarkRead(n._id, n.type)}
                                                    className="p-3 bg-white border border-slate-100 text-emerald-600 rounded-xl hover:bg-emerald-50 transition-colors shadow-sm"
                                                    title="Mark as read"
                                                >
                                                    <CheckCircle size={18} />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDelete(n._id, n.type)}
                                                className="p-3 bg-white border border-slate-100 text-red-500 rounded-xl hover:bg-red-50 transition-colors shadow-sm"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-slate-500 text-sm leading-relaxed font-medium">{n.description}</p>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                ) : (
                    <div className="py-24 text-center">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                            <Bell size={40} />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 mb-2">Workspace clear!</h3>
                        <p className="text-slate-400 font-medium">No notifications matching your current filters.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationsPage;
