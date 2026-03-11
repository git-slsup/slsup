import { useState, useEffect } from 'react';
import { Megaphone, Calendar, ChevronRight, Search, Loader2, Bell } from 'lucide-react';
import { logger } from '../../utils/logger';
import { userApi } from '../../services/api';

const StudentAnnouncements = () => {
    const [announcements, setAnnouncements] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnnouncements = async () => {
            try {
                const res = await userApi.getAnnouncements();
                setAnnouncements(res.data.data.data);
            } catch (err) {
                logger.error(`Failed to fetch announcements: ${err}`);
            } finally {
                setLoading(false);
            }
        };

        fetchAnnouncements();
    }, []);

    const formatDate = (dateString: string | Date) => {
        if (!dateString) return 'No Date';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'No Date';

        return date.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#1a5f4a] flex items-center gap-2">
                <Bell className="h-6 w-6" />
                Announcements
            </h1>

            {loading ? (
                <div className="p-8 text-center text-slate-500">Loading announcements...</div>
            ) : announcements.length === 0 ? (
                <div className="p-8 text-center text-slate-500 bg-white rounded-lg shadow-sm">
                    No announcements found.
                </div>
            ) : (
                <div className="space-y-4">
                    {announcements.map((announcement: any, index: number) => (
                        <div key={index} className="bg-white rounded-lg shadow-sm border border-slate-100 p-6 transition-all hover:shadow-md">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="text-lg font-bold text-slate-800">{announcement.title}</h3>
                                <div className="flex items-center text-sm text-slate-500 gap-1 bg-slate-50 px-2 py-1 rounded">
                                    <Calendar className="h-4 w-4" />
                                    {formatDate(announcement.posted_at || announcement.createdAt)}
                                </div>
                            </div>
                            <div className="text-slate-600 leading-relaxed whitespace-pre-line">
                                {announcement.content}
                            </div>
                            {announcement.attachment && (
                                <div className="mt-4 pt-4 border-t border-slate-100">
                                    <a href="#" className="text-[#1a5f4a] text-sm font-medium hover:underline flex items-center gap-2">
                                        📎 Download Attachment
                                    </a>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default StudentAnnouncements;
