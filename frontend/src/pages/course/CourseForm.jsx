import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createCourse, getCourseById, updateCourse } from '../../api/course';
import { getAllFaculty } from '../../api/faculty';

const CourseForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        courseCode: '', courseName: '',
        description: '', creditHours: 3, facultyId: ''
    });
    const [facultyList, setFacultyList] = useState([]);

    useEffect(() => {
        getAllFaculty().then((res) => setFacultyList(res.data));
        if (id) {
            getCourseById(id).then((res) => setForm(res.data));
        }
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (id) {
                await updateCourse(id, form);
            } else {
                await createCourse(form);
            }
            navigate('/courses');
        } catch {
            alert('Error saving course');
        }
    };

    return (
        <div className="container page-enter mt-4">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card shadow">
                        <div className="card-body">
                            <h4 className="mb-4">
                                {id ? '✏️ Edit Course' : '➕ Add Course'}
                            </h4>
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label">Course Code</label>
                                    <input type="text" className="form-control"
                                           value={form.courseCode}
                                           onChange={(e) => setForm({...form, courseCode: e.target.value})}
                                           required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Course Name</label>
                                    <input type="text" className="form-control"
                                           value={form.courseName}
                                           onChange={(e) => setForm({...form, courseName: e.target.value})}
                                           required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Description</label>
                                    <textarea className="form-control"
                                              value={form.description}
                                              onChange={(e) => setForm({...form, description: e.target.value})}
                                              rows="3" />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Credit Hours</label>
                                    <input type="number" className="form-control"
                                           value={form.creditHours}
                                           min="1" max="6"
                                           onChange={(e) => setForm({...form, creditHours: e.target.value})}
                                           required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Faculty</label>
                                    <select className="form-select"
                                            value={form.facultyId}
                                            onChange={(e) => setForm({...form, facultyId: e.target.value})}
                                            required>
                                        <option value="">Select Faculty</option>
                                        {facultyList.map((f) => (
                                            <option key={f.id} value={f.id}>
                                                {f.firstName} {f.lastName}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="d-flex gap-2">
                                    <button type="submit" className="btn btn-warning">
                                        {id ? 'Update' : 'Save'}
                                    </button>
                                    <button type="button" className="btn btn-secondary"
                                            onClick={() => navigate('/courses')}>
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseForm;