import { useState, useEffect, useRef } from 'react';
import { BookOpen, Users, Clock, ArrowRight, Calendar, Bell } from 'lucide-react';
import { userApi } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { logger } from '../../utils/logger';

const FacultyDashboard = () => {
    const navigate = useNavigate();
    const isMounted = useRef(true);
    const [stats, setStats] = useState({
        totalCourses: 0,
        totalStudents: 0,
        pendingAssignments: 0
    });
    const [recentAnnouncements, setRecentAnnouncements] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState('Instructor');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const facultyId = localStorage.getItem('faculty_id');
                const userString = localStorage.getItem('user');
                const user = userString ? JSON.parse(userString) : null;
                if (user?.first_name) setUserName(user.first_name);

                let targetFacultyId = facultyId;

                if (!targetFacultyId && user?.user_id) {
                    const profileRes = await userApi.getFacultyByUserId(user.user_id);
                    if (profileRes.data.results > 0) {
                        const facultyData = profileRes.data.data.data[0];
                        targetFacultyId = facultyData.faculty_id || facultyData._id;
                        localStorage.setItem('faculty_id', targetFacultyId || '');
                    }
                }

                if (targetFacultyId) {
                    const coursesRes = await userApi.getCoursesByInstructor(targetFacultyId);
                    const courses = coursesRes.data.data.data;

                    setStats({
                        totalCourses: courses.length,
                        totalStudents: 0, // Need enrollment API for real count
                        pendingAssignments: 0
                    });

                    // Try to fetch stats if available
                    try {
                        const statsRes = await userApi.getFacultyStats(targetFacultyId);
                        setStats(prev => ({
                            ...prev,
                            ...statsRes.data.data
                        }));
                    } catch (e) {
                        logger.warn("Stats API not available yet");
                    }
                }

                const announcementsRes = await userApi.getAnnouncements();
                setRecentAnnouncements(announcementsRes.data.data.data.slice(0, 3));
            } catch (err: any) {
                logger.error(`Failed to fetch dashboard data: ${err}`);
            } finally {
                if (isMounted.current) setLoading(false);
            }
        };

        fetchData();

        return () => {
            isMounted.current = false;
        };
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
            {/* Faculty Welcome Section */}
            <motion.div
                variants={itemVariants}
                className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#1a5f4a] to-[#0a2a22] p-12 shadow-2xl"
            >
                <div className="absolute top-0 right-0 w-[40%] h-full opacity-10 pointer-events-none">
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-400 rounded-full blur-[100px]" />
                </div>

                <div className="relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex items-center gap-3 mb-6"
                    >
                        <span className="px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-emerald-300 text-[10px] font-black uppercase tracking-[0.2em] border border-white/10">
                            Faculty Portal
                        </span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Active Session</span>
                    </motion.div>

                    <h1 className="text-5xl md:text-6xl font-black text-white mb-4 tracking-tighter">
                        Good day, <span className="text-emerald-400">Prof. {userName}</span>
                    </h1>
                    <p className="text-white/60 text-lg font-medium max-w-xl leading-relaxed">
                        You have <span className="text-white font-bold">{stats.totalCourses} active courses</span> this semester.
                        Manage your classes and students with our modernized tools.
                    </p>
                </div>
            </motion.div>

            {/* Statistics Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Total Students', value: stats.totalStudents, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', trend: 'Active' },
                    { label: 'Courses', value: stats.totalCourses, icon: BookOpen, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: 'Stable' },
                    { label: 'Pending Grades', value: stats.pendingAssignments || 0, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50', trend: 'To Action' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        variants={itemVariants}
                        whileHover={{ y: -5 }}
                        className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all relative overflow-hidden group"
                    >
                        <div className={`absolute top-0 right-0 w-24 h-24 ${stat.bg} opacity-30 rounded-bl-[3rem] -z-1 transition-all group-hover:scale-110`} />
                        <div className="flex flex-col h-full justify-between relative z-10">
                            <div className="flex justify-between items-start mb-8">
                                <div className={`p-4 ${stat.bg} rounded-2xl ${stat.color}`}>
                                    <stat.icon size={28} />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{stat.trend}</span>
                            </div>
                            <div>
                                <h4 className="text-4xl font-black text-slate-800 mb-1">{stat.value}</h4>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Announcements */}
                <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
                    <div className="flex justify-between items-end px-4">
                        <h3 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                            <span className="w-2 h-8 bg-emerald-500 rounded-full"></span>
                            Recent Announcements
                        </h3>
                        <button
                            onClick={() => navigate('/dashboard/faculty/announcements')}
                            className="text-xs font-black uppercase tracking-widest text-[#1a5f4a] hover:text-emerald-600 flex items-center gap-2 group"
                        >
                            History <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>

                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="divide-y divide-slate-50">
                            {recentAnnouncements.length > 0 ? (
                                recentAnnouncements.map((ann, i) => (
                                    <div key={i} className="p-8 hover:bg-slate-50/50 transition-colors cursor-pointer group">
                                        <div className="flex justify-between items-start mb-4">
                                            <h4 className="text-xl font-black text-slate-800 group-hover:text-[#1a5f4a] transition-colors">{ann.title}</h4>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(ann.posted_at || ann.created_at).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-slate-500 text-sm leading-relaxed line-clamp-2">{ann.content}</p>
                                    </div>
                                ))
                            ) : (
                                <div className="p-12 text-center text-slate-400 font-medium">No recent announcements found.</div>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Quick Shortcuts */}
                <motion.div variants={itemVariants} className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3 px-4">
                        Quick Actions
                    </h3>
                    <div className="grid grid-cols-1 gap-4">
                        {[
                            { label: 'Input Grades', icon: Bell, path: 'grades', color: 'bg-emerald-600' },
                            { label: 'View Attendance', icon: Clock, path: 'attendance', color: 'bg-slate-900' },
                            { label: 'Course Schedule', icon: Calendar, path: 'courses', color: 'bg-blue-600' },
                        ].map((action, i) => (
                            <button
                                key={i}
                                onClick={() => navigate(`/dashboard/faculty/${action.path}`)}
                                className="w-full group relative flex items-center gap-6 p-6 bg-white border border-slate-100 rounded-[2rem] shadow-sm hover:shadow-xl hover:border-[#1a5f4a]/30 transition-all text-left"
                            >
                                <div className={`w-14 h-14 rounded-2xl ${action.color} text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 group-active:scale-95`}>
                                    <action.icon size={24} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">Shortcut</p>
                                    <h4 className="text-sm font-black text-slate-800 group-hover:text-[#1a5f4a] transition-colors">{action.label}</h4>
                                </div>
                                <ArrowRight className="h-5 w-5 text-slate-300 group-hover:text-[#1a5f4a] group-hover:translate-x-1 transition-all" />
                            </button>
                        ))}
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
};

export default FacultyDashboard;
