import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, User, ChevronLeft, ChevronRight, Loader2, RefreshCw } from 'lucide-react';
import { logger } from '../../utils/logger';
import { userApi } from '../../services/api';

const StudentSchedule = () => {

    const [scheduleItems, setScheduleItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;
        const fetchSchedule = async () => {
            try {
                // ... (existing logic) ...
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

                if (targetStudentId && isMounted) {
                    const enrollRes = await userApi.getStudentEnrollments(targetStudentId);
                    const enrollments = enrollRes.data.data.data;

                    const formattedDetails = enrollments.map((enrollment: any) => ({
                        id: enrollment._id,
                        code: enrollment.course_id?.course_id || 'UNKNOWN',
                        name: enrollment.course_id?.course_title || 'Unknown Course',
                        time: enrollment.course_id?.schedule_time || 'TBA',
                        room: enrollment.course_id?.room || 'TBA',
                        instructor: enrollment.course_id?.instructor_id?.user_id?.first_name
                            ? `${enrollment.course_id.instructor_id.user_id.first_name} ${enrollment.course_id.instructor_id.user_id.last_name}`
                            : 'TBA',
                        days: enrollment.course_id?.schedule_day || '',
                        color: 'bg-emerald-100 text-emerald-800'
                    }));

                    setScheduleItems(formattedDetails);
                } else if (isMounted) {
                    setError("Student profile not found.");
                }
            } catch (err: any) {
                logger.error(`Failed to fetch schedule: ${err}`);
                if (isMounted) {
                    setError(err.message || "Failed to load schedule");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchSchedule();
        return () => { isMounted = false; };
    }, []);

    // Helper to parse days string 'MWF' -> ['Monday', 'Wednesday', 'Friday']
    const parseDays = (daysParam: string) => {
        const days: string[] = [];
        if (!daysParam) return [];
        if (daysParam.includes('M')) days.push('Monday');
        if (daysParam.includes('T') && !daysParam.includes('Th')) days.push('Tuesday'); // Careful with T vs Th
        if (daysParam.includes('W')) days.push('Wednesday');
        if (daysParam.includes('Th')) days.push('Thursday');
        if (daysParam.includes('F')) days.push('Friday');
        if (daysParam.includes('S')) days.push('Saturday');
        return days;
    };

    // Group by day for the list view
    const scheduleByDay = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => {
        return {
            day,
            courses: scheduleItems.filter(item => {
                const courseDays = parseDays(item.days);
                return courseDays.includes(day);
            })
        };
    }).filter(d => d.courses.length > 0);


    if (loading) return <div className="p-6">Loading schedule...</div>;
    if (error) return (
        <div className="p-6">
            <div className="bg-red-50 text-red-500 p-4 rounded-lg border border-red-200">
                <h3 className="font-bold">Error Loading Schedule</h3>
                <p>{error}</p>
                <button onClick={() => window.location.reload()} className="mt-2 text-sm underline">Retry</button>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#1a5f4a]">My Class Schedule</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* List View */}
                <div className="space-y-6">
                    {scheduleByDay.length === 0 ? (
                        <div className="p-8 bg-white rounded-lg shadow-sm text-center text-slate-500">No schedule found.</div>
                    ) : scheduleByDay.map((dayGroup, index) => (
                        <div key={index} className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
                            <div className="bg-slate-50 px-6 py-3 border-b border-slate-100 font-semibold text-slate-700">
                                {dayGroup.day}
                            </div>
                            <div className="divide-y divide-slate-100">
                                {dayGroup.courses.map((course: any, idx: number) => (
                                    <div key={idx} className="p-4 hover:bg-slate-50 transition-colors">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h4 className="font-bold text-[#1a5f4a]">{course.code}</h4>
                                                <p className="text-sm font-semibold text-slate-800">{course.name}</p>
                                            </div>
                                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${course.color}`}>
                                                {course.time}
                                            </span>
                                        </div>
                                        <div className="flex gap-4 text-xs text-slate-500">
                                            <div className="flex items-center gap-1">
                                                <MapPin className="h-3.5 w-3.5" />
                                                {course.room}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <User className="h-3.5 w-3.5" />
                                                {course.instructor}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Calendar View Placeholder */}
                <div className="bg-white rounded-lg shadow-sm border border-slate-100 p-6">
                    <div className="flex items-center gap-2 mb-4 text-[#1a5f4a]">
                        <Clock className="h-5 w-5" />
                        <h3 className="font-semibold">Weekly Overview</h3>
                    </div>
                    {/* Simplified visual representation */}
                    <div className="space-y-2">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} className="flex h-12 border-b border-slate-100 last:border-0">
                                <div className="w-12 py-3 text-xs font-bold text-slate-400 border-r border-slate-100">{day}</div>
                                <div className="flex-1 relative p-1">
                                    {/* Render bars here based on schedule */}
                                    {scheduleItems.filter(item => parseDays(item.days).some(d => d.startsWith(day))).map((item, i) => (
                                        <div key={i} className="absolute inset-y-1 left-0 bg-emerald-100 border border-emerald-200 rounded px-2 flex items-center text-[10px] text-emerald-800 overflow-hidden whitespace-nowrap" style={{ left: '10px', width: '80%' }}>
                                            {item.code} {item.time}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentSchedule;
