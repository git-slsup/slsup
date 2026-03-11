import { useState, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';
import { logger } from '../../utils/logger';
import { userApi } from '../../services/api';

const StudentGrades = () => {
    const [grades, setGrades] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchGrades = async () => {
            try {
                const studentId = localStorage.getItem('student_id');
                const userString = localStorage.getItem('user');
                const user = userString ? JSON.parse(userString) : null;

                let targetStudentId = studentId;

                if (!targetStudentId && user?.user_id) {
                    const profileRes = await userApi.getStudentByUserId(user.user_id);
                    if (profileRes.data.results > 0) {
                        targetStudentId = profileRes.data.data.data[0].student_id;
                    }
                }

                if (targetStudentId) {
                    const res = await userApi.getStudentGrades(targetStudentId);
                    setGrades(res.data.data.data);
                }
            } catch (err) {
                logger.error(`Failed to fetch grades: ${err}`);
            } finally {
                setLoading(false);
            }
        };

        fetchGrades();
    }, []);

    // Helper to calculate GWA (if needed, or just display units)
    // For now simplistic

    if (loading) return <div className="p-6">Loading grades...</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#1a5f4a]">My Grades</h1>

            {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm text-slate-500 mb-1">General Weighted Average</p>
                        <h3 className="text-3xl font-bold text-[#1a5f4a]">1.15</h3>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center text-[#1a5f4a]">
                        <Award className="h-6 w-6" />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm text-slate-500 mb-1">Total Units Earned</p>
                        <h3 className="text-3xl font-bold text-[#1a5f4a]">18.0</h3>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                        <BookOpen className="h-6 w-6" />
                    </div>
                </div>
            </div> */}

            <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-slate-800">First Semester, A.Y. 2025-2026</h2>
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Final</span>
                </div>

                {grades.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">No grades records found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Course Code</th>
                                    {/* <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</th> */}
                                    <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Midterm</th>
                                    <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Final</th>
                                    <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Re-Exam</th>
                                    <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Remarks</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {grades.map((grade, index) => (
                                    <tr key={index} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <div className="text-sm font-bold text-slate-900">{grade.course_id?.course_id || grade.course_id}</div>
                                                <div className="text-xs text-slate-500">{grade.course_id?.course_title}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-slate-600">
                                            {grade.midterm || '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-bold text-slate-900">
                                            {grade.final || '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-slate-600">
                                            {grade.re_exam || '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${grade.remarks?.toLowerCase().includes('pass') ? 'bg-green-100 text-green-800' :
                                                grade.remarks?.toLowerCase().includes('fail') ? 'bg-red-100 text-red-800' :
                                                    'bg-slate-100 text-slate-600'
                                                }`}>
                                                {grade.remarks || '-'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                    <h4 className="text-sm font-semibold text-blue-900 mb-1">Grading System Note</h4>
                    <p className="text-xs text-blue-700 leading-relaxed">
                        Grades are final once posted. If you believe there is an error in your computation, please contact your instructor immediately.
                        Inc (Incomplete) marks must be completed within one academic year.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default StudentGrades;
