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

    useEffect(() => {
        fetchCourses();
    }, [fetchCourses]);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            await deleteCourse(id);
            fetchCourses();
        }
    };

    return (
        <div className="container page-enter mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>📚 Courses</h3>
                <div>
                    <button className="btn btn-secondary me-2"
                            onClick={() => navigate('/dashboard')}>
                        ← Back
                    </button>
                    {isAdmin() && (
                        <button className="btn btn-warning"
                                onClick={() => navigate('/courses/add')}>
                            + Add Course
                        </button>
                    )}
                </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}
            {(isFaculty() || isStudent()) && <div className="alert alert-info">Course access is view-only for your role.</div>}

            <div className="table-responsive">
                <table className="table table-bordered table-hover shadow">
                    <thead className="table-dark">
                    <tr>
                        <th>ID</th>
                        <th>Course Code</th>
                        <th>Course Name</th>
                        <th>Credit Hours</th>
                        <th>Faculty</th>
                        {isAdmin() && <th>Actions</th>}
                    </tr>
                    </thead>
                    <tbody>
                    {courses.map((c) => (
                        <tr key={c.id}>
                            <td>{c.id}</td>
                            <td>{c.courseCode}</td>
                            <td>{c.courseName}</td>
                            <td>{c.creditHours}</td>
                            <td>{c.facultyName || 'Not Assigned'}</td>
                            {isAdmin() && (
                                <td>
                                    <button className="btn btn-warning btn-sm me-2"
                                            onClick={() => navigate(`/courses/edit/${c.id}`)}>
                                        Edit
                                    </button>
                                    <button className="btn btn-danger btn-sm"
                                            onClick={() => handleDelete(c.id)}>
                                        Delete
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                    {courses.length === 0 && (
                        <tr>
                            <td colSpan={isAdmin() ? 6 : 5} className="text-center">
                                No courses found
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CourseList;
