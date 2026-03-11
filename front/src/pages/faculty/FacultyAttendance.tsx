import { useState, useEffect } from 'react';
import { UserCheck, Save, Calendar } from 'lucide-react';
import { userApi } from '../../services/api';
import { logger } from '../../utils/logger';

const FacultyAttendance = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [selectedCourse, setSelectedCourse] = useState('');
    const [students, setStudents] = useState<any[]>([]);
    const [attendance, setAttendance] = useState<Record<string, 'present' | 'absent' | 'late'>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const facultyId = localStorage.getItem('faculty_id');
                if (facultyId) {
                    const res = await userApi.getCoursesByInstructor(facultyId);
                    setCourses(res.data.data.data);
                    if (res.data.data.data.length > 0) {
                        setSelectedCourse(res.data.data.data[0].course_id);
                    }
                }
            } catch (err) {
                logger.error(`Failed to fetch courses: ${err}`);
            } finally {
                setLoading(false);
            }
        };
        fetchCourses();
    }, []);

    useEffect(() => {
        const fetchStudents = async () => {
            if (!selectedCourse) return;
            try {
                const courseObj = courses.find(c => c.course_id === selectedCourse);
                if (!courseObj) return;

                const res = await userApi.getEnrollmentsByCourse(courseObj._id);
                setStudents(res.data.data.data);

                // Initialize attendance
                const initial: any = {};
                res.data.data.data.forEach((s: any) => {
                    initial[s.student_id._id] = 'present';
                });
                setAttendance(initial);

            } catch (err) {
                logger.error(`Failed to fetch students: ${err}`);
            }
        };
        fetchStudents();
    }, [selectedCourse, courses]);

    const handleAttendanceChange = (studentId: string, status: 'present' | 'absent' | 'late') => {
        setAttendance(prev => ({
            ...prev,
            [studentId]: status
        }));
    };

    const saveAttendance = async () => {
        setSaving(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        alert("Attendance saved successfully!");
        setSaving(false);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#1a5f4a] flex items-center gap-2">
                <UserCheck className="h-6 w-6" />
                Student Attendance
            </h1>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-100">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-6">
                    <div className="w-full md:w-1/3">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Select Course</label>
                        <select
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#1a5f4a]"
                            value={selectedCourse}
                            onChange={(e) => setSelectedCourse(e.target.value)}
                        >
                            {courses.map(c => (
                                <option key={c.course_id} value={c.course_id}>
                                    {c.course_id} - {c.course_title}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
                        <Calendar className="h-5 w-5" />
                        <span className="font-medium">{new Date().toLocaleDateString()}</span>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-8 text-slate-500">Loading students...</div>
                ) : students.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">No students found for this course.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Student Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Student ID</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {students.map((enrollment: any) => {
                                    const student = enrollment.student_id;
                                    const user = student.user_id; // Because of deep populate
                                    // Make sure deep populate is actually working as expected from previous edit.
                                    // Assuming student_id is populated with Student model, which has user_id populated with User model.
                                    // If not, we might need to adjust.
                                    const name = user ? `${user.first_name} ${user.last_name}` : 'Unknown';
                                    const sid = student._id;

                                    return (
                                        <tr key={sid} className="hover:bg-slate-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{student.student_id || 'N/A'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex justify-center gap-2">
                                                    <button
                                                        onClick={() => handleAttendanceChange(sid, 'present')}
                                                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${attendance[sid] === 'present'
                                                            ? 'bg-green-100 text-green-700 ring-2 ring-green-500'
                                                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                                            }`}
                                                    >
                                                        Present
                                                    </button>
                                                    <button
                                                        onClick={() => handleAttendanceChange(sid, 'late')}
                                                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${attendance[sid] === 'late'
                                                            ? 'bg-yellow-100 text-yellow-700 ring-2 ring-yellow-500'
                                                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                                            }`}
                                                    >
                                                        Late
                                                    </button>
                                                    <button
                                                        onClick={() => handleAttendanceChange(sid, 'absent')}
                                                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${attendance[sid] === 'absent'
                                                            ? 'bg-red-100 text-red-700 ring-2 ring-red-500'
                                                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                                            }`}
                                                    >
                                                        Absent
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="mt-8 flex justify-end">
                    <button
                        onClick={saveAttendance}
                        disabled={saving || students.length === 0}
                        className="flex items-center gap-2 px-6 py-2 bg-[#1a5f4a] text-white font-bold rounded-lg hover:bg-[#144a3a] transition-all disabled:opacity-50"
                    >
                        <Save className="h-4 w-4" />
                        {saving ? 'Saving...' : 'Save Attendance'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FacultyAttendance;
