import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createGrade, getGradesByStudent, getMyGrades } from '../../api/grade';
import { getAllStudents } from '../../api/student';
import { getAllCourses, getMyFacultyCourses } from '../../api/course';
import { isAdmin, isFaculty, isStudent } from '../../utils/auth';

const GradeList = () => {
    const [gradeList, setGradeList] = useState([]);
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [error, setError] = useState('');
    const [form, setForm] = useState({
        studentId: '', courseId: '', marks: '', remarks: ''
    });
    const [selectedStudent, setSelectedStudent] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const load = async () => {
            try {
                if (isStudent()) {
                    const res = await getMyGrades();
                    setGradeList(res.data);
                } else {
                    const studentsRes = await getAllStudents();
                    setStudents(studentsRes.data);
                    const coursesRes = isFaculty() ? await getMyFacultyCourses() : await getAllCourses();
                    setCourses(coursesRes.data);
                }
            } catch (err) {
                console.error(err);
                setError('Unable to load grade data');
            }
        };
        load();
    }, []);

    const gradeStats = useMemo(() => {
        const total = gradeList.length;
        const marks = gradeList.map((g) => Number(g.marks)).filter((value) => Number.isFinite(value));
        const average = marks.length ? Math.round(marks.reduce((sum, value) => sum + value, 0) / marks.length) : 0;
        const highest = marks.length ? Math.max(...marks) : 0;
        const lowest = marks.length ? Math.min(...marks) : 0;
        const pass = gradeList.filter((g) => Number(g.marks) >= 50).length;
        const fail = gradeList.filter((g) => Number(g.marks) < 50).length;
        const distribution = ['A', 'B', 'C', 'D', 'F'].map((grade) => ({
            grade,
            count: gradeList.filter((g) => g.grade === grade).length
        }));
        return { total, average, highest, lowest, pass, fail, distribution };
    }, [gradeList]);

    const fetchGrades = async (studentId) => {
        try {
            const res = await getGradesByStudent(studentId);
            setGradeList(res.data);
        } catch (err) {
            console.error(err);
            setError('Unable to fetch grades');
        }
    };

    const handleStudentChange = (e) => {
        setSelectedStudent(e.target.value);
        if (e.target.value) fetchGrades(e.target.value);
        else setGradeList([]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createGrade(form);
            alert('Grade saved! Grade letter is calculated automatically by backend.');
            const studentToView = selectedStudent || form.studentId;
            setSelectedStudent(studentToView);
            if (studentToView) fetchGrades(studentToView);
            setForm({ studentId: '', courseId: '', marks: '', remarks: '' });
        } catch (error) {
            console.error(error);
            const message = error?.response?.data?.error || 'Error adding grade. Student must be enrolled and faculty must be assigned to course.';
            alert(message);
        }
    };

    return (
        <div className="container page-enter module-detail-page mt-4 mb-5">
            <div className="module-detail-header grade-header">
                <div>
                    <span className="module-detail-kicker">Grades module</span>
                    <h3>{isStudent() ? 'My Grades' : 'Grade Management'}</h3>
                    <p>{isStudent() ? 'Your marks, average, pass status, and grade distribution.' : 'Select a student to view grade stats, or add/update a grade.'}</p>
                </div>
                <button className="btn btn-light" onClick={() => navigate('/dashboard')}>← Dashboard</button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <section className="module-stat-grid grade-stat-grid">
                <div className="module-stat-card highlight">
                    <span>📊</span>
                    <small>Average marks</small>
                    <strong>{gradeStats.average}</strong>
                </div>
                <div className="module-stat-card">
                    <span>🏆</span>
                    <small>Highest</small>
                    <strong>{gradeStats.highest}</strong>
                </div>
                <div className="module-stat-card">
                    <span>📉</span>
                    <small>Lowest</small>
                    <strong>{gradeStats.lowest}</strong>
                </div>
                <div className="module-stat-card">
                    <span>✅</span>
                    <small>Passed</small>
                    <strong>{gradeStats.pass}</strong>
                </div>
                <div className="module-stat-card">
                    <span>❌</span>
                    <small>Failed</small>
                    <strong>{gradeStats.fail}</strong>
                </div>
                <div className="module-stat-card">
                    <span>📋</span>
                    <small>Total grades</small>
                    <strong>{gradeStats.total}</strong>
                </div>
            </section>

            <section className="module-insight-panel">
                <div>
                    <h5>Grade distribution</h5>
                    <p>A quick view of how many records fall under each grade.</p>
                </div>
                <div className="grade-distribution-bars">
                    {gradeStats.distribution.map((item) => {
                        const max = Math.max(1, ...gradeStats.distribution.map((entry) => entry.count));
                        return (
                            <div className="grade-dist-row" key={item.grade}>
                                <strong>{item.grade}</strong>
                                <div className="grade-dist-track">
                                    <span style={{ width: `${Math.max(3, (item.count / max) * 100)}%` }} />
                                </div>
                                <small>{item.count}</small>
                            </div>
                        );
                    })}
                </div>
            </section>

            {(isAdmin() || isFaculty()) && (
                <div className="clean-work-card mb-4">
                    <h5>Add / Update Grade</h5>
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
                                <label className="form-label">Marks</label>
                                <input type="number" className="form-control"
                                       value={form.marks}
                                       min="0" max="100"
                                       onChange={(e) => setForm({...form, marks: e.target.value})}
                                       required />
                            </div>
                            <div className="col-md-3">
                                <label className="form-label">Remarks</label>
                                <input type="text" className="form-control"
                                       value={form.remarks}
                                       onChange={(e) => setForm({...form, remarks: e.target.value})} />
                            </div>
                            <div className="col-md-1 d-flex align-items-end">
                                <button type="submit" className="btn btn-secondary w-100">Save</button>
                            </div>
                        </div>
                    </form>
                </div>
            )}

            <div className="clean-work-card">
                <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap mb-3">
                    <div>
                        <h5 className="mb-1">{isStudent() ? 'My Grade Records' : 'Grades by Student'}</h5>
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
                            <th>Marks</th>
                            <th>Grade</th>
                            <th>Remarks</th>
                        </tr>
                        </thead>
                        <tbody>
                        {gradeList.map((g) => (
                            <tr key={g.id}>
                                <td>{g.studentName}</td>
                                <td>{g.courseName}</td>
                                <td>{g.marks}</td>
                                <td>
                                    <span className={`badge ${g.grade === 'A' ? 'bg-success' : g.grade === 'B' ? 'bg-primary' : g.grade === 'C' ? 'bg-warning' : g.grade === 'D' ? 'bg-secondary' : 'bg-danger'}`}>{g.grade}</span>
                                </td>
                                <td>{g.remarks}</td>
                            </tr>
                        ))}
                        {gradeList.length === 0 && (
                            <tr><td colSpan="5" className="text-center py-4 text-muted">No grades found</td></tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default GradeList;
