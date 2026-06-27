import { useEffect, useState } from 'react';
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
    const value = e.target.value;
    setSelectedStudent(value);
    if (value) fetchEnrollmentsByStudent(value);
    else setEnrollments([]);
  };

  const handleCourseChange = (e) => {
    const value = e.target.value;
    setSelectedCourse(value);
    if (value) fetchEnrollmentsByCourse(value);
    else setEnrollments([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createEnrollment(form);
      alert('Student enrolled successfully!');
      if (form.studentId) {
        setSelectedStudent(form.studentId);
        fetchEnrollmentsByStudent(form.studentId);
      }
      setForm({ studentId: '', courseId: '' });
    } catch (error) {
      console.error(error);
      alert('Enrollment failed. Student may already be enrolled.');
    }
  };

  return (
    <div className="figma-page">
      <div className="figma-page-head">
        <div>
          <h2>{isStudent() ? 'My Enrollments' : 'Enrollment Management'}</h2>
          <p>{isStudent() ? 'View your enrolled courses' : 'Enroll students and view enrollment records'}</p>
        </div>
      </div>

      {error && <div className="figma-alert danger">{error}</div>}
      {isStudent() && <div className="figma-alert info">Student access is limited to your own enrollments.</div>}
      {isFaculty() && <div className="figma-alert info">Faculty can view enrollments course-wise for assigned courses only.</div>}

      {isAdmin() && (
        <section className="figma-panel mb-4">
          <h3 className="panel-title">Enroll Student in Course</h3>
          <form onSubmit={handleSubmit}>
            <div className="row g-3 align-items-end">
              <div className="col-md-5">
                <label className="form-label">Student</label>
                <select className="form-select" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required>
                  <option value="">Select Student</option>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
                </select>
              </div>
              <div className="col-md-5">
                <label className="form-label">Course</label>
                <select className="form-select" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} required>
                  <option value="">Select Course</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.courseName}</option>)}
                </select>
              </div>
              <div className="col-md-2">
                <button type="submit" className="figma-primary-btn w-100">Enroll</button>
              </div>
            </div>
          </form>
        </section>
      )}

      {(isAdmin() || isFaculty()) && (
        <section className="figma-panel mb-4">
          <h3 className="panel-title">{isFaculty() ? 'View My Course Enrollments' : 'View Enrollments'}</h3>
          <div className="row g-3">
            {isAdmin() && (
              <div className="col-md-6">
                <select className="form-select" value={selectedStudent} onChange={handleStudentChange}>
                  <option value="">View by Student</option>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
                </select>
              </div>
            )}
            <div className={isAdmin() ? 'col-md-6' : 'col-md-12'}>
              <select className="form-select" value={selectedCourse} onChange={handleCourseChange}>
                <option value="">View by Course</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.courseName}</option>)}
              </select>
            </div>
          </div>
        </section>
      )}

      <section className="figma-panel">
        <div className="figma-table-tools">
          <h3 className="panel-title mb-0">Enrollment Records</h3>
          <span className="table-chip">{enrollments.length} record(s)</span>
        </div>
        <div className="figma-table-wrap">
          <table className="figma-table">
            <thead>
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
                  <td><span className={`status-pill ${e.status === 'ACTIVE' ? 'low' : e.status === 'COMPLETED' ? 'medium' : 'high'}`}>{e.status}</span></td>
                </tr>
              ))}
              {enrollments.length === 0 && <tr><td colSpan="4" className="empty-cell">No enrollments found</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default EnrollmentList;
