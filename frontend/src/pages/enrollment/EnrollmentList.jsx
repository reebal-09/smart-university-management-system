import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllStudents } from '../../api/student';
import { getAllCourses, getMyFacultyCourses } from '../../api/course';
import { createEnrollment, getEnrollmentsByStudent, getEnrollmentsByCourse, getMyEnrollments } from '../../api/enrollment';
import { isAdmin, isFaculty, isStudent } from '../../utils/auth';

const EnrollmentList = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState('');
    const [selectedCourse, setSelectedCourse] = useState('');
    const [error, setError] = useState('');
    const [form, setForm] = useState({ studentId: '', courseId: '' });
    const navigate = useNavigate();

    useEffect(() => {
        const load = async () => {
            try {
                if (isStudent()) {
                    const res = await getMyEnrollments();
                    setEnrollments(res.data);
                } else if (isFaculty()) {
                    const coursesRes = await getMyFacultyCourses();
                    setCourses(coursesRes.data);
                } else {
                    const studentsRes = await getAllStudents();
                    const coursesRes = await getAllCourses();
                    setStudents(studentsRes.data);
                    setCourses(coursesRes.data);
                }
            } catch (err) {
                console.error(err);
                setError('Unable to load enrollment data');
            }
        };
        load();
    }, []);

    const fetchEnrollmentsByStudent = async (studentId) => {
        try {
            const res = await getEnrollmentsByStudent(studentId);
            setEnrollments(res.data);
        } catch (err) {
            console.error(err);
            setError('Unable to fetch enrollments');
        }
    };

    const fetchEnrollmentsByCourse = async (courseId) => {
        try {
            const res = await getEnrollmentsByCourse(courseId);
            setEnrollments(res.data);
        } catch (err) {
            console.error(err);
            setError('Unable to fetch course enrollments');
        }
    };

    const handleStudentChange = (e) => {
        setSelectedStudent(e.target.value);
        if (e.target.value) fetchEnrollmentsByStudent(e.target.value);
        else setEnrollments([]);
    };

    const handleCourseChange = (e) => {
        setSelectedCourse(e.target.value);
        if (e.target.value) fetchEnrollmentsByCourse(e.target.value);
        else setEnrollments([]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createEnrollment(form);
            alert('Student enrolled successfully!');
            if (selectedStudent) fetchEnrollmentsByStudent(selectedStudent);
            setForm({ studentId: '', courseId: '' });
        } catch (error) {
            console.error(error);
            alert('Enrollment failed. Student may already be enrolled.');
        }
    };

    return (
        <div className="container page-enter mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>{isStudent() ? '📋 My Enrollments' : '📋 Enrollments'}</h3>
                <button className="btn btn-secondary"
                        onClick={() => navigate('/dashboard')}>
                    ← Back
                </button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}
            {isStudent() && <div className="alert alert-info">Student access is limited to your own enrollments.</div>}
            {isFaculty() && <div className="alert alert-info">Faculty can view enrollments course-wise for assigned courses only.</div>}

            {isAdmin() && (
                <div className="card shadow mb-4">
                    <div className="card-body">
                        <h5>Enroll Student in Course</h5>
                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                <div className="col-md-5">
                                    <label className="form-label">Student</label>
                                    <select className="form-select"
                                            value={form.studentId}
                                            onChange={(e) => setForm({...form, studentId: e.target.value})}
                                            required>
                                        <option value="">Select Student</option>
                                        {students.map((s) => (
                                            <option key={s.id} value={s.id}>
                                                {s.firstName} {s.lastName}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-5">
                                    <label className="form-label">Course</label>
                                    <select className="form-select"
                                            value={form.courseId}
                                            onChange={(e) => setForm({...form, courseId: e.target.value})}
                                            required>
                                        <option value="">Select Course</option>
                                        {courses.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.courseName}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-2 d-flex align-items-end">
                                    <button type="submit" className="btn btn-dark w-100">
                                        Enroll
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {(isAdmin() || isFaculty()) && (
                <div className="card shadow mb-4">
                    <div className="card-body">
                        <h5>{isFaculty() ? 'View My Course Enrollments' : 'View Enrollments'}</h5>
                        {isAdmin() && (
                            <select className="form-select mb-3"
                                    value={selectedStudent}
                                    onChange={handleStudentChange}>
                                <option value="">View by Student</option>
                                {students.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.firstName} {s.lastName}
                                    </option>
                                ))}
                            </select>
                        )}
                        <select className="form-select"
                                value={selectedCourse}
                                onChange={handleCourseChange}>
                            <option value="">View by Course</option>
                            {courses.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.courseName}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            )}

            <div className="card shadow">
                <div className="card-body">
                    <h5>Enrollment Records</h5>
                    <table className="table table-bordered table-hover">
                        <thead className="table-dark">
                        <tr>
                            <th>Student</th>
                            <th>Course</th>
                            <th>Enrollment Date</th>
                            <th>Status</th>
                        </tr>
                        </thead>
                        <tbody>
                        {enrollments.map((e) => (
                            <tr key={e.id}>
                                <td>{e.studentName}</td>
                                <td>{e.courseName}</td>
                                <td>{e.enrollmentDate}</td>
                                <td>
                                    <span className={`badge ${
                                        e.status === 'ACTIVE' ? 'bg-success' :
                                            e.status === 'COMPLETED' ? 'bg-primary' : 'bg-danger'
                                    }`}>
                                        {e.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {enrollments.length === 0 && (
                            <tr>
                                <td colSpan="4" className="text-center">
                                    No enrollments found
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default EnrollmentList;
