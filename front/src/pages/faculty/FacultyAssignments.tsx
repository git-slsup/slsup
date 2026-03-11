import { useState, useEffect, useCallback } from 'react';
import { BookOpen, Clock, Search, FileText, Loader2, ExternalLink, XCircle, CheckCircle, AlertCircle } from 'lucide-react';
import { logger } from '../../utils/logger';
import { userApi } from '../../services/api';

const FacultyAssignments = () => {
    const [assignments, setAssignments] = useState<any[]>([]);
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const userString = localStorage.getItem('user');
            const user = userString ? JSON.parse(userString) : null;

            if (user?.user_id) {
                const facultyRes = await userApi.getFacultyByUserId(user.user_id);
                const faculty = facultyRes.data.data.data[0];

                if (faculty) {
                    const coursesRes = await userApi.getCoursesByInstructor(faculty.faculty_id);
                    const facultyCourses = coursesRes.data.data.data;

                    const assignmentsRes = await userApi.getAssignments();
                    const allAssignments = assignmentsRes.data.data.data;

                    const courseIds = new Set(facultyCourses.map((c: any) => c.course_id?._id || c.course_id));
                    const myAssignments = allAssignments.filter((a: any) => courseIds.has(a.course_id?._id || a.course_id));
                    setAssignments(myAssignments);
                }
            }
        } catch (err) {
            logger.error(`Failed to fetch assignments: ${err}`);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const fetchSubmissions = async (assignmentId: string) => {
        try {
            setSubmitting(true);
            const res = await userApi.getSubmissions({ assignment_id: assignmentId });
            setSubmissions(res.data.data.data);
        } catch (err) {
            logger.error(`Failed to fetch submissions: ${err}`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleSelectAssignment = (assignment: any) => {
        setSelectedAssignment(assignment);
        fetchSubmissions(assignment._id || assignment.id);
    };

    const handleUpdateStatus = async (submissionId: string, status: 'accepted' | 'rejected', score?: number) => {
        try {
            await userApi.updateSubmissionStatus(submissionId, { status, score });
            setSubmissions(prev => prev.map(s => s._id === submissionId ? { ...s, status } : s));
        } catch (err) {
            logger.error(`Failed to update status: ${err}`);
            alert("Failed to update status. Please try again.");
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'accepted': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'rejected': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-amber-100 text-amber-700 border-amber-200';
        }
    };

    const filteredAssignments = assignments.filter(a =>
        a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.course_id?.course_title?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-[#1a5f4a] flex items-center gap-2">
                    <FileText className="h-6 w-6" />
                    Assignment Submissions
                </h1>

                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search assignments..."
                        className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#1a5f4a] outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-4">
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider px-1">My Assignments</h2>
                    {loading ? (
                        <div className="p-8 text-center bg-white rounded-xl border border-slate-100">
                            <Loader2 className="h-6 w-6 animate-spin mx-auto text-[#1a5f4a]" />
                        </div>
                    ) : filteredAssignments.length === 0 ? (
                        <div className="p-8 text-center bg-white rounded-xl border border-slate-100 text-slate-500 text-sm">
                            No assignments found.
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {filteredAssignments.map((assignment: any) => (
                                <button
                                    key={assignment._id}
                                    onClick={() => handleSelectAssignment(assignment)}
                                    className={`w-full text-left p-4 rounded-xl border transition-all ${selectedAssignment?._id === assignment._id
                                        ? 'bg-[#1a5f4a] text-white border-[#1a5f4a] shadow-md'
                                        : 'bg-white text-slate-700 border-slate-100 hover:border-slate-300 hover:shadow-sm'
                                        }`}
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${selectedAssignment?._id === assignment._id ? 'bg-white/20' : 'bg-slate-100 text-slate-500'
                                            }`}>
                                            {assignment.course_id?.course_id || 'ID'}
                                        </span>
                                        <Clock className="h-3 w-3 opacity-60" />
                                    </div>
                                    <h3 className="font-bold truncate">{assignment.title}</h3>
                                    <p className={`text-xs mt-1 ${selectedAssignment?._id === assignment._id ? 'text-white/80' : 'text-slate-500'}`}>
                                        Due: {new Date(assignment.due_date).toLocaleDateString()}
                                    </p>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="lg:col-span-2 space-y-4">
                    {!selectedAssignment ? (
                        <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400">
                            <BookOpen className="h-12 w-12 mb-3 opacity-20" />
                            <p className="font-medium">Select an assignment to view submissions</p>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full">
                            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">{selectedAssignment.title}</h2>
                                    <p className="text-sm text-slate-500">{selectedAssignment.course_id?.course_title}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter block">Total Submissions</span>
                                    <span className="text-xl font-bold text-[#1a5f4a]">{submissions.length}</span>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6">
                                {submitting ? (
                                    <div className="h-full flex items-center justify-center">
                                        <Loader2 className="h-8 w-8 animate-spin text-[#1a5f4a]" />
                                    </div>
                                ) : submissions.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12">
                                        <FileText className="h-12 w-12 mb-3 opacity-20" />
                                        <p>No submissions yet for this assignment.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {submissions.map((submission: any) => (
                                            <div key={submission._id} className="p-4 rounded-xl border border-slate-100 hover:shadow-sm transition-shadow bg-slate-50/30">
                                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-[#1a5f4a]">
                                                            {submission.student_id?.first_name?.[0] || 'S'}
                                                        </div>
                                                        <div>
                                                            <h4 className="font-bold text-slate-800">
                                                                {submission.student_id?.first_name} {submission.student_id?.last_name}
                                                            </h4>
                                                            <p className="text-xs text-slate-500">
                                                                Submitted on {new Date(submission.submitted_at).toLocaleString()}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusStyle(submission.status)}`}>
                                                        {submission.status.toUpperCase()}
                                                    </div>
                                                </div>

                                                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
                                                    <a
                                                        href={submission.file_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-2 text-sm font-semibold text-[#1a5f4a] hover:underline"
                                                    >
                                                        <ExternalLink className="h-4 w-4" />
                                                        View Document: {submission.file_name}
                                                    </a>

                                                    <div className="flex items-center gap-2">
                                                        {submission.status === 'pending' || submission.status === 'rejected' ? (
                                                            <>
                                                                <button
                                                                    onClick={() => handleUpdateStatus(submission._id, 'rejected')}
                                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1 text-sm font-bold"
                                                                >
                                                                    <XCircle className="h-5 w-5" />
                                                                    Reject
                                                                </button>
                                                                <button
                                                                    onClick={() => handleUpdateStatus(submission._id, 'accepted')}
                                                                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2 text-sm font-bold shadow-sm"
                                                                >
                                                                    <CheckCircle className="h-5 w-5" />
                                                                    Accept
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleUpdateStatus(submission._id, 'rejected')}
                                                                className="text-xs text-slate-400 hover:text-red-600 underline"
                                                            >
                                                                Mark as Reject
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FacultyAssignments;
