import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createAttendance, getAttendanceByStudent, getMyAttendance } from '../../api/attendance';
import { getAllStudents } from '../../api/student';
import { getAllCourses, getMyFacultyCourses } from '../../api/course';
import { isAdmin, isFaculty, isStudent } from '../../utils/auth';

const AttendanceList = () => {
    const [attendanceList, setAttendanceList] = useState([]);
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [error, setError] = useState('');
    const [form, setForm] = useState({
        studentId: '', courseId: '', date: '', status: 'PRESENT'
    });
    const [selectedStudent, setSelectedStudent] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const load = async () => {
            try {
                if (isStudent()) {
                    const res = await getMyAttendance();
                    setAttendanceList(res.data);
                } else {
                    const studentsRes = await getAllStudents();
                    setStudents(studentsRes.data);
                    const coursesRes = isFaculty() ? await getMyFacultyCourses() : await getAllCourses();
                    setCourses(coursesRes.data);
                }
            } catch (err) {
                console.error(err);
                setError('Unable to load attendance data');
            }
        };
        load();
    }, []);

    const attendanceStats = useMemo(() => {
        const total = attendanceList.length;
        const present = attendanceList.filter((a) => a.status === 'PRESENT').length;
        const absent = attendanceList.filter((a) => a.status === 'ABSENT').length;
        const late = attendanceList.filter((a) => a.status === 'LATE').length;
        const attended = present + late;
        const percentage = total ? Math.round((attended / total) * 100) : 0;
        const byDate = attendanceList.reduce((acc, item) => {
            if (!item.date) return acc;
            if (!acc[item.date]) acc[item.date] = { total: 0, attended: 0 };
            acc[item.date].total += 1;
            if (item.status === 'PRESENT' || item.status === 'LATE') acc[item.date].attended += 1;
            return acc;
        }, {});
        const trend = Object.entries(byDate)
            .sort(([a], [b]) => new Date(a) - new Date(b))
            .slice(-8)
            .map(([date, value]) => ({
                date,
                percentage: value.total ? Math.round((value.attended / value.total) * 100) : 0
            }));
        return { total, present, absent, late, percentage, trend };
    }, [attendanceList]);

    const fetchAttendance = async (studentId) => {
        try {
            const res = await getAttendanceByStudent(studentId);
            setAttendanceList(res.data);
        } catch (err) {
            console.error(err);
            setError('Unable to fetch attendance');
        }
    };

    const handleStudentChange = (e) => {
        setSelectedStudent(e.target.value);
        if (e.target.value) fetchAttendance(e.target.value);
        else setAttendanceList([]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createAttendance(form);
            alert('Attendance saved! If the same student/course/date already existed, it was updated instead of duplicated.');
            const studentToView = selectedStudent || form.studentId;
            setSelectedStudent(studentToView);
            if (studentToView) fetchAttendance(studentToView);
            setForm({ studentId: '', courseId: '', date: '', status: 'PRESENT' });
        } catch (err) {
            console.error(err);
            const message = err?.response?.data?.error || 'Error marking attendance. Student must be enrolled and faculty must be assigned to course.';
            alert(message);
        }
    };

    return (
        <div className="container page-enter module-detail-page mt-4 mb-5">
            <div className="module-detail-header">
                <div>
                    <span className="module-detail-kicker">Attendance module</span>
                    <h3>{isStudent() ? 'My Attendance' : 'Attendance Management'}</h3>
                    <p>{isStudent() ? 'Your personal attendance records and percentage.' : 'Select a student to view attendance stats, or mark new attendance.'}</p>
                </div>
                <button className="btn btn-light" onClick={() => navigate('/dashboard')}>← Dashboard</button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <section className="module-stat-grid">
                <div className="module-stat-card highlight">
                    <span>📈</span>
                    <small>Attendance rate</small>
                    <strong>{attendanceStats.percentage}%</strong>
                </div>
                <div className="module-stat-card">
                    <span>✅</span>
                    <small>Present</small>
                    <strong>{attendanceStats.present}</strong>
                </div>
                <div className="module-stat-card">
                    <span>⏰</span>
                    <small>Late</small>
                    <strong>{attendanceStats.late}</strong>
                </div>
                <div className="module-stat-card">
                    <span>❌</span>
                    <small>Absent</small>
                    <strong>{attendanceStats.absent}</strong>
                </div>
                <div className="module-stat-card">
                    <span>📋</span>
                    <small>Total records</small>
                    <strong>{attendanceStats.total}</strong>
                </div>
            </section>

            <section className="module-insight-panel">
                <div>
                    <h5>Attendance trend</h5>
                    <p>Recent marked dates appear here after records are added.</p>
                </div>
                {attendanceStats.trend.length > 0 ? (
                    <div className="inline-trend-chart">
                        {attendanceStats.trend.map((item) => (
                            <div className="trend-column" key={item.date} title={`${item.date}: ${item.percentage}%`}>
                                <div className="trend-bar" style={{ height: `${Math.max(8, item.percentage)}%` }} />
                                <small>{new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="module-empty-mini">No attendance trend yet.</div>
                )}
            </section>

            {(isAdmin() || isFaculty()) && (
                <div className="clean-work-card mb-4">
                    <h5>Mark Attendance</h5>
                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            <div className="col-md-3">
                                <label className="form-label">Student</label>
                                <select className="form-select"
                                        value={form.studentId}
                                        onChange={(e) => setForm({...form, studentId: e.target.value})}
                                        required>
                                    <option value="">Select Student</option>
                                    {students.map((s) => (
                                        <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-3">
                                <label className="form-label">Course</label>
                                <select className="form-select"
                                        value={form.courseId}
                                        onChange={(e) => setForm({...form, courseId: e.target.value})}
                                        required>
                                    <option value="">Select Course</option>
                                    {courses.map((c) => (
                                        <option key={c.id} value={c.id}>{c.courseName}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-2">
                                <label className="form-label">Date</label>
                                <input type="date" className="form-control"
                                       value={form.date}
                                       onChange={(e) => setForm({...form, date: e.target.value})}
                                       required />
                            </div>
                            <div className="col-md-2">
                                <label className="form-label">Status</label>
                                <select className="form-select"
                                        value={form.status}
                                        onChange={(e) => setForm({...form, status: e.target.value})}>
                                    <option value="PRESENT">Present</option>
                                    <option value="ABSENT">Absent</option>
                                    <option value="LATE">Late</option>
                                </select>
                            </div>
                            <div className="col-md-2 d-flex align-items-end">
                                <button type="submit" className="btn btn-info w-100">Save</button>
                            </div>
                        </div>
                    </form>
                </div>
            )}

            <div className="clean-work-card">
                <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap mb-3">
                    <div>
                        <h5 className="mb-1">{isStudent() ? 'My Records' : 'Records by Student'}</h5>
                        <small className="text-muted">Stats above update according to the visible records below.</small>
                    </div>
                    {(isAdmin() || isFaculty()) && (
                        <select className="form-select compact-select"
                                value={selectedStudent}
                                onChange={handleStudentChange}>
                            <option value="">Select Student</option>
                            {students.map((s) => (
                                <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                            ))}
                        </select>
                    )}
                </div>

                <div className="table-responsive-clean">
                    <table className="table table-hover align-middle">
                        <thead>
                        <tr>
                            <th>Student</th>
                            <th>Course</th>
                            <th>Date</th>
                            <th>Status</th>
                        </tr>
                        </thead>
                        <tbody>
                        {attendanceList.map((a) => (
                            <tr key={a.id}>
                                <td>{a.studentName}</td>
                                <td>{a.courseName}</td>
                                <td>{a.date}</td>
                                <td>
                                    <span className={`badge ${a.status === 'PRESENT' ? 'bg-success' : a.status === 'ABSENT' ? 'bg-danger' : 'bg-warning'}`}>{a.status}</span>
                                </td>
                            </tr>
                        ))}
                        {attendanceList.length === 0 && (
                            <tr><td colSpan="4" className="text-center py-4 text-muted">No attendance records</td></tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AttendanceList;
