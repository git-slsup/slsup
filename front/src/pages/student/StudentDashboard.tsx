import { useState, useEffect } from 'react';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import { userApi } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { logger } from '../../utils/logger';

const StudentDashboard = () => {
    const navigate = useNavigate();
    const [courses, setCourses] = useState<any[]>([]);
    const [announcements, setAnnouncements] = useState<any[]>([]);
    const [assignments, setAssignments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState('Student');

    useEffect(() => {
        let isMounted = true;
        const fetchData = async () => {
            try {
                const studentId = localStorage.getItem('student_id');
                const userString = localStorage.getItem('user');
                const user = userString ? JSON.parse(userString) : null;

                if (user?.first_name && isMounted) {
                    setUserName(user.first_name);
                }

                let targetStudentId = studentId;

                if (!targetStudentId && user?.user_id) {
                    const profileRes = await userApi.getStudentByUserId(user.user_id);
                    if (profileRes.data.results > 0) {
                        targetStudentId = profileRes.data.data.data[0].student_id;
                        if (localStorage.getItem('student_id') !== targetStudentId) {
                            localStorage.setItem('student_id', targetStudentId || '');
                        }
                    }
                }

                if (targetStudentId && isMounted) {
                    const coursesRes = await userApi.getStudentEnrollments(targetStudentId);
                    setCourses(coursesRes.data.data.data);
                }

                try {
                    const announcementsRes = await userApi.getAnnouncements();
                    if (announcementsRes.data.results > 0 && isMounted) {
                        setAnnouncements(announcementsRes.data.data.data);
                    }
                } catch (e) {
                    logger.warn(`Failed to fetch announcements: ${e}`);
                }

                try {
                    const assignmentsRes = await userApi.getAssignments();
                    const allAssignments = assignmentsRes.data.data.data;
                    let mySubmissions: any[] = [];
                    if (targetStudentId) {
                        const submissionsRes = await userApi.getStudentAssignments(targetStudentId);
                        mySubmissions = submissionsRes.data.data.data;
                    }

                    const submittedIds = new Set(
                        mySubmissions
                            .filter(s => s.status === 'pending' || s.status === 'accepted')
                            .map(s => s.assignment_id?._id || s.assignment_id)
                    );

                    const pendingAssignments = allAssignments.filter((a: any) => !submittedIds.has(a._id));
                    if (isMounted) setAssignments(pendingAssignments);
                } catch (e) {
                    logger.warn(`Failed to fetch assignments: ${e}`);
                }
            } catch (err: any) {
                logger.error(`Failed to fetch dashboard data: ${err}`);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchData();
        return () => { isMounted = false; };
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

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="space-y-8 pb-12"
        >
            {/* Enhanced Welcome Banner */}
            <motion.div
                variants={itemVariants}
                className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#1a5f4a] via-[#144a3a] to-[#0a2a22] p-12 shadow-2xl"
            >
                <div className="absolute top-0 right-0 w-[50%] h-full opacity-10 pointer-events-none overflow-hidden">
                    <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-accent-400 rounded-full blur-[120px]" />
                    <div className="absolute bottom-[-20%] right-[10%] w-[300px] h-[300px] bg-emerald-400 rounded-full blur-[100px]" />
                </div>

                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="text-center md:text-left">
                        <motion.span
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="inline-block px-4 py-1 rounded-full bg-white/10 backdrop-blur-md text-accent-300 text-xs font-black uppercase tracking-widest mb-4 border border-white/10"
                        >
                            Academic Year 2025-2026
                        </motion.span>
                        <h1 className="text-5xl md:text-6xl font-black text-white mb-4 tracking-tighter leading-tight">
                            Hi, <span className="text-accent-400">{userName}!</span>
                        </h1>
                        <p className="text-white/60 text-lg font-medium max-w-md leading-relaxed">
                            Welcome back to your academic portal. You have <span className="text-white font-bold">{assignments.length} pending</span> assignments and <span className="text-white font-bold">{courses.length} enrolled</span> courses.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
                        <div className="glass-card p-6 rounded-3xl text-center space-y-1 border-white/5">
                            <p className="text-accent-300 text-[10px] font-black uppercase tracking-widest opacity-80">GPA Overall</p>
                            <p className="text-white text-3xl font-black">1.25</p>
                        </div>
                        <div className="glass-card p-6 rounded-3xl text-center space-y-1 border-white/5">
                            <p className="text-accent-300 text-[10px] font-black uppercase tracking-widest opacity-80">Attendance</p>
                            <p className="text-white text-3xl font-black">98%</p>
                        </div>
                    </div>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* News & Announcements */}
                <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
                    <div className="flex justify-between items-end px-2">
                        <div>
                            <h3 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                                <span className="w-2 h-8 bg-accent-500 rounded-full"></span>
                                News & Announcements
                            </h3>
                        </div>
                        <button
                            onClick={() => navigate('/dashboard/student/announcements')}
                            className="text-xs font-black tracking-widest uppercase text-[#1a5f4a] hover:text-accent-600 transition-colors flex items-center gap-2 group"
                        >
                            View All <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {announcements.length === 0 ? (
                            <div className="bg-white rounded-[2rem] p-8 text-center text-slate-400 border border-slate-100 shadow-sm col-span-full">
                                No recent announcements.
                            </div>
                        ) : (
                            announcements.slice(0, 2).map((item, index) => (
                                <motion.div
                                    key={index}
                                    whileHover={{ y: -5 }}
                                    onClick={() => navigate('/dashboard/student/announcements')}
                                    className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all cursor-pointer group flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="w-12 h-12 rounded-2xl bg-slate-50 flex flex-col items-center justify-center border border-slate-100 font-bold group-hover:bg-[#1a5f4a] group-hover:text-white transition-colors">
                                                <span className="text-[10px] uppercase">{new Date(item.posted_at || item.created_at || item.date).toLocaleString('default', { month: 'short' })}</span>
                                                <span className="text-lg">{new Date(item.posted_at || item.created_at || item.date).getDate()}</span>
                                            </div>
                                            <span className="text-[10px] font-black px-2 py-1 rounded-full bg-accent-100 text-accent-700 uppercase tracking-widest">General</span>
                                        </div>
                                        <h4 className="text-lg font-black text-slate-800 mb-2 leading-tight group-hover:text-[#1a5f4a] transition-colors">{item.title}</h4>
                                        <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed mb-4">{item.content || item.preview}</p>
                                    </div>
                                    <div className="flex items-center text-xs font-bold text-[#1a5f4a] gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                        Read More <ArrowRight className="h-3 w-3" />
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </motion.div>

                {/* Upcoming Assignments */}
                <motion.div variants={itemVariants} className="space-y-6">
                    <div className="flex justify-between items-end px-2">
                        <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                            Upcoming Tasks
                        </h3>
                        <button
                            onClick={() => navigate('/dashboard/student/assignments')}
                            className="text-[10px] font-black tracking-widest uppercase text-slate-400 hover:text-[#1a5f4a]"
                        >
                            Manage
                        </button>
                    </div>

                    <div className="space-y-4">
                        {assignments.length === 0 ? (
                            <div className="bg-white rounded-[2rem] p-8 text-center text-slate-400 border border-slate-100 shadow-sm">
                                All caught up!
                            </div>
                        ) : (
                            assignments.slice(0, 3).map((item, index) => (
                                <motion.div
                                    key={index}
                                    whileHover={{ x: 5 }}
                                    onClick={() => navigate('/dashboard/student/assignments')}
                                    className="p-5 bg-white rounded-3xl border border-slate-100 shadow-sm cursor-pointer hover:border-[#1a5f4a]/30 transition-all flex gap-4 items-center"
                                >
                                    <div className="w-12 h-12 rounded-2xl bg-accent-50 flex items-center justify-center text-accent-600">
                                        <Clock className="h-6 w-6" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <span className="text-[10px] font-black text-[#1a5f4a] tracking-widest uppercase">{item.course_code || item.course}</span>
                                            <span className="text-[10px] font-bold text-accent-600 bg-accent-50 px-2 py-0.5 rounded-full">
                                                {item.due_date ?
                                                    Math.ceil((new Date(item.due_date).getTime() - new Date().getTime()) / (1000 * 3600 * 24)) + 'd left'
                                                    : 'TBA'}
                                            </span>
                                        </div>
                                        <h4 className="text-sm font-bold text-slate-800 mt-1 truncate">{item.title || item.name}</h4>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </motion.div>
            </div>

            {/* Courses & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Enrolled Courses */}
                <motion.div variants={itemVariants} className="lg:col-span-3 space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                            <span className="w-2 h-8 bg-blue-500 rounded-full"></span>
                            Active Courses
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {loading ? (
                            Array(3).fill(0).map((_, i) => (
                                <div key={i} className="h-48 bg-slate-100 rounded-[2rem] animate-pulse" />
                            ))
                        ) : courses.length === 0 ? (
                            <div className="col-span-full py-12 text-center text-slate-400 bg-white rounded-[2rem] border border-dashed border-slate-200">
                                No enrolled courses found.
                            </div>
                        ) : (
                            courses.map((enrollment, index) => (
                                <motion.div
                                    key={index}
                                    whileHover={{ scale: 1.02 }}
                                    className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 hover:shadow-xl transition-all group overflow-hidden relative"
                                >
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50/50 rounded-bl-[3rem] -z-10 group-hover:bg-[#1a5f4a]/5 transition-colors" />

                                    <div className="flex justify-between items-start mb-6">
                                        <div className="p-3 bg-blue-50 rounded-2xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                            <BookOpen className="h-6 w-6" />
                                        </div>
                                        <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-3 py-1 rounded-full uppercase tracking-widest">{enrollment.status}</span>
                                    </div>

                                    <div className="space-y-2 mb-6">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{enrollment.course_id?.course_id || enrollment.course_id}</p>
                                        <h4 className="text-lg font-black text-slate-800 leading-tight group-hover:text-[#1a5f4a] transition-colors line-clamp-2">
                                            {enrollment.course_id?.course_title || 'Course Title'}
                                        </h4>
                                    </div>

                                    <button
                                        onClick={() => navigate(`/dashboard/student/course/${enrollment.course_id?.course_id || 'CS101'}`)}
                                        className="w-full py-4 bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-[#1a5f4a] shadow-lg shadow-black/5 transition-all"
                                    >
                                        Enter Classroom
                                    </button>
                                </motion.div>
                            ))
                        )}
                    </div>
                </motion.div>

                {/* Vertical Quick Actions */}
                <motion.div variants={itemVariants} className="space-y-6">
                    <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3 px-2">
                        Quick Links
                    </h3>
                    <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
                        {[
                            { label: 'Schedule', icon: '📅', path: 'schedule', color: 'bg-emerald-50 text-emerald-600' },
                            { label: 'Grades', icon: '⭐', path: 'grades', color: 'bg-blue-50 text-blue-600' },
                            { label: 'Messages', icon: '✉️', path: 'messages', color: 'bg-purple-50 text-purple-600' },
                            { label: 'Tickets', icon: '🎫', path: 'support', color: 'bg-orange-50 text-orange-600' },
                        ].map((action, i) => (
                            <motion.button
                                key={i}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate(`/dashboard/student/${action.path}`)}
                                className="flex items-center gap-4 p-4 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-all group"
                            >
                                <div className={`w-12 h-12 rounded-2xl ${action.color} flex items-center justify-center text-2xl`}>
                                    {action.icon}
                                </div>
                                <span className="text-xs font-black uppercase tracking-widest text-slate-600 group-hover:text-slate-900">{action.label}</span>
                            </motion.button>
                        ))}
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
};

export default StudentDashboard;
