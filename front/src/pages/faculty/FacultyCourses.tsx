import { useState, useEffect } from 'react';
import { BookOpen, Users, Clock } from 'lucide-react';
import { logger } from '../../utils/logger';
import { userApi } from '../../services/api';

import { useNavigate } from 'react-router-dom';

const FacultyCourses = () => {
    const navigate = useNavigate();
    const [courses, setCourses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedForSchedule, setSelectedForSchedule] = useState<any>(null);
    const [scheduleData, setScheduleData] = useState({
        schedule_day: '',
        schedule_time: '',
        room: ''
    });
    // Transient states for better UI interaction
    const [selectedDays, setSelectedDays] = useState<string[]>([]);
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [updating, setUpdating] = useState(false);

    const DAYS_OF_WEEK = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

    const fetchCourses = async () => {
        try {
            const facultyId = localStorage.getItem('faculty_id');
            const userString = localStorage.getItem('user');
            const user = userString ? JSON.parse(userString) : null;

            let targetFacultyId = facultyId;

            if (!targetFacultyId && user?.user_id) {
                const profileRes = await userApi.getFacultyByUserId(user.user_id);
                if (profileRes.data.results > 0) {
                    targetFacultyId = profileRes.data.data.data[0].faculty_id || profileRes.data.data.data[0]._id;
                }
            }

            if (targetFacultyId) {
                const res = await userApi.getCoursesByInstructor(targetFacultyId);
                setCourses(res.data.data.data);
            }
        } catch (err) {
            logger.error(`Failed to fetch courses: ${err}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);

    // Helper to convert "08:00 AM - 10:00 AM" or "08:00AM-10:00AM" to {start: "08:00", end: "10:00"}
    const parseTimeRange = (timeStr: string) => {
        if (!timeStr || !timeStr.includes('-')) return { start: '', end: '' };

        const formatTo24h = (time: string) => {
            const trimmed = time.trim();
            // Match HH:MM AM/PM or HH:MMAM/PM
            const match = trimmed.match(/^(\d{1,2}:\d{2})\s*(AM|PM)$/i);
            if (!match) return '';

            let [hours, minutes] = match[1].split(':');
            const modifier = match[2].toUpperCase();

            let h = parseInt(hours, 10);
            if (h === 12) h = 0;
            if (modifier === 'PM') h += 12;

            return `${h.toString().padStart(2, '0')}:${minutes}`;
        };

        const parts = timeStr.split('-');
        return {
            start: formatTo24h(parts[0] || ''),
            end: formatTo24h(parts[1] || '')
        };
    };

    // Helper to convert "08:00" (24h) to "08:00 AM"
    const formatTo12h = (time24: string) => {
        if (!time24) return '';
        const [hours, minutes] = time24.split(':');
        let h = parseInt(hours, 10);
        const modifier = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        return `${h.toString().padStart(2, '0')}:${minutes} ${modifier}`;
    };

    const handleOpenScheduleModal = (course: any) => {
        setSelectedForSchedule(course);

        // Robust day parsing: split by '/' or ',' or space, then filter against valid days
        const rawDays = course.schedule_day ? course.schedule_day.split(/[/,]+/) : [];
        const days = rawDays
            .map((d: string) => d.trim().toUpperCase())
            .filter((d: string) => DAYS_OF_WEEK.includes(d));

        const { start, end } = parseTimeRange(course.schedule_time);

        setSelectedDays(days);
        setStartTime(start);
        setEndTime(end);
        setScheduleData({
            schedule_day: course.schedule_day || '',
            schedule_time: course.schedule_time || '',
            room: course.room || ''
        });
    };

    const toggleDay = (day: string) => {
        setSelectedDays(prev => {
            if (prev.includes(day)) {
                return prev.filter(d => d !== day);
            } else {
                return [...prev, day].sort((a, b) => DAYS_OF_WEEK.indexOf(a) - DAYS_OF_WEEK.indexOf(b));
            }
        });
    };

    const handleUpdateSchedule = async () => {
        if (!selectedForSchedule) return;

        // Finalize schedule strings from transient states
        const formattedDays = selectedDays.join(' / ');
        const formattedTime = (startTime && endTime)
            ? `${formatTo12h(startTime)} - ${formatTo12h(endTime)}`
            : '';

        const finalData = {
            ...scheduleData,
            schedule_day: formattedDays,
            schedule_time: formattedTime
        };

        setUpdating(true);
        try {
            await userApi.updateCourse(selectedForSchedule._id, finalData);
            await fetchCourses();
            setSelectedForSchedule(null);
            alert("Schedule updated successfully!");
        } catch (err) {
            logger.error(`Failed to update schedule: ${err}`);
            alert("Failed to update schedule. Please try again.");
        } finally {
            setUpdating(false);
        }
    };

    if (loading) return <div className="p-6">Loading courses...</div>;

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-100">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-[#1a5f4a]">My Courses</h2>
                        <p className="text-sm text-slate-500">Manage your assigned subjects and class lists.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.length === 0 ? (
                        <div className="col-span-full text-center py-8 text-slate-500">No courses found.</div>
                    ) : (
                        courses.map((course: any, index: number) => (
                            <div key={index} className="bg-white border border-slate-200 rounded-lg hover:shadow-md transition-shadow flex flex-col">
                                <div className="p-5 border-b border-slate-100 relative">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="px-2.5 py-1 bg-[#1a5f4a] text-white text-xs font-bold rounded">{course.course_id}</span>
                                        <button
                                            onClick={() => handleOpenScheduleModal(course)}
                                            className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-[#1a5f4a] transition-colors"
                                            title="Set Schedule"
                                        >
                                            <Clock className="h-4 w-4" />
                                        </button>
                                    </div>
                                    <h3 className="font-bold text-slate-800 text-lg mb-1 line-clamp-2 min-h-[3.5rem]">{course.course_title}</h3>
                                    <div className="space-y-1 mt-2">
                                        <p className="text-xs text-slate-500 flex items-center gap-1">
                                            <BookOpen className="h-3.5 w-3.5" />
                                            {course.semester} - {course.academic_year}
                                        </p>
                                        {(course.schedule_day || course.schedule_time) && (
                                            <p className="text-xs font-medium text-[#1a5f4a] flex items-center gap-1">
                                                <Clock className="h-3.5 w-3.5" />
                                                {course.schedule_day} | {course.schedule_time}
                                            </p>
                                        )}
                                        {course.room && (
                                            <p className="text-xs text-slate-600 font-medium">
                                                Room: {course.room}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="p-5 flex-1 flex flex-col justify-end gap-4">
                                    <div className="flex justify-between items-center text-sm text-slate-600">
                                        <div className="flex items-center gap-2">
                                            <Users className="h-4 w-4 text-slate-400" />
                                            <span>Units: {course.units}</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-2 mt-2">
                                        <button onClick={() => navigate('/dashboard/faculty/attendance')} className="flex-1 py-2 text-sm font-medium text-[#1a5f4a] bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors">
                                            Attendance
                                        </button>
                                        <button onClick={() => navigate('/dashboard/faculty/grades', { state: { courseId: course.course_id } })} className="flex-1 py-2 text-sm font-medium text-white bg-[#1a5f4a] rounded-lg hover:bg-[#144a3a] transition-colors">
                                            Grades
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Schedule Modal */}
            {selectedForSchedule && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="p-6 border-b border-slate-100 bg-[#1a5f4a] text-white">
                            <h3 className="text-lg font-bold">Set Course Schedule</h3>
                            <p className="text-xs opacity-90 mt-1">{selectedForSchedule.course_id} - {selectedForSchedule.course_title}</p>
                        </div>
                        <div className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Schedule Day</label>
                                <div className="flex flex-wrap gap-2">
                                    {DAYS_OF_WEEK.map(day => (
                                        <button
                                            key={day}
                                            type="button"
                                            onClick={() => toggleDay(day)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${selectedDays.includes(day)
                                                ? 'bg-[#1a5f4a] text-white'
                                                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                                }`}
                                        >
                                            {day}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
                                    <input
                                        type="time"
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                        className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#1a5f4a] outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
                                    <input
                                        type="time"
                                        value={endTime}
                                        onChange={(e) => setEndTime(e.target.value)}
                                        className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#1a5f4a] outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Room / Building</label>
                                <input
                                    type="text"
                                    value={scheduleData.room}
                                    onChange={(e) => setScheduleData({ ...scheduleData, room: e.target.value })}
                                    placeholder="e.g. Room 302, CCS Building"
                                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#1a5f4a] outline-none"
                                />
                            </div>
                        </div>
                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                            <button
                                onClick={() => setSelectedForSchedule(null)}
                                className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-white transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpdateSchedule}
                                disabled={updating}
                                className="flex-1 px-4 py-2 bg-[#1a5f4a] text-white rounded-lg text-sm font-medium hover:bg-[#144a3a] disabled:bg-slate-400 transition-colors"
                            >
                                {updating ? 'Saving...' : 'Save Schedule'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FacultyCourses;
