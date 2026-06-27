import { useEffect, useState } from 'react';
import { createAttendance, getAttendanceByStudent, getMyAttendance } from '../../api/attendance';
import { getAllStudents } from '../../api/student';
import { getAllCourses, getMyFacultyCourses } from '../../api/course';
import { isAdmin, isFaculty, isStudent } from '../../utils/auth';

const AttendanceList = () => {
  const [attendanceList, setAttendanceList] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ studentId: '', courseId: '', date: '', status: 'PRESENT' });
  const [selectedStudent, setSelectedStudent] = useState('');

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
    const value = e.target.value;
    setSelectedStudent(value);
    if (value) fetchAttendance(value);
    else setAttendanceList([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createAttendance(form);
      const studentToView = selectedStudent || form.studentId;
      setSelectedStudent(studentToView);
      if (studentToView) fetchAttendance(studentToView);
      setForm({ studentId: '', courseId: '', date: '', status: 'PRESENT' });
      alert('Attendance saved successfully. Existing same-date records are updated automatically.');
    } catch (err) {
      console.error(err);
      const message = err?.response?.data?.error || 'Error marking attendance. Student must be enrolled and faculty must be assigned to course.';
      alert(message);
    }
  };

  const statusClass = (status) => {
    if (status === 'PRESENT') return 'low';
    if (status === 'LATE') return 'medium';
    return 'high';
  };

  return (
    <div className="figma-page">
      <div className="figma-page-head">
        <div>
          <h2>{isStudent() ? 'My Attendance' : 'Attendance Management'}</h2>
          <p>{isStudent() ? 'View your personal attendance records' : 'Mark attendance and review attendance records by student'}</p>
        </div>
      </div>

      {error && <div className="figma-alert danger">{error}</div>}

      {(isAdmin() || isFaculty()) && (
        <section className="figma-panel mb-4">
          <h3 className="panel-title">Mark Attendance</h3>
          <form onSubmit={handleSubmit}>
            <div className="row g-3 align-items-end">
              <div className="col-md-3">
                <label className="form-label">Student</label>
                <select className="form-select" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required>
                  <option value="">Select Student</option>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Course</label>
                <select className="form-select" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} required>
                  <option value="">Select Course</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.courseName}</option>)}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label">Date</label>
                <input type="date" className="form-control" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div className="col-md-2">
                <label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="PRESENT">Present</option>
                  <option value="ABSENT">Absent</option>
                  <option value="LATE">Late</option>
                </select>
              </div>
              <div className="col-md-2">
                <button type="submit" className="figma-primary-btn w-100">Save</button>
              </div>
            </div>
          </form>
        </section>
      )}

      <section className="figma-panel">
        <div className="figma-table-tools">
          <div>
            <h3 className="panel-title mb-1">{isStudent() ? 'My Records' : 'Records by Student'}</h3>
            <p className="panel-subtitle">Clean attendance records with course, date, and status.</p>
          </div>
          {(isAdmin() || isFaculty()) && (
            <select className="form-select compact-select" value={selectedStudent} onChange={handleStudentChange}>
              <option value="">Select Student</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
            </select>
          )}
        </div>

        <div className="figma-table-wrap">
          <table className="figma-table">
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
                  <td><span className={`status-pill ${statusClass(a.status)}`}>{a.status}</span></td>
                </tr>
              ))}
              {attendanceList.length === 0 && <tr><td colSpan="4" className="empty-cell">No attendance records</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AttendanceList;
