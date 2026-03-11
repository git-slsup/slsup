import { useState, useEffect } from 'react';
import { BookOpen, Upload, FileText, Trash2 } from 'lucide-react';
import { userApi } from '../../services/api';
import { logger } from '../../utils/logger';

const FacultySyllabusDetails = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [selectedCourse, setSelectedCourse] = useState('');
    const [loading, setLoading] = useState(true);
    // Mock syllabus state - in real app fetch from DB
    const [syllabus, setSyllabus] = useState<any>(null);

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
                logger.error(`Failed to fetch syllabus: ${err}`);
            } finally {
                setLoading(false);
            }
        };
        fetchCourses();
    }, []);

    const handleUpload = () => {
        // Mock upload
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.pdf,.doc,.docx';
        fileInput.onchange = (e: any) => {
            const file = e.target.files[0];
            if (file) {
                setSyllabus({
                    name: file.name,
                    size: (file.size / 1024).toFixed(2) + ' KB',
                    date: new Date().toLocaleDateString()
                });
            }
        };
        fileInput.click();
    };

    const handleDelete = () => {
        if (confirm('Are you sure you want to remove this syllabus?')) {
            setSyllabus(null);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#1a5f4a] flex items-center gap-2">
                <BookOpen className="h-6 w-6" />
                Manage Syllabus
            </h1>

            {loading ? (
                <div className="p-8 text-center text-slate-500">Loading syllabus data...</div>
            ) : (
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-100">
                <div className="mb-8 w-full md:w-1/3">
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

                <div className="border-2 border-dashed border-slate-300 rounded-xl p-10 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors">
                    {syllabus ? (
                        <div className="w-full max-w-md bg-white p-4 rounded-lg shadow border border-slate-200 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-red-100 text-red-600 rounded-lg">
                                    <FileText className="h-6 w-6" />
                                </div>
                                <div className="text-left">
                                    <h4 className="font-bold text-slate-800">{syllabus.name}</h4>
                                    <p className="text-xs text-slate-500">{syllabus.size} • Uploaded {syllabus.date}</p>
                                </div>
                            </div>
                            <button onClick={handleDelete} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                                <Trash2 className="h-5 w-5" />
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="p-4 bg-emerald-50 text-[#1a5f4a] rounded-full mb-4">
                                <Upload className="h-8 w-8" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 mb-2">Upload Syllabus</h3>
                            <p className="text-slate-500 text-sm mb-6 max-w-sm">
                                Drag and drop your file here, or click to browse. Supports PDF, DOC, DOCX.
                            </p>
                            <button
                                onClick={handleUpload}
                                className="px-6 py-2 bg-[#1a5f4a] text-white font-bold rounded-lg hover:bg-[#144a3a] transition-all"
                            >
                                Browse Files
                            </button>
                        </>
                    )}
                </div>
                </div>
            )}
        </div>
    );
};

export default FacultySyllabusDetails;
