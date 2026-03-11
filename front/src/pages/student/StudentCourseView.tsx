import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, User, FileText, Download, Clock, ArrowLeft } from 'lucide-react';
import { logger } from '../../utils/logger';
import api, { userApi } from '../../services/api';

const StudentCourseView = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourseDetails = async () => {
            try {
                if (courseId) {
                    await userApi.getEnrollmentsByCourse(courseId);
                    const courseRes = await api.get(`/courses/${courseId}`);
                    if (courseRes.data.results > 0) {
                        const courseData = courseRes.data.data.data[0];
                        setCourse({
                            id: courseData._id,
                            title: courseData.course_title,
                            code: courseData.course_id,
                            instructor: courseData.instructor_id?.user_id?.first_name
                                ? `${courseData.instructor_id.user_id.first_name} ${courseData.instructor_id.user_id.last_name}`
                                : 'TBA',
                            schedule_day: courseData.schedule_day || 'TBA',
                            schedule_time: courseData.schedule_time || 'TBA',
                            room: courseData.room || 'TBA',
                            description: courseData.course_description,
                            materials: []
                        });
                    }
                }
            } catch (err) {
                logger.error("Failed to fetch course details:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchCourseDetails();
    }, [courseId]);

    if (loading) return <div className="p-8 text-center text-slate-500">Loading course details...</div>;
    if (!course) return <div className="p-8 text-center text-slate-500">Course not found.</div>;

    return (
        <div className="space-y-6">
            <button onClick={() => navigate('/dashboard/student')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-[#1a5f4a] transition-colors">
                <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </button>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="bg-[#1a5f4a] p-8 text-white">
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-semibold mb-3">{course.code}</span>
                            <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
                            <p className="opacity-90 flex items-center gap-2">
                                <User className="h-4 w-4" /> {course.instructor}
                            </p>
                        </div>
                        <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-sm mb-1">
                                <Calendar className="h-4 w-4" />
                                <span>{course.schedule_day} / Room: {course.room}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <Clock className="h-4 w-4" />
                                <span>{course.schedule_time}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-6">
                    <h3 className="text-lg font-bold text-[#1a5f4a] mb-4">Course Materials</h3>
                    <div className="space-y-3">
                        {course.materials.map((material: any) => (
                            <div key={material.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-white rounded-lg border border-slate-200 text-[#1a5f4a]">
                                        <FileText className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-800">{material.title}</h4>
                                        <p className="text-xs text-slate-500">{material.type} • {material.size} • Uploaded {material.date}</p>
                                    </div>
                                </div>
                                <button className="p-2 text-slate-400 hover:text-[#1a5f4a] hover:bg-white rounded-lg transition-all">
                                    <Download className="h-5 w-5" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentCourseView;
