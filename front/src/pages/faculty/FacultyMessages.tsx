import React, { useState, useEffect } from 'react';
import { logger } from '../../utils/logger';
import { Mail, Edit, Star, Trash2, Send, MoreVertical, Loader2 } from 'lucide-react';
import { userApi } from '../../services/api';

const FacultyMessages = () => {
    const [messages, setMessages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState<any | null>(null);
    const [composeMode, setComposeMode] = useState(false);
    const [newMessage, setNewMessage] = useState({ to: '', subject: '', content: '' });
    const [sending, setSending] = useState(false);

    const fetchMessages = async () => {
        try {
            const userString = localStorage.getItem('user');
            const user = userString ? JSON.parse(userString) : null;
            if (user?.user_id) {
                // Fetching received messages
                const res = await userApi.getMessages(user.user_id);
                setMessages(res.data.data.data);
            }
        } catch (error) {
            logger.error(`Failed to fetch messages: ${error}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, []);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        setSending(true);
        try {
            const userString = localStorage.getItem('user');
            const user = userString ? JSON.parse(userString) : null;

            await userApi.sendMessage({
                sender_id: user.user_id,
                receiver_id: newMessage.to,
                subject: newMessage.subject,
                content: newMessage.content
            });

            alert(`Message sent to ${newMessage.to}`);
            setComposeMode(false);
            setNewMessage({ to: '', subject: '', content: '' });
            fetchMessages(); // Refresh if we want to see sent messages (though current list is received)
        } catch (err) {
            logger.error(`Failed to send message: ${err}`);
            alert("Failed to send message. Please ensure the Recipient ID is correct.");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col md:flex-row gap-6">
            {/* Message List */}
            <div className={`w-full md:w-1/3 bg-white rounded-lg shadow-sm border border-slate-200 flex flex-col ${selectedMessage || composeMode ? 'hidden md:flex' : ''}`}>
                <div className="p-4 border-b border-slate-200">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-[#1a5f4a]">Messages</h2>
                        <button
                            onClick={() => { setComposeMode(true); setSelectedMessage(null); }}
                            className="p-2 bg-[#1a5f4a] text-white rounded-full hover:bg-[#144a3a] transition-colors"
                        >
                            <Edit className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="p-8 text-center"><Loader2 className="h-8 w-8 animate-spin text-slate-300 mx-auto" /></div>
                    ) : messages.length === 0 ? (
                        <div className="p-12 text-center text-slate-400">
                            <Mail className="h-12 w-12 mx-auto mb-4 opacity-20" />
                            <p className="text-sm">No messages found.</p>
                        </div>
                    ) : (
                        messages.map((msg) => (
                            <div
                                key={msg._id}
                                onClick={() => { setSelectedMessage(msg); setComposeMode(false); }}
                                className={`p-4 border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors ${selectedMessage?._id === msg._id ? 'bg-emerald-50 border-l-4 border-l-[#1a5f4a]' : ''}`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <span className={`font-semibold text-sm ${!msg.is_read ? 'text-slate-900' : 'text-slate-600'}`}>
                                        {msg.sender_id?.first_name} {msg.sender_id?.last_name}
                                    </span>
                                    <span className="text-xs text-slate-400">
                                        {new Date(msg.sent_at || msg.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <h4 className={`text-sm mb-1 ${!msg.is_read ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                                    {msg.subject}
                                </h4>
                                <p className="text-xs text-slate-500 line-clamp-2">{msg.content}</p>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Message Content / Compose */}
            <div className={`w-full md:w-2/3 bg-white rounded-lg shadow-sm border border-slate-200 flex flex-col ${!selectedMessage && !composeMode ? 'hidden md:flex' : ''}`}>
                {composeMode ? (
                    <div className="flex-1 flex flex-col p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-slate-800">New Message</h3>
                            <button onClick={() => setComposeMode(false)} className="text-slate-400 hover:text-slate-600">Close</button>
                        </div>
                        <form onSubmit={handleSendMessage} className="flex-1 flex flex-col gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">To:</label>
                                <input
                                    type="text"
                                    value={newMessage.to}
                                    onChange={(e) => setNewMessage({ ...newMessage, to: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1a5f4a]"
                                    placeholder="Recipient User ID (e.g. STUD-2026-001)"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Subject:</label>
                                <input
                                    type="text"
                                    value={newMessage.subject}
                                    onChange={(e) => setNewMessage({ ...newMessage, subject: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1a5f4a]"
                                    placeholder="Subject"
                                    required
                                />
                            </div>
                            <div className="flex-1 flex flex-col">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Message:</label>
                                <textarea
                                    value={newMessage.content}
                                    onChange={(e) => setNewMessage({ ...newMessage, content: e.target.value })}
                                    className="w-full flex-1 min-h-[200px] px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1a5f4a] resize-none"
                                    placeholder="Type your message here..."
                                    required
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                <button type="button" onClick={() => setComposeMode(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                                <button type="submit" disabled={sending} className="px-6 py-2 bg-[#1a5f4a] text-white rounded-lg hover:bg-[#144a3a] flex items-center gap-2 disabled:opacity-50">
                                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                    Send Message
                                </button>
                            </div>
                        </form>
                    </div>
                ) : selectedMessage ? (
                    <div className="flex-1 flex flex-col">
                        <div className="p-6 border-b border-slate-200">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800 mb-1">{selectedMessage.subject}</h2>
                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                        <span className="font-medium">From: {selectedMessage.sender_id?.first_name} {selectedMessage.sender_id?.last_name}</span>
                                        <span className="text-slate-400">•</span>
                                        <span>{new Date(selectedMessage.sent_at || selectedMessage.createdAt).toLocaleString()}</span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-2 text-slate-400 hover:text-yellow-500 hover:bg-yellow-50 rounded-lg transition-colors"><Star className="h-5 w-5" /></button>
                                    <button className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="h-5 w-5" /></button>
                                    <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"><MoreVertical className="h-5 w-5" /></button>
                                </div>
                            </div>
                        </div>
                        <div className="flex-1 p-6 overflow-y-auto">
                            <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{selectedMessage.content}</p>
                        </div>
                        <div className="p-4 border-t border-slate-200 bg-slate-50">
                            <button onClick={() => { setComposeMode(true); setNewMessage({ to: selectedMessage.sender_id?._id || selectedMessage.sender_id, subject: `Re: ${selectedMessage.subject}`, content: '' }); }} className="text-sm font-medium text-[#1a5f4a] hover:underline">
                                Reply to this message
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                            <Send className="h-8 w-8 text-slate-300" />
                        </div>
                        <p className="text-lg font-medium">Select a message to read</p>
                        <p className="text-sm">or start a new conversation</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FacultyMessages;
