import { useEffect, useState } from 'react';
import { createGrade, getGradesByStudent, getMyGrades } from '../../api/grade';
import { getAllStudents } from '../../api/student';
import { getAllCourses, getMyFacultyCourses } from '../../api/course';
import { isAdmin, isFaculty, isStudent } from '../../utils/auth';

const GradeList = () => {
  const [gradeList, setGradeList] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ studentId: '', courseId: '', marks: '', remarks: '' });
  const [selectedStudent, setSelectedStudent] = useState('');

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
    const value = e.target.value;
    setSelectedStudent(value);
    if (value) fetchGrades(value);
    else setGradeList([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createGrade(form);
      const studentToView = selectedStudent || form.studentId;
      setSelectedStudent(studentToView);
      if (studentToView) fetchGrades(studentToView);
      setForm({ studentId: '', courseId: '', marks: '', remarks: '' });
      alert('Grade saved successfully. Grade letter is calculated automatically by backend.');
    } catch (error) {
      console.error(error);
      const message = error?.response?.data?.error || 'Error adding grade. Student must be enrolled and faculty must be assigned to course.';
      alert(message);
    }
  };

  const gradeClass = (grade) => {
    if (grade === 'A' || grade === 'B') return 'low';
    if (grade === 'C' || grade === 'D') return 'medium';
    return 'high';
  };

  return (
    <div className="figma-page">
      <div className="figma-page-head">
        <div>
          <h2>{isStudent() ? 'My Grades' : 'Grade Management'}</h2>
          <p>{isStudent() ? 'View your marks and grade records' : 'Add, update, and review student grade records'}</p>
        </div>
      </div>

      {error && <div className="figma-alert danger">{error}</div>}

      {(isAdmin() || isFaculty()) && (
        <section className="figma-panel mb-4">
          <h3 className="panel-title">Add / Update Grade</h3>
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
                <label className="form-label">Marks</label>
                <input type="number" className="form-control" value={form.marks} min="0" max="100" onChange={(e) => setForm({ ...form, marks: e.target.value })} required />
              </div>
              <div className="col-md-3">
                <label className="form-label">Remarks</label>
                <input type="text" className="form-control" value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
              </div>
              <div className="col-md-1">
                <button type="submit" className="figma-primary-btn w-100">Save</button>
              </div>
            </div>
          </form>
        </section>
      )}

      <section className="figma-panel">
        <div className="figma-table-tools">
          <div>
            <h3 className="panel-title mb-1">{isStudent() ? 'My Grade Records' : 'Grades by Student'}</h3>
            <p className="panel-subtitle">Clean grade records with marks, grade, and remarks.</p>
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
                  <td><span className={`status-pill ${gradeClass(g.grade)}`}>{g.grade}</span></td>
                  <td>{g.remarks || '-'}</td>
                </tr>
              ))}
              {gradeList.length === 0 && <tr><td colSpan="5" className="empty-cell">No grades found</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default GradeList;
