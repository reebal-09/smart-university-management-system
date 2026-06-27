import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllStudents, getMyStudentProfile, deleteStudent } from '../../api/student';
import { isAdmin, isFaculty, isStudent } from '../../utils/auth';

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => { fetchStudents(); }, []);

  const fetchStudents = async () => {
    try {
      if (isStudent()) {
        const res = await getMyStudentProfile();
        setStudents([res.data]);
      } else {
        const res = await getAllStudents();
        setStudents(res.data);
      }
    } catch {
      setError('Unable to fetch student data');
    }
  };

  const filteredStudents = useMemo(() => {
    const key = search.trim().toLowerCase();
    if (!key) return students;
    return students.filter((student) => [
      student.studentId,
      student.firstName,
      student.lastName,
      student.email,
      student.program,
      student.department,
    ].join(' ').toLowerCase().includes(key));
  }, [students, search]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure?')) {
      await deleteStudent(id);
      fetchStudents();
    }
  };

  return (
    <div className="figma-page">
      <div className="figma-page-head">
        <div>
          <h2>{isStudent() ? 'My Student Profile' : 'Students Management'}</h2>
          <p>{isStudent() ? 'View your academic profile' : 'View and manage enrolled students'}</p>
        </div>
        {isAdmin() && <button className="figma-primary-btn" onClick={() => navigate('/students/add')}>＋ Add Student</button>}
      </div>

      {error && <div className="figma-alert danger">{error}</div>}
      {isFaculty() && <div className="figma-alert info">Faculty access is view-only for students.</div>}
      {isStudent() && <div className="figma-alert info">Student access is limited to your own profile.</div>}

      <section className="figma-panel">
        <div className="figma-table-tools">
          <div className="table-search"><span>⌕</span><input placeholder="Search students..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          <span className="table-chip">{filteredStudents.length} record(s)</span>
        </div>

        <div className="figma-table-wrap">
          <table className="figma-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Status</th>
                {isAdmin() && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => {
                const initials = `${student.firstName?.[0] || 'S'}${student.lastName?.[0] || ''}`.toUpperCase();
                return (
                  <tr key={student.id}>
                    <td><b>{student.studentId}</b></td>
                    <td>
                      <div className="person-cell"><span>{initials}</span><div><strong>{student.firstName} {student.lastName}</strong><small>{student.email}</small></div></div>
                    </td>
                    <td>{student.email}</td>
                    <td>{student.program || student.department || 'Computer Science'}</td>
                    <td>{student.semester}</td>
                    <td><span className="status-pill active">Active</span></td>
                    {isAdmin() && (
                      <td className="action-cell">
                        <button onClick={() => navigate(`/students/edit/${student.id}`)}>✎</button>
                        <button onClick={() => handleDelete(student.id)}>⌫</button>
                      </td>
                    )}
                  </tr>
                );
              })}
              {filteredStudents.length === 0 && <tr><td colSpan={isAdmin() ? 7 : 6} className="empty-cell">No students found</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default StudentList;
