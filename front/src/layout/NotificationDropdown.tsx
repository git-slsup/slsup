import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, MessageSquare, Clock, Trash2, Ticket, CheckCircle2, XCircle } from 'lucide-react';
import { logger } from '../utils/logger';
import { userApi } from '../services/api';
import { useNavigate } from 'react-router-dom';

interface Notification {
    id: string;
    type: 'activity' | 'message' | 'ticket' | 'grade' | 'submission';
    title: string;
    description: string;
    time: string;
    status: 'unread' | 'read';
    icon: React.ReactNode;
    color: string;
}

interface NotificationDropdownProps {
    isOpen: boolean;
    onClose: () => void;
}

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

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
                messagesRes.data.data.data.slice(0, 5).forEach((msg: any) => {
                    allNotifications.push({
                        id: msg._id,
                        type: 'message',
                        title: 'New Message',
                        description: msg.content,
                        time: msg.sent_at,
                        status: msg.is_read ? 'read' : 'unread',
                        icon: <MessageSquare size={16} />,
                        color: 'text-blue-500 bg-blue-50'
                    });
                });
            } catch (e) { logger.warn("Messages not available"); }

            // 2. Role specific
            if (user.role === 'admin') {
                try {
                    const ticketsRes = await userApi.getSupportTickets();
                    ticketsRes.data.data.data.slice(0, 3).forEach((tkt: any) => {
                        allNotifications.push({
                            id: tkt._id,
                            type: 'ticket',
                            title: 'New Ticket',
                            description: tkt.title,
                            time: tkt.created_at,
                            status: tkt.status === 'open' ? 'unread' : 'read',
                            icon: <Ticket size={16} />,
                            color: 'text-orange-500 bg-orange-50'
                        });
                    });
                } catch (e) { logger.warn("Tickets not available"); }

                try {
                    const activityRes = await userApi.getActivityLogs();
                    activityRes.data.data.data.slice(0, 5).forEach((log: any) => {
                        allNotifications.push({
                            id: log._id,
                            type: 'activity',
                            title: log.action,
                            description: log.description,
                            time: log.logged_at,
                            status: 'read',
                            icon: <Clock size={16} />,
                            color: 'text-slate-500 bg-slate-50'
                        });
                    });
                } catch (e) { logger.warn("Activity logs not available"); }
            } else if (user.role === 'faculty') {
                // Fetch Submissions for Instructor
                try {
                    const subRes = await userApi.getSubmissions();
                    // In a real system, we'd filter by instructor_id on backend
                    // For now, filtering in frontend for demo/simplicity based on our popOptions
                    const facultySubmissions = subRes.data.data.data.filter((sub: any) =>
                        sub.assignment_id?.course_id?.instructor_id === (user.user_id || user._id)
                    );

                    facultySubmissions.slice(0, 5).forEach((sub: any) => {
                        allNotifications.push({
                            id: sub._id,
                            type: 'submission',
                            title: 'New Submission',
                            description: `${sub.student_id?.first_name || 'A student'} submitted ${sub.assignment_id?.title || 'an assignment'} for ${sub.assignment_id?.course_id?.course_title || 'your course'}.`,
                            time: sub.submitted_at,
                            status: 'unread',
                            icon: <CheckCircle2 size={16} />,
                            color: 'text-indigo-500 bg-indigo-50'
                        });
                    });
                } catch (e) { logger.warn("Instructor submissions not available"); }

            } else if (user.role === 'student') {
                // Fetch Submissions (for status updates)
                try {
                    const subRes = await userApi.getStudentSubmissions(user.user_id || user.id);
                    subRes.data.data.data.slice(0, 5).forEach((sub: any) => {
                        if (sub.status !== 'pending') {
                            const isAccepted = sub.status === 'accepted';
                            allNotifications.push({
                                id: sub._id,
                                type: 'submission',
                                title: isAccepted ? 'Assignment Accepted' : 'Assignment Rejected',
                                description: `Your submission for ${sub.assignment_id?.title || 'assignment'} in ${sub.assignment_id?.course_id?.course_title || 'course'} was ${sub.status}.`,
                                time: sub.graded_at || sub.submitted_at,
                                status: 'unread',
                                icon: isAccepted ? <CheckCircle2 size={16} /> : <XCircle size={16} />,
                                color: isAccepted ? 'text-emerald-500 bg-emerald-50' : 'text-red-500 bg-red-50'
                            });
                        }
                    });
                } catch (e) { logger.warn("Submissions not available"); }
            }

            const sorted = allNotifications.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
            setNotifications(sorted.slice(0, 10).map(n => ({
                ...n,
                time: new Date(n.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            })));
        } catch (err) {
            logger.error(`Failed to fetch notifications: ${err}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) fetchNotifications();
    }, [isOpen]);

    const handleMarkAllRead = async (e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            const unread = notifications.filter(n => n.status === 'unread');
            for (const n of unread) {
                if (n.type === 'message') await userApi.markMessageRead(n.id);
            }
            setNotifications(prev => prev.map(n => ({ ...n, status: 'read' as const })));
        } catch (err) {
            logger.error(`Mark all read failed: ${err}`);
        }
    };

    const handleDelete = async (id: string, type: string, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            if (type === 'message') await userApi.deleteMessage(id);
            else if (type === 'ticket') await userApi.deleteSupportTicket(id);
            else if (type === 'activity') await userApi.deleteActivityLog(id);
            setNotifications(prev => prev.filter(n => n.id !== id));
        } catch (err) {
            logger.error(`Delete failed: ${err}`);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={onClose} />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden z-50 origin-top-right"
                    >
                        <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                            <h3 className="text-lg font-black text-slate-800 tracking-tight flex items-center gap-2">
                                Notifications
                                {notifications.some(n => n.status === 'unread') && (
                                    <span className="bg-emerald-500 w-2 h-2 rounded-full animate-pulse" />
                                )}
                            </h3>
                            <button
                                onClick={handleMarkAllRead}
                                className="text-[10px] font-black uppercase tracking-widest text-[#1a5f4a] hover:text-emerald-600 transition-colors"
                            >
                                Mark all read
                            </button>
                        </div>

                        <div className="max-h-[25rem] overflow-y-auto premium-scrollbar">
                            {loading ? (
                                <div className="p-12 text-center text-slate-400">
                                    <div className="w-8 h-8 border-4 border-[#1a5f4a] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                    <p className="text-xs font-bold uppercase tracking-widest">Checking alerts...</p>
                                </div>
                            ) : notifications.length > 0 ? (
                                <div className="divide-y divide-slate-50">
                                    {notifications.map((notif) => (
                                        <div key={notif.id} className="p-5 hover:bg-slate-50/50 transition-colors cursor-pointer group flex gap-4 relative">
                                            <div className={`w-10 h-10 rounded-xl ${notif.color} flex items-center justify-center shrink-0 transition-transform group-hover:scale-110`}>
                                                {notif.icon}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-1">
                                                    <h4 className={`text-sm font-black tracking-tight group-hover:text-[#1a5f4a] transition-colors line-clamp-1 ${notif.status === 'unread' ? 'text-slate-900' : 'text-slate-500'}`}>{notif.title}</h4>
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                                        <Clock size={10} /> {notif.time}
                                                    </span>
                                                </div>
                                                <p className="text-[11px] font-medium text-slate-500 leading-relaxed line-clamp-2 pr-6">{notif.description}</p>
                                            </div>
                                            <button
                                                onClick={(e) => handleDelete(notif.id, notif.type, e)}
                                                className="absolute right-4 bottom-4 p-2 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-12 text-center text-slate-400">
                                    <Bell className="mx-auto mb-4 opacity-20" size={48} />
                                    <p className="text-xs font-bold uppercase tracking-widest">No new updates</p>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => {
                                navigate('/dashboard/notifications');
                                onClose();
                            }}
                            className="w-full py-4 bg-slate-50 text-center text-xs font-black uppercase tracking-widest text-[#1a5f4a] hover:text-[#144a3a] hover:bg-emerald-50 transition-all border-t border-slate-100"
                        >
                            View all activity
                        </button>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default NotificationDropdown;
