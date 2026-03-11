import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { logger } from '../utils/logger';
// import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import Header from './Header';
import { userApi } from '../services/api';

const DashboardLayout = () => {
    const location = useLocation();
    // const { user, isAuthenticated, isLoading } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Simple auth check from localStorage
    const token = localStorage.getItem('token');

    // Stabilize user and role to prevent useEffect loops
    const { user, role } = React.useMemo(() => {
        const userString = localStorage.getItem('user');
        const parsedUser = userString ? JSON.parse(userString) : null;
        const derivedRole = parsedUser?.role === 'faculty' ? 'instructor' :
            (parsedUser?.role || (parsedUser?.roles && parsedUser.roles.includes('admin') ? 'admin' : parsedUser?.roles?.includes('instructor') ? 'instructor' : 'student') || 'student');
        return { user: parsedUser, role: derivedRole };
    }, []);

    // Fallback if no user found but token exists (edge case)
    const isAuthenticated = !!token;

    if (!isAuthenticated) {
        return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
    }

    useEffect(() => {
        const fetchSpecificProfile = async () => {
            if (user?.user_id) {
                try {
                    let profileRes;
                    if (role === 'student' || user?.role === 'student') {
                        profileRes = await userApi.getStudentByUserId(user.user_id);
                        if (profileRes.data.results > 0) {
                            const studentData = profileRes.data.data.data[0];
                            const newId = studentData.student_id || studentData._id;
                            const currentId = localStorage.getItem('student_id');
                            const currentProfile = localStorage.getItem('student_profile');
                            const newProfileString = JSON.stringify(studentData);

                            // Guarded writes
                            if (currentId !== newId) localStorage.setItem('student_id', newId);
                            if (currentProfile !== newProfileString) localStorage.setItem('student_profile', newProfileString);
                        }
                    } else if (role === 'instructor' || user?.role === 'faculty') {
                        profileRes = await userApi.getFacultyByUserId(user.user_id);
                        if (profileRes.data.results > 0) {
                            const facultyData = profileRes.data.data.data[0];
                            const newId = facultyData.faculty_id || facultyData._id;
                            const currentId = localStorage.getItem('faculty_id');
                            const currentProfile = localStorage.getItem('faculty_profile');
                            const newProfileString = JSON.stringify(facultyData);

                            // Guarded writes
                            if (currentId !== newId) localStorage.setItem('faculty_id', newId);
                            if (currentProfile !== newProfileString) localStorage.setItem('faculty_profile', newProfileString);
                        }
                    }
                } catch (err) {
                    logger.error("Failed to fetch specific profile", err);
                }
            }
        };

        fetchSpecificProfile();
    }, [user?.user_id, role]);

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                user={user}
                role={role}
            />

            <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
                <Header onMenuClick={() => setSidebarOpen(true)} />

                <div className="flex-1 overflow-auto p-4 lg:p-8 bg-gradient-to-br from-slate-50 to-slate-100">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={location.pathname}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                            className="max-w-7xl mx-auto w-full"
                        >
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
