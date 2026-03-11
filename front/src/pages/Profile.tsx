import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Lock, Save, AlertCircle } from 'lucide-react';
import { authApi } from '../services/api';
import { logger } from '../utils/logger';

const Profile = () => {
    const [activeTab, setActiveTab] = useState<'personal' | 'security'>('personal');
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Form states
    const [personalForm, setPersonalForm] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        address: ''
    });

    const [passwordForm, setPasswordForm] = useState({
        passwordCurrent: '',
        password: '',
        passwordConfirm: ''
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const res = await authApi.getProfile();
            const userData = res.data.data.user;
            setUser(userData);
            setPersonalForm({
                first_name: userData.first_name || '',
                last_name: userData.last_name || '',
                email: userData.email || '',
                phone: userData.phone || '',
                address: userData.address || ''
            });
        } catch (err) {
            logger.error(`Failed to fetch profile: ${err}`);
        } finally {
            setLoading(false);
        }
    };

    const handlePersonalSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);
        try {
            const res = await authApi.updateProfile(personalForm);
            setUser(res.data.data.user);
            setMessage({ type: 'success', text: 'Profile updated successfully' });
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update profile' });
        }
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (passwordForm.password !== passwordForm.passwordConfirm) {
            setMessage({ type: 'error', text: 'New passwords do not match' });
            return;
        }

        try {
            await authApi.updatePassword({
                passwordCurrent: passwordForm.passwordCurrent,
                password: passwordForm.password,
                passwordConfirm: passwordForm.passwordConfirm
            });
            setMessage({ type: 'success', text: 'Password updated successfully' });
            setPasswordForm({ passwordCurrent: '', password: '', passwordConfirm: '' });
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update password' });
        }
    };

    if (loading && !user) return <div className="p-6">Loading profile...</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-[#1a5f4a]">My Profile</h1>

            {/* Tabs */}
            <div className="flex border-b border-slate-200">
                <button
                    onClick={() => { setActiveTab('personal'); setMessage(null); }}
                    className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'personal'
                        ? 'border-[#1a5f4a] text-[#1a5f4a]'
                        : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Personal Information
                </button>
                <button
                    onClick={() => { setActiveTab('security'); setMessage(null); }}
                    className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'security'
                        ? 'border-[#1a5f4a] text-[#1a5f4a]'
                        : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Security
                </button>
            </div>

            {/* Messages */}
            {message && (
                <div className={`p-4 rounded-lg flex items-center gap-2 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}>
                    <AlertCircle className="h-5 w-5" />
                    <span>{message.text}</span>
                </div>
            )}

            {/* Personal Info Tab */}
            {activeTab === 'personal' && (
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                    <form onSubmit={handlePersonalSubmit} className="space-y-6">
                        <div className="flex items-center gap-6 mb-8">
                            <div className="h-20 w-20 rounded-full bg-slate-200 flex items-center justify-center text-2xl font-bold text-[#1a5f4a]">
                                {user?.first_name?.[0]}
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">{user?.first_name} {user?.last_name}</h2>
                                <p className="text-slate-500 capitalize">{user?.role}</p>
                                <p className="text-sm text-slate-400">ID: {user?.user_id}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input
                                        type="text"
                                        value={personalForm.first_name}
                                        onChange={e => setPersonalForm({ ...personalForm, first_name: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1a5f4a]"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input
                                        type="text"
                                        value={personalForm.last_name}
                                        onChange={e => setPersonalForm({ ...personalForm, last_name: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1a5f4a]"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input
                                        type="email"
                                        value={personalForm.email}
                                        onChange={e => setPersonalForm({ ...personalForm, email: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1a5f4a]"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input
                                        type="text"
                                        value={personalForm.phone}
                                        onChange={e => setPersonalForm({ ...personalForm, phone: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1a5f4a]"
                                        placeholder="0912 345 6789"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button type="submit" className="flex items-center gap-2 px-6 py-2 bg-[#1a5f4a] text-white rounded-lg hover:bg-[#144a3a] transition-colors font-medium">
                                <Save className="h-4 w-4" />
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                    <form onSubmit={handlePasswordSubmit} className="space-y-6 max-w-md">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Current Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="password"
                                    value={passwordForm.passwordCurrent}
                                    onChange={e => setPasswordForm({ ...passwordForm, passwordCurrent: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1a5f4a]"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="password"
                                    value={passwordForm.password}
                                    onChange={e => setPasswordForm({ ...passwordForm, password: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1a5f4a]"
                                    required
                                    minLength={8}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Confirm New Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="password"
                                    value={passwordForm.passwordConfirm}
                                    onChange={e => setPasswordForm({ ...passwordForm, passwordConfirm: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1a5f4a]"
                                    required
                                    minLength={8}
                                />
                            </div>
                        </div>

                        <div className="pt-4">
                            <button type="submit" className="flex items-center gap-2 px-6 py-2 bg-[#1a5f4a] text-white rounded-lg hover:bg-[#144a3a] transition-colors font-medium">
                                <Save className="h-4 w-4" />
                                Update Password
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Profile;
