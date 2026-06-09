import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllStudents, getMyStudentProfile, deleteStudent } from '../../api/student';
import { isAdmin, isFaculty, isStudent } from '../../utils/auth';

const StudentList = () => {
    const [students, setStudents] = useState([]);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            if (isStudent()) {
                const res = await getMyStudentProfile();
                setStudents([res.data]);
            } else {
                const res = await getAllStudents();
                setStudents(res.data);
            }
        } catch (err) {
            console.error(err);
            setError('Unable to fetch student data');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            await deleteStudent(id);
            fetchStudents();
        }
    };

    return (
        <div className="container page-enter mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>{isStudent() ? '👨‍🎓 My Student Profile' : '👨‍🎓 Students'}</h3>
                <div>
                    <button className="btn btn-secondary me-2"
                            onClick={() => navigate('/dashboard')}>
                        ← Back
                    </button>
                    {isAdmin() && (
                        <button className="btn btn-primary"
                                onClick={() => navigate('/students/add')}>
                            + Add Student
                        </button>
                    )}
                </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}
            {isFaculty() && <div className="alert alert-info">Faculty access is view-only for students.</div>}
            {isStudent() && <div className="alert alert-info">Student access is limited to your own profile.</div>}

            <div className="table-responsive">
                <table className="table table-bordered table-hover shadow">
                    <thead className="table-dark">
                    <tr>
                        <th>ID</th>
                        <th>Student ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Program</th>
                        <th>Semester</th>
                        {isAdmin() && <th>Actions</th>}
                    </tr>
                    </thead>
                    <tbody>
                    {students.map((s) => (
                        <tr key={s.id}>
                            <td>{s.id}</td>
                            <td>{s.studentId}</td>
                            <td>{s.firstName} {s.lastName}</td>
                            <td>{s.email}</td>
                            <td>{s.program}</td>
                            <td>{s.semester}</td>
                            {isAdmin() && (
                                <td>
                                    <button className="btn btn-warning btn-sm me-2"
                                            onClick={() => navigate(`/students/edit/${s.id}`)}>
                                        Edit
                                    </button>
                                    <button className="btn btn-danger btn-sm"
                                            onClick={() => handleDelete(s.id)}>
                                        Delete
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                    {students.length === 0 && (
                        <tr>
                            <td colSpan={isAdmin() ? 7 : 6} className="text-center">
                                No students found
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StudentList;
