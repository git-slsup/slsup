import React, { useState, useEffect, useRef } from 'react';
import { logger } from '../../utils/logger';
import { Mail, Send, User, X, Loader2 } from 'lucide-react';
import { userApi } from '../../services/api';

const StudentMessages = () => {
    const [messages, setMessages] = useState<any[]>([]);
    const [enrollments, setEnrollments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isComposeOpen, setIsComposeOpen] = useState(false);
    const [sending, setSending] = useState(false);

    // Compose Form State
    const [selectedEnrollmentId, setSelectedEnrollmentId] = useState('');
    const [subject, setSubject] = useState('');
    const [content, setContent] = useState('');

    const isMounted = React.useRef(true);

    useEffect(() => {
        isMounted.current = true;
        return () => { isMounted.current = false; };
    }, []);

    const fetchMessages = async () => {
        try {
            const userString = localStorage.getItem('user');
            const user = userString ? JSON.parse(userString) : null;

            if (user?.user_id) {
                const res = await userApi.getMessages(user.user_id);
                if (isMounted.current) setMessages(res.data.data.data);
            }
        } catch (error) {
            logger.error(`Failed to fetch messages: ${error}`);
        } finally {
            if (isMounted.current) setLoading(false);
        }
    };

    const fetchEnrollments = async () => {
        try {
            const userString = localStorage.getItem('user');
            const user = userString ? JSON.parse(userString) : null;
            if (user?.user_id) {
                const res = await userApi.getStudentEnrollments(user.user_id);
                if (isMounted.current) setEnrollments(res.data.data.data);
            }
        } catch (error) {
            logger.error(`Failed to fetch enrollments: ${error}`);
        }
    };

    useEffect(() => {
        fetchMessages();
        fetchEnrollments();
    }, []);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedEnrollmentId || !content) return;

        setSending(true);
        try {
            const userString = localStorage.getItem('user');
            const user = userString ? JSON.parse(userString) : null;

            const selectedEnc = enrollments.find(e => e._id === selectedEnrollmentId);
            const instructorUserId = selectedEnc?.course_id?.instructor_id?.user_id?._id || selectedEnc?.course_id?.instructor_id?.user_id;

            if (!instructorUserId) {
                alert("Could not detect instructor for this subject.");
                return;
            }

            await userApi.sendMessage({
                sender_id: user.user_id,
                receiver_id: instructorUserId,
                subject: subject || `Inquiry: ${selectedEnc.course_id.course_title}`,
                content: content
            });

            setIsComposeOpen(false);
            setSubject('');
            setContent('');
            setSelectedEnrollmentId('');
            fetchMessages(); // Refresh list
        } catch (error) {
            logger.error(`Failed to send message: ${error}`);
            alert("Failed to send message. Please try again.");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-[#1a5f4a] flex items-center gap-2">
                    <Mail className="h-6 w-6" />
                    Messages
                </h1>
                <button
                    onClick={() => setIsComposeOpen(true)}
                    className="px-4 py-2 bg-[#1a5f4a] text-white rounded-lg hover:bg-[#144a3a] transition-colors flex items-center gap-2 text-sm font-medium"
                >
                    <Send className="h-4 w-4" />
                    Compose
                </button>
            </div>

            {loading ? (
                <div className="p-8 text-center text-slate-500">Loading messages...</div>
            ) : messages.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-lg shadow-sm border border-slate-100">
                    <div className="inline-flex p-4 bg-slate-50 rounded-full mb-4">
                        <Mail className="h-8 w-8 text-slate-300" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-800 mb-1">No messages yet</h3>
                    <p className="text-slate-500 text-sm">When faculty or admins send you messages, they will appear here.</p>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-sm border border-slate-100 divide-y divide-slate-100">
                    {messages.map((msg: any, index: number) => (
                        <div key={index} className="p-4 hover:bg-slate-50 transition-colors cursor-pointer flex gap-4">
                            <div className="h-10 w-10 rounded-full bg-[#1a5f4a]/10 flex items-center justify-center flex-shrink-0 text-[#1a5f4a]">
                                <User className="h-5 w-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className="text-sm font-bold text-slate-800 truncate">
                                        {msg.sender_id?.first_name ? `${msg.sender_id.first_name} ${msg.sender_id.last_name}` : 'Unknown Sender'}
                                    </h4>
                                    <span className="text-xs text-slate-500 whitespace-nowrap">
                                        {new Date(msg.sent_at || msg.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <h5 className="text-sm font-medium text-slate-700 mb-1 truncate">{msg.subject}</h5>
                                <p className="text-xs text-slate-500 line-clamp-2">{msg.content}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Compose Modal */}
            {isComposeOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h2 className="text-lg font-bold text-slate-800">New Message</h2>
                            <button onClick={() => setIsComposeOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSend} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Enrolled Subject</label>
                                <select
                                    required
                                    value={selectedEnrollmentId}
                                    onChange={(e) => setSelectedEnrollmentId(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1a5f4a]/20 focus:border-[#1a5f4a] outline-none transition-all text-sm"
                                >
                                    <option value="">Select a subject...</option>
                                    {enrollments.map((enc) => (
                                        <option key={enc._id} value={enc._id}>
                                            {enc.course_id?.course_title} ({enc.course_id?.instructor_id?.user_id?.first_name || 'Prof.'} {enc.course_id?.instructor_id?.user_id?.last_name || ''})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Subject / Topic</label>
                                <input
                                    type="text"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder="e.g. Question about Assignment 1"
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1a5f4a]/20 focus:border-[#1a5f4a] outline-none transition-all text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Message Content</label>
                                <textarea
                                    required
                                    rows={5}
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    placeholder="Type your message here..."
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1a5f4a]/20 focus:border-[#1a5f4a] outline-none transition-all text-sm resize-none"
                                />
                            </div>
                            <div className="pt-2 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsComposeOpen(false)}
                                    className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 font-medium text-sm transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={sending}
                                    className="flex-1 px-4 py-2 bg-[#1a5f4a] text-white rounded-lg hover:bg-[#144a3a] disabled:opacity-50 font-medium text-sm transition-colors flex items-center justify-center gap-2"
                                >
                                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                    Send Message
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentMessages;
