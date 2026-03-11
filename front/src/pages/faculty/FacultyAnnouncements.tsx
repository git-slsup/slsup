import { useState, useEffect, useCallback } from 'react';
import { Megaphone, Plus, Search, Trash2, Loader2, X, CheckCircle, AlertCircle } from 'lucide-react';
import { logger } from '../../utils/logger';
import { userApi } from '../../services/api';

const FacultyAnnouncements = () => {
    const [announcements, setAnnouncements] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const [formData, setFormData] = useState({
        title: '',
        content: '',
        status: 'published'
    });

    const fetchAnnouncements = useCallback(async () => {
        try {
            setLoading(true);
            const res = await userApi.getAnnouncements();
            // In a real app, we might want to filter announcements "posted_by" current user
            // But for now, let's show all and the faculty can see what's posted.
            setAnnouncements(res.data.data.data);
        } catch (err) {
            logger.error(`Failed to fetch announcements: ${err}`);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAnnouncements();
    }, [fetchAnnouncements]);

    const handleOpenModal = () => {
        setFormData({ title: '', content: '', status: 'published' });
        setIsModalOpen(true);
        setMessage(null);
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this announcement?")) return;

        try {
            await userApi.deleteAnnouncement(id);
            setAnnouncements(prev => prev.filter(a => a._id !== id));
        } catch (err) {
            logger.error(`Failed to delete announcement: ${err}`);
            alert("Failed to delete announcement.");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setMessage(null);

        try {
            const userString = localStorage.getItem('user');
            const user = userString ? JSON.parse(userString) : null;

            if (!user?.user_id) throw new Error("User not found");

            const submissionData = {
                ...formData,
                posted_by: user.user_id,
                _id: `ann-${Date.now()}` // Frontend generated ID if needed, though backend handles it
            };

            await userApi.createAnnouncement(submissionData);
            setMessage({ type: 'success', text: 'Announcement posted successfully!' });

            // Refresh list
            fetchAnnouncements();

            setTimeout(() => {
                setIsModalOpen(false);
                setMessage(null);
            }, 1500);
        } catch (err: any) {
            logger.error(`Failed to create announcement: ${err}`);
            setMessage({
                type: 'error',
                text: err.response?.data?.message || 'Failed to post announcement.'
            });
        } finally {
            setSubmitting(false);
        }
    };

    const filteredAnnouncements = announcements.filter(a =>
        a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.content.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-[#1a5f4a] flex items-center gap-2">
                    <Megaphone className="h-6 w-6" />
                    Manage Announcements
                </h1>

                <div className="flex w-full sm:w-auto gap-3">
                    <div className="relative flex-1 sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search announcements..."
                            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#1a5f4a] outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={handleOpenModal}
                        className="bg-[#1a5f4a] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#144a3a] transition-colors flex items-center gap-2 shadow-sm whitespace-nowrap"
                    >
                        <Plus className="h-4 w-4" />
                        New Post
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-slate-100 shadow-sm">
                    <Loader2 className="h-10 w-10 animate-spin mx-auto text-[#1a5f4a] mb-3" />
                    <p className="text-slate-500">Loading your announcements...</p>
                </div>
            ) : filteredAnnouncements.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-slate-100 shadow-sm">
                    <Megaphone className="h-12 w-12 mx-auto text-slate-200 mb-3" />
                    <p className="text-slate-500">No announcements found. Post your first one!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredAnnouncements.map((item: any) => (
                        <div key={item._id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative group">
                            <div className="flex justify-between items-start mb-3">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${item.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                    }`}>
                                    {item.status}
                                </span>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => handleDelete(item._id)}
                                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 mb-2">{item.title}</h3>
                            <p className="text-sm text-slate-600 line-clamp-3 mb-4">{item.content}</p>
                            <div className="pt-4 border-t border-slate-50 flex justify-between items-center text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                                <span>{new Date(item.posted_at || item.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
                                <span>{item.posted_by?.first_name ? `By ${item.posted_by.first_name}` : 'Faculty Member'}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                <Plus className="h-5 text-[#1a5f4a]" />
                                New Announcement
                            </h3>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-slate-700">Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1a5f4a] outline-none transition-all"
                                    placeholder="Announcement Title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-slate-700">Content</label>
                                <textarea
                                    required
                                    rows={5}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1a5f4a] outline-none transition-all resize-none"
                                    placeholder="Write your announcement details here..."
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-slate-700">Status</label>
                                <select
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1a5f4a] outline-none transition-all"
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                                >
                                    <option value="published">Published</option>
                                    <option value="draft">Draft</option>
                                </select>
                            </div>

                            {message && (
                                <div className={`p-4 rounded-xl text-sm font-bold flex items-center gap-2 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                                    }`}>
                                    {message.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                                    {message.text}
                                </div>
                            )}

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                                    disabled={submitting}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2.5 bg-[#1a5f4a] text-white font-bold rounded-xl hover:bg-[#144a3a] transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/10"
                                    disabled={submitting}
                                >
                                    {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Post Announcement'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FacultyAnnouncements;
