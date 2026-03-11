import React, { useState } from 'react';
import { HelpCircle, MessageSquare, AlertTriangle, Send } from 'lucide-react';
import { userApi } from '../../services/api';
import { logger } from '../../utils/logger';

const StudentSupport = () => {
    const [activeTab, setActiveTab] = useState<'feedback' | 'support'>('support');
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'general'
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [ticketNumber, setTicketNumber] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (activeTab === 'support') {
                const res = await userApi.submitSupportTicket(formData);
                setTicketNumber(res.data.data.data.ticket_number);
            } else {
                await userApi.submitCourseFeedback(formData);
            }
            setSubmitted(true);
            setFormData({ title: '', description: '', category: 'general' });
        } catch (err) {
            logger.error("Failed to submit", err);
            alert("Failed to submit. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (submitted) {
        return (
            <div className="max-w-xl mx-auto mt-10 p-8 bg-white rounded-lg shadow-sm border border-slate-100 text-center">
                <div className="inline-flex p-4 bg-green-100 text-green-600 rounded-full mb-4">
                    <Send className="h-8 w-8" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Request Submitted!</h2>
                <div className="text-slate-600 mb-6">
                    <p className="mb-2">Your {activeTab === 'support' ? 'support ticket' : 'feedback'} has been sent successfully.</p>
                    {activeTab === 'support' && (
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Your Ticket Number</p>
                            <p className="text-lg font-mono font-bold text-[#1a5f4a]">{ticketNumber}</p>
                            <p className="text-xs text-slate-500 mt-2">Please keep this for your reference. Our team will respond shortly.</p>
                        </div>
                    )}
                </div>
                <button
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-2 bg-[#1a5f4a] text-white rounded-lg hover:bg-[#144a3a] transition-colors"
                >
                    Submit Another
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-[#1a5f4a] flex items-center gap-2">
                <HelpCircle className="h-6 w-6" />
                Student Support Center
            </h1>

            <div className="flex gap-4 border-b border-slate-200">
                <button
                    onClick={() => setActiveTab('support')}
                    className={`pb-3 px-1 text-sm font-medium transition-colors relative ${activeTab === 'support' ? 'text-[#1a5f4a]' : 'text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Technical Support
                    {activeTab === 'support' && (
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#1a5f4a]" />
                    )}
                </button>
                <button
                    onClick={() => setActiveTab('feedback')}
                    className={`pb-3 px-1 text-sm font-medium transition-colors relative ${activeTab === 'feedback' ? 'text-[#1a5f4a]' : 'text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Course Feedback
                    {activeTab === 'feedback' && (
                        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#1a5f4a]" />
                    )}
                </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-100 p-6 md:p-8">
                <div className="flex items-start gap-4 mb-8 p-4 bg-slate-50 rounded-lg border border-slate-200">
                    {activeTab === 'support' ? (
                        <AlertTriangle className="h-6 w-6 text-orange-500 flex-shrink-0 mt-1" />
                    ) : (
                        <MessageSquare className="h-6 w-6 text-blue-500 flex-shrink-0 mt-1" />
                    )}
                    <div>
                        <h3 className="font-semibold text-slate-800 mb-1">
                            {activeTab === 'support' ? 'Having Technical Issues?' : 'Share Your Thoughts'}
                        </h3>
                        <p className="text-sm text-slate-600">
                            {activeTab === 'support'
                                ? 'Fill out the form below to report bugs, account issues, or access problems. We typically respond within 24 hours.'
                                : 'We value your feedback. Let us know how we can improve your learning experience.'}
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Category
                            </label>
                            <select
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#1a5f4a] focus:border-transparent outline-none transition-all"
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                            >
                                {activeTab === 'support' ? (
                                    <>
                                        <option value="general">General Inquiry</option>
                                        <option value="login">Login/Account Issue</option>
                                        <option value="bug">Report a Bug</option>
                                        <option value="feature">Feature Request</option>
                                    </>
                                ) : (
                                    <>
                                        <option value="general">General Feedback</option>
                                        <option value="course_content">Course Content</option>
                                        <option value="instructor">Instructor</option>
                                        <option value="facilities">Facilities</option>
                                    </>
                                )}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Subject
                            </label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#1a5f4a] focus:border-transparent outline-none transition-all"
                                placeholder={activeTab === 'support' ? "Brief description of the issue" : "Feedback topic"}
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Message
                        </label>
                        <textarea
                            required
                            rows={6}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#1a5f4a] focus:border-transparent outline-none transition-all resize-none"
                            placeholder={activeTab === 'support' ? "Please describe the issue in detail..." : "Your feedback details..."}
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-6 py-2.5 bg-[#1a5f4a] text-white font-medium rounded-lg hover:bg-[#144a3a] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {submitting ? 'Sending...' : (
                                <>
                                    <Send className="h-4 w-4" />
                                    Submit
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default StudentSupport;
