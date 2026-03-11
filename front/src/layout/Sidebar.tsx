import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    Home, Calendar, MessageSquare, Star, HelpCircle, LogOut,
    BookOpen, Users, Settings, FileText, Megaphone,
    Shield, ChevronDown, ChevronUp
} from 'lucide-react';
import logo from '../assets/slsu-gumaca.png';
// import { useAuth } from '../context/AuthContext';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
    role?: 'student' | 'instructor' | 'faculty' | 'admin';
    user?: any;
}

interface MenuItem {
    label: string;
    icon: any;
    path?: string;
    children?: MenuItem[];
    action?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, role = 'student', user }) => {
    const navigate = useNavigate();
    const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});

    const toggleSubmenu = (label: string) => {
        setExpandedMenus(prev => ({
            ...prev,
            [label]: !prev[label]
        }));
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    // Define menus based on role
    const getMenus = (): MenuItem[] => {
        switch (role) {
            case 'student':
                return [
                    { label: 'Home', icon: Home, path: '/dashboard/student' },
                    { label: 'My Class Schedule', icon: Calendar, path: '/dashboard/student/schedule' },
                    {
                        label: 'Messaging',
                        icon: MessageSquare,
                        children: [
                            { label: 'Messages', icon: MessageSquare, path: '/dashboard/student/messages' }
                        ]
                    },
                    { label: 'My Grades', icon: Star, path: '/dashboard/student/grades' },
                    {
                        label: 'Student Support',
                        icon: HelpCircle,
                        children: [
                            { label: 'Support & Feedback', icon: HelpCircle, path: '/dashboard/student/support' }
                        ]
                    }
                ];
            case 'instructor':
            case 'faculty':
                return [
                    { label: 'Dashboard', icon: Home, path: '/dashboard/faculty' },
                    {
                        label: 'Course Management',
                        icon: BookOpen,
                        children: [
                            { label: 'View My Courses', icon: BookOpen, path: '/dashboard/faculty/courses' },
                            { label: 'Assignments', icon: FileText, path: '/dashboard/faculty/assignments' },
                            { label: 'Announcements', icon: Megaphone, path: '/dashboard/faculty/announcements' },
                        ]
                    },
                    {
                        label: 'Grade Management',
                        icon: Star,
                        children: [
                            { label: 'Grade Assignments', icon: FileText, path: '/dashboard/faculty/grades' }
                        ]
                    },
                    { label: 'Messaging', icon: MessageSquare, path: '/dashboard/faculty/messages' }
                ];
            case 'admin':
                return [
                    { label: 'Dashboard', icon: Home, path: '/dashboard/admin' },
                    {
                        label: 'User Management',
                        icon: Users,
                        children: [
                            { label: 'View All Users', icon: Users, path: '/dashboard/admin/users' }
                        ]
                    },
                    { label: 'Role Management', icon: Shield, path: '/dashboard/admin/roles' },
                    { label: 'Support Tickets', icon: HelpCircle, path: '/dashboard/admin/tickets' },
                    { label: 'System Settings', icon: Settings, path: '/dashboard/admin/settings' }
                ];
            default:
                return [];
        }
    };

    const menus = getMenus();

    const renderMenuItem = (item: MenuItem, depth = 0) => {
        const hasChildren = item.children && item.children.length > 0;
        const isExpanded = expandedMenus[item.label];

        return (
            <div key={item.label} className="mb-2">
                {hasChildren ? (
                    <button
                        onClick={() => toggleSubmenu(item.label)}
                        className={`w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200
                            ${depth > 0 ? 'pl-10' : ''}
                            text-white/80 hover:bg-white/10 hover:text-white`}
                    >
                        <div className="flex items-center space-x-3">
                            <item.icon className="h-5 w-5" />
                            <span>{item.label}</span>
                        </div>
                        {isExpanded ? <ChevronUp className="h-4 w-4 opacity-50" /> : <ChevronDown className="h-4 w-4 opacity-50" />}
                    </button>
                ) : (
                    <NavLink
                        to={item.path || '#'}
                        className={({ isActive }) => `
                            w-full flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200
                            ${depth > 0 ? 'pl-10' : ''}
                            ${isActive
                                ? 'bg-white/20 text-white shadow-lg shadow-black/10 backdrop-blur-md'
                                : 'text-white/70 hover:bg-white/10 hover:text-white'}
                        `}
                        onClick={onClose}
                    >
                        <item.icon className="h-5 w-5" />
                        <span>{item.label}</span>
                    </NavLink>
                )}

                {hasChildren && isExpanded && (
                    <div className="mt-1 space-y-1 ml-4 border-l border-white/10">
                        {item.children!.map(child => renderMenuItem(child, depth + 1))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <aside className={`
            fixed lg:static inset-y-0 left-0 z-50 w-72 
            bg-gradient-to-b from-[#1a5f4a] via-[#144a3a] to-[#0a2a22] 
            text-white transform transition-transform duration-300 ease-in-out shadow-2xl
            ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
            {/* Logo Section */}
            <div className="p-8 flex flex-col items-center text-center border-b border-white/5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-white/5 opacity-20 pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '20px 20px' }}
                />

                <div className="relative">
                    <div className="w-24 h-24 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl flex items-center justify-center mb-4 p-2 shadow-2xl transition-transform hover:scale-105 duration-500">
                        <img src={logo} alt="SLSU Seal" className="w-full h-full object-contain filter drop-shadow-md" />
                    </div>
                </div>

                <h1 className="text-xl font-extrabold leading-tight tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                    SLSU GUMACA
                </h1>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent-300 mt-2 opacity-90">
                    {role === 'student' ? 'Student Portal' : (role === 'instructor' || role === 'faculty') ? 'Faculty Portal' : 'Admin Panel'}
                </p>
            </div>

            {/* Menu Section */}
            <div className="p-6 flex-1 overflow-y-auto bg-black/5">
                <p className="px-4 text-[10px] font-black uppercase tracking-widest text-white/40 mb-4">Navigations</p>
                <nav className="space-y-1">
                    {menus.map(item => renderMenuItem(item))}
                </nav>
            </div>

            {/* User Profile Footer */}
            <div className="p-6 bg-black/20 border-t border-white/5">
                <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/5 shadow-inner">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center text-white shadow-lg font-black text-lg">
                            {user?.first_name?.[0] || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold truncate text-white uppercase tracking-tight">{user?.first_name} {user?.last_name}</p>
                            <div className="flex items-center mt-1">
                                <p className="text-[10px] font-black uppercase text-accent-300 tracking-wider bg-accent-500/10 px-1.5 py-0.5 rounded-full">{role}</p>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="mt-5 w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-200 text-xs font-bold text-white border border-white/5 hover:border-white/10"
                    >
                        <LogOut className="h-4 w-4 text-accent-300" />
                        <span>Sign Out</span>
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
