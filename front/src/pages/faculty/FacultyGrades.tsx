import { useState, useEffect } from 'react';
import { Search, Save } from 'lucide-react';
import { userApi } from '../../services/api';
import { logger } from '../../utils/logger';

import { useLocation } from 'react-router-dom';

const FacultyGrades = () => {
    const location = useLocation();
    const [selectedCourse, setSelectedCourse] = useState(location.state?.courseId || '');

    const [courses, setCourses] = useState<any[]>([]);
    const [students, setStudents] = useState<any[]>([]);
    const [grades, setGrades] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Track edited grades locally before saving
    // key: student_id, value: { midterm, final, re_exam, remarks, grade_id (if exists) }
    const [editedGrades, setEditedGrades] = useState<Record<string, any>>({});

    // Fetch Faculty Courses
    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const facultyId = localStorage.getItem('faculty_id');
                const userString = localStorage.getItem('user');
                const user = userString ? JSON.parse(userString) : null;

                let targetFacultyId = facultyId;

                if (!targetFacultyId && user?.user_id) {
                    const profileRes = await userApi.getFacultyByUserId(user.user_id);
                    if (profileRes.data.results > 0) {
                        targetFacultyId = profileRes.data.data.data[0].faculty_id;
                    }
                }

                if (targetFacultyId) {
                    const res = await userApi.getCoursesByInstructor(targetFacultyId);
                    setCourses(res.data.data.data);

                    // If no course selected via state, select first one
                    if (!selectedCourse && res.data.data.data.length > 0) {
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

    // Fetch Students and Grades
    useEffect(() => {
        const fetchData = async () => {
            if (!selectedCourse) return;
            setLoading(true);
            try {
                const courseObj = courses.find(c => c.course_id === selectedCourse);
                if (!courseObj) {
                    setLoading(false);
                    return;
                }

                // 1. Get Enrollments (Students) - Pass actual object _id
                const enrollRes = await userApi.getEnrollmentsByCourse(courseObj._id);
                setStudents(enrollRes.data.data.data);

                // 2. Get Grades for this course
                const gradesRes = await userApi.getGradesByCourse(courseObj._id);
                setGrades(gradesRes.data.data.data);

                // Reset edits when course changes
                setEditedGrades({});

            } catch (err) {
                logger.error(`Failed to fetch class data: ${err}`);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [selectedCourse, courses]);

    const handleGradeChange = (studentId: string, field: string, value: string) => {
        setEditedGrades(prev => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                [field]: value
            }
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const courseObj = courses.find(c => c.course_id === selectedCourse);
            if (!courseObj) return;

            // Process all edited grades
            const promises = Object.keys(editedGrades).map(async (studentId) => {
                const edits = editedGrades[studentId];
                const existingGrade = grades.find(g => g.student_id?._id === studentId || g.student_id === studentId); // handle populated vs unpopulated

                const payload = {
                    student_id: studentId,
                    course_id: courseObj._id,
                    semester: courseObj.semester,
                    academic_year: courseObj.academic_year,
                    ...edits
                };

                // If grade exists, update it. Else create it.
                // Note: The UI logic below needs to populate 'existingGrade' correctly to know if we have an ID to update.
                // Ideally, 'grades' state has the _id.

                if (existingGrade?._id) {
                    return userApi.updateGrade(existingGrade._id, payload);
                } else {
                    return userApi.saveGrade(payload);
                }
            });

            await Promise.all(promises);

            // Refresh data
            const gradesRes = await userApi.getGradesByCourse(courseObj._id);
            setGrades(gradesRes.data.data.data);
            setEditedGrades({});
            alert("Grades saved successfully!");

        } catch (err) {
            logger.error(`Failed to save grades: ${err}`);
            alert("Failed to save grades. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const getStudentGrade = (studentId: string) => {
        // Handle potential population of student_id in grade record
        return grades.find(g => (g.student_id?._id === studentId || g.student_id === studentId));
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#1a5f4a]">Grade Management</h1>
                    <p className="text-sm text-slate-500">Input and submit student grades</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleSave}
                        disabled={saving || Object.keys(editedGrades).length === 0}
                        className={`flex items-center gap-2 px-4 py-2 text-white text-sm font-medium rounded-lg transition-colors ${saving || Object.keys(editedGrades).length === 0 ? 'bg-slate-400 cursor-not-allowed' : 'bg-[#1a5f4a] hover:bg-[#144a3a]'}`}
                    >
                        <Save className="h-4 w-4" />
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200">
                <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-50">
                    <div className="w-full md:w-auto flex items-center gap-3">
                        <label className="text-sm font-medium text-slate-700">Select Course:</label>
                        <select
                            value={selectedCourse}
                            onChange={(e) => setSelectedCourse(e.target.value)}
                            className="p-2 border border-slate-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-[#1a5f4a] min-w-[200px]"
                        >
                            {courses.map(c => (
                                <option key={c._id} value={c.course_id}>{c.course_id} - {c.course_title}</option>
                            ))}
                        </select>
                    </div>

                    <div className="relative w-full md:w-auto">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search student..."
                            className="pl-9 pr-4 py-2 w-full border border-slate-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-[#1a5f4a]"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-white text-slate-700 font-semibold border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">Student ID</th>
                                <th className="px-6 py-4">Name</th>
                                <th className="px-6 py-4 w-32 text-center">Midterm</th>
                                <th className="px-6 py-4 w-32 text-center">Final</th>
                                <th className="px-6 py-4 w-32 text-center">Re-exam</th>
                                <th className="px-6 py-4 text-center">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">Loading data...</td>
                                </tr>
                            ) : students.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">No students found.</td>
                                </tr>
                            ) : (
                                students.map((enrollment, index) => {
                                    const student = enrollment.student_id; // Populated
                                    // Handle cases where student might be null or structure differs
                                    const user = student?.user_id;
                                    const studentIdStr = student?._id || enrollment.student_id; // Robust fallback

                                    const gradeRecord = getStudentGrade(studentIdStr);
                                    const edits = editedGrades[studentIdStr] || {};

                                    const midterm = edits.midterm !== undefined ? edits.midterm : (gradeRecord?.midterm || '');
                                    const final = edits.final !== undefined ? edits.final : (gradeRecord?.final || '');
                                    const re_exam = edits.re_exam !== undefined ? edits.re_exam : (gradeRecord?.re_exam || '');
                                    const remarks = edits.remarks !== undefined ? edits.remarks : (gradeRecord?.remarks || '');

                                    return (
                                        <tr key={index} className="hover:bg-slate-50">
                                            <td className="px-6 py-3 font-medium text-slate-700">{student?.student_id || 'N/A'}</td>
                                            <td className="px-6 py-3 text-slate-800">
                                                {user ? `${user.last_name}, ${user.first_name}` : 'Unknown Student'}
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                <input
                                                    type="number"
                                                    value={midterm}
                                                    onChange={(e) => handleGradeChange(studentIdStr, 'midterm', e.target.value)}
                                                    placeholder="-"
                                                    step="0.01"
                                                    min="0"
                                                    max="5.00"
                                                    className="w-20 p-1 text-center border border-slate-300 rounded focus:border-[#1a5f4a] outline-none"
                                                />
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                <input
                                                    type="number"
                                                    value={final}
                                                    onChange={(e) => handleGradeChange(studentIdStr, 'final', e.target.value)}
                                                    placeholder="-"
                                                    step="0.01"
                                                    min="0"
                                                    max="5.00"
                                                    className="w-20 p-1 text-center border border-slate-300 rounded focus:border-[#1a5f4a] outline-none"
                                                />
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                <input
                                                    type="number"
                                                    value={re_exam}
                                                    onChange={(e) => handleGradeChange(studentIdStr, 're_exam', e.target.value)}
                                                    placeholder="-"
                                                    step="0.01"
                                                    min="0"
                                                    max="5.00"
                                                    className="w-20 p-1 text-center border border-slate-300 rounded focus:border-[#1a5f4a] outline-none"
                                                />
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                <input
                                                    type="text"
                                                    value={remarks}
                                                    onChange={(e) => handleGradeChange(studentIdStr, 'remarks', e.target.value)}
                                                    placeholder="Optional"
                                                    className="w-full p-1 text-sm border border-slate-300 rounded focus:border-[#1a5f4a] outline-none"
                                                />
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t border-slate-200 bg-slate-50 text-right">
                    <p className="text-xs text-slate-500">Showing {students.length} students</p>
                </div>
            </div>
        </div>
    );
};

export default FacultyGrades;
