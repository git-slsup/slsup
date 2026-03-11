import React, { useState, useEffect } from 'react';
import { Calendar, Clock, FileText, CheckCircle, AlertCircle, Search, Filter, Loader2, Upload, BookOpen, X } from 'lucide-react';
import { logger } from '../../utils/logger';
import { userApi } from '../../services/api';

const StudentAssignments = () => {
    const [assignments, setAssignments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
    const [file, setFile] = useState<File | null>(null);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const fetchData = React.useCallback(async () => {
        try {
            setLoading(true);
            const studentId = localStorage.getItem('student_id');

            // 1. Fetch Assignments
            const assignmentsRes = await userApi.getAssignments();
            const allAssignments = assignmentsRes.data.data.data;

            // 2. Fetch Submissions if studentId exists
            let mySubmissions: any[] = [];
            if (studentId) {
                const submissionsRes = await userApi.getStudentAssignments(studentId);
                mySubmissions = submissionsRes.data.data.data;
            }

            // 3. Filter out submitted assignments (only if status is pending or accepted)
            const submittedIds = new Set(
                mySubmissions
                    .filter(s => s.status === 'pending' || s.status === 'accepted')
                    .map(s => s.assignment_id?._id || s.assignment_id)
            );
            const pendingAssignments = allAssignments.filter((a: any) => !submittedIds.has(a._id));

            setAssignments(allAssignments);
        } catch (err) {
            logger.error(`Failed to fetch assignments: ${err}`);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !selectedAssignment) return;

        setSubmitting(true);
        setMessage(null);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('assignment_id', selectedAssignment._id);

        try {
            await userApi.submitAssignment(formData);
            setMessage({ type: 'success', text: 'Assignment submitted successfully!' });
            setFile(null);

            // Refresh list
            fetchData();

            setTimeout(() => {
                setIsModalOpen(false);
                setMessage(null);
            }, 2000);
        } catch (err: any) {
            logger.error(`Submission failed: ${err}`);
            setMessage({
                type: 'error',
                text: err.response?.data?.message || 'Failed to submit assignment. Please try again.'
            });
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusColor = (deadline: string) => {
        const now = new Date();
        const due = new Date(deadline);
        const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return 'text-red-600 bg-red-50';
        if (diffDays <= 3) return 'text-orange-600 bg-orange-50';
        return 'text-emerald-600 bg-emerald-50';
    };

    const getDaysLeft = (deadline: string) => {
        const now = new Date();
        const due = new Date(deadline);
        const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return 'Overdue';
        if (diffDays === 0) return 'Due Today';
        return `${diffDays} days left`;
    };

    const openSubmitModal = (assignment: any) => {
        setSelectedAssignment(assignment);
        setIsModalOpen(true);
        setMessage(null);
        setFile(null);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#1a5f4a] flex items-center gap-2">
                <BookOpen className="h-6 w-6" />
                Assignments
            </h1>

            {loading ? (
                <div className="p-8 text-center text-slate-500">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-[#1a5f4a]" />
                    Loading assignments...
                </div>
            ) : assignments.length === 0 ? (
                <div className="p-8 text-center text-slate-500 bg-white rounded-lg shadow-sm">
                    No assignments found due.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {assignments.map((assignment: any, index: number) => {
                        const statusClass = getStatusColor(assignment.deadline || assignment.due_date);
                        const daysLeft = getDaysLeft(assignment.deadline || assignment.due_date);

                        return (
                            <div key={index} className="bg-white rounded-lg shadow-sm border border-slate-100 p-6 flex flex-col sm:flex-row justify-between gap-4 hover:shadow-md transition-shadow">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${statusClass}`}>
                                            {daysLeft}
                                        </span>
                                        <span className="text-xs text-slate-500 font-medium px-2 py-0.5 bg-slate-100 rounded">
                                            {assignment.course_id?.course_id || 'Course'}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-800 mb-1">{assignment.title}</h3>
                                    <p className="text-sm text-slate-600 line-clamp-2 mb-3">{assignment.description}</p>
                                    <div className="flex items-center gap-4 text-xs text-slate-500">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-4 w-4" />
                                            Due: {new Date(assignment.deadline || assignment.due_date).toLocaleDateString()}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="h-4 w-4" />
                                            11:59 PM
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => openSubmitModal(assignment)}
                                        className="px-4 py-2 bg-[#1a5f4a] text-white text-sm font-semibold rounded hover:bg-[#144a3a] transition-colors whitespace-nowrap flex items-center gap-2"
                                    >
                                        <Upload className="h-4 w-4" />
                                        Submit
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Submission Modal */}
            {isModalOpen && selectedAssignment && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                <Upload className="h-5 w-5 text-[#1a5f4a]" />
                                Submit Assignment
                            </h3>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Assignment</h4>
                                <p className="text-lg font-bold text-slate-800">{selectedAssignment.title}</p>
                                <p className="text-xs text-slate-500 mt-1">
                                    {selectedAssignment.course_id?.course_id} • Due: {new Date(selectedAssignment.deadline || selectedAssignment.due_date).toLocaleDateString()}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-slate-700">Upload File</label>
                                <div className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${file ? 'border-[#1a5f4a] bg-emerald-50' : 'border-slate-200 hover:border-slate-300'}`}>
                                    <input
                                        type="file"
                                        onChange={handleFileChange}
                                        className="hidden"
                                        id="assignment-file"
                                        required
                                    />
                                    <label htmlFor="assignment-file" className="cursor-pointer space-y-2 block">
                                        {file ? (
                                            <div className="flex flex-col items-center">
                                                <FileText className="h-10 w-10 text-[#1a5f4a] mb-2" />
                                                <span className="text-sm font-medium text-slate-800 truncate max-w-[200px]">
                                                    {file.name}
                                                </span>
                                                <span className="text-xs text-slate-500">
                                                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center">
                                                <Upload className="h-10 w-10 text-slate-400 mb-2" />
                                                <span className="text-sm font-medium text-slate-600">Click to select or drag and drop</span>
                                                <span className="text-xs text-slate-400">PDF, Word, Text, or Images (Max 10MB)</span>
                                            </div>
                                        )}
                                    </label>
                                </div>
                            </div>

                            {message && (
                                <div className={`p-3 rounded-lg text-sm font-medium flex items-center gap-2 ${message.type === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                    {message.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <X className="h-4 w-4" />}
                                    {message.text}
                                </div>
                            )}

                            <div className="pt-2 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 font-semibold rounded-lg hover:bg-slate-50 transition-colors"
                                    disabled={submitting}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-[#1a5f4a] text-white font-semibold rounded-lg hover:bg-[#144a3a] transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
                                    disabled={!file || submitting}
                                >
                                    {submitting ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Uploading...
                                        </>
                                    ) : (
                                        'Upload & Submit'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentAssignments;
