import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllFaculty, getMyFacultyProfile, deleteFaculty } from '../../api/faculty';
import { isAdmin, isFaculty } from '../../utils/auth';

const FacultyList = () => {
    const [faculty, setFaculty] = useState([]);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const fetchFaculty = useCallback(async () => {
        try {
            if (isFaculty()) {
                const res = await getMyFacultyProfile();
                setFaculty([res.data]);
            } else {
                const res = await getAllFaculty();
                setFaculty(res.data);
            }
        } catch {
            setError('Unable to fetch faculty data');
        }
    }, []);

    useEffect(() => {
        fetchFaculty();
    }, [fetchFaculty]);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            await deleteFaculty(id);
            fetchFaculty();
        }
    };

    return (
        <div className="container page-enter mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>{isFaculty() ? '👨‍🏫 My Faculty Profile' : '👨‍🏫 Faculty'}</h3>
                <div>
                    <button className="btn btn-secondary me-2"
                            onClick={() => navigate('/dashboard')}>
                        ← Back
                    </button>
                    {isAdmin() && (
                        <button className="btn btn-success"
                                onClick={() => navigate('/faculty/add')}>
                            + Add Faculty
                        </button>
                    )}
                </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}
            {isFaculty() && <div className="alert alert-info">Faculty access is limited to your own profile.</div>}

            <div className="table-responsive">
                <table className="table table-bordered table-hover shadow">
                    <thead className="table-dark">
                    <tr>
                        <th>ID</th>
                        <th>Faculty ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Department</th>
                        <th>Designation</th>
                        {isAdmin() && <th>Actions</th>}
                    </tr>
                    </thead>
                    <tbody>
                    {faculty.map((f) => (
                        <tr key={f.id}>
                            <td>{f.id}</td>
                            <td>{f.facultyId}</td>
                            <td>{f.firstName} {f.lastName}</td>
                            <td>{f.email}</td>
                            <td>{f.department}</td>
                            <td>{f.designation}</td>
                            {isAdmin() && (
                                <td>
                                    <button className="btn btn-warning btn-sm me-2"
                                            onClick={() => navigate(`/faculty/edit/${f.id}`)}>
                                        Edit
                                    </button>
                                    <button className="btn btn-danger btn-sm"
                                            onClick={() => handleDelete(f.id)}>
                                        Delete
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                    {faculty.length === 0 && (
                        <tr>
                            <td colSpan={isAdmin() ? 7 : 6} className="text-center">
                                No faculty found
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default FacultyList;
