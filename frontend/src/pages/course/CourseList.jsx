import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllCourses, deleteCourse } from '../../api/course';
import { isAdmin, isFaculty, isStudent } from '../../utils/auth';

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchCourses = useCallback(async () => {
    try {
      const res = await getAllCourses();
      setCourses(res.data);
    } catch {
      setError('Unable to fetch courses');
    }
  }, []);

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  const getInitials = (name = '') => {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'NA';
    return parts.slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure?')) {
      await deleteCourse(id);
      fetchCourses();
    }
  };

  return (
    <div className="figma-page">
      <div className="figma-page-head">
        <div>
          <h2>Course Management</h2>
          <p>View course schedules and details</p>
        </div>
        {isAdmin() && <button className="figma-primary-btn" onClick={() => navigate('/courses/add')}>＋ Add Course</button>}
      </div>

      {error && <div className="figma-alert danger">{error}</div>}
      {isFaculty() && <div className="figma-alert info">Showing only courses assigned to you.</div>}
      {isStudent() && <div className="figma-alert info">Showing only courses you are enrolled in.</div>}

      <section className="course-card-grid">
        {courses.map((course) => (
          <article className="course-card" key={course.id}>
            <div className="course-card-top">
              <span>{course.courseCode}</span>
              <small>{course.creditHours} Credits</small>
            </div>
            <h3>{course.courseName}</h3>
            <p>{course.department || 'Department of Computer Science'}</p>
            <div className="course-card-foot">
              <div className="faculty-mini"><span>{getInitials(course.facultyName)}</span><b>{course.facultyName || 'Not Assigned'}</b></div>
              <small>Fall 2026</small>
            </div>
            {isAdmin() && (
              <div className="course-actions">
                <button onClick={() => navigate(`/courses/edit/${course.id}`)}>Edit</button>
                <button className="danger-action" onClick={() => handleDelete(course.id)}>🗑</button>
              </div>
            )}
          </article>
        ))}
        {courses.length === 0 && <div className="figma-panel empty-card">No courses found</div>}
      </section>
    </div>
  );
};

export default CourseList;
