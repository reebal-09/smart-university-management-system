import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createStudent, getStudentById, updateStudent } from '../../api/student';

const StudentForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        studentId: '', firstName: '', lastName: '',
        email: '', password: '', phone: '', program: '', semester: 1
    });

    useEffect(() => {
        if (id) {
            getStudentById(id).then((res) => setForm({...res.data, password: ''}));
        }
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (id) {
                await updateStudent(id, form);
            } else {
                await createStudent(form);
            }
            navigate('/students');
        } catch (err) {
            alert('Error saving student');
        }
    };

    return (
        <div className="container page-enter mt-4">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card shadow">
                        <div className="card-body">
                            <h4 className="mb-4">
                                {id ? '✏️ Edit Student' : '➕ Add Student'}
                            </h4>
                            {!id && <div className="alert alert-info">This also creates the student login account.</div>}
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label">Student ID</label>
                                    <input type="text" className="form-control"
                                           value={form.studentId}
                                           onChange={(e) => setForm({...form, studentId: e.target.value})}
                                           required />
                                </div>
                                <div className="row">
                                    <div className="col mb-3">
                                        <label className="form-label">First Name</label>
                                        <input type="text" className="form-control"
                                               value={form.firstName}
                                               onChange={(e) => setForm({...form, firstName: e.target.value})}
                                               required />
                                    </div>
                                    <div className="col mb-3">
                                        <label className="form-label">Last Name</label>
                                        <input type="text" className="form-control"
                                               value={form.lastName}
                                               onChange={(e) => setForm({...form, lastName: e.target.value})}
                                               required />
                                    </div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Email / Login Email</label>
                                    <input type="email" className="form-control"
                                           value={form.email}
                                           onChange={(e) => setForm({...form, email: e.target.value})}
                                           required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Password {id && '(leave blank to keep old password)'}</label>
                                    <input type="password" className="form-control"
                                           value={form.password}
                                           onChange={(e) => setForm({...form, password: e.target.value})}
                                           placeholder={id ? 'Leave blank to keep current password' : 'Default: Student@123 if empty'} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Phone</label>
                                    <input type="text" className="form-control"
                                           value={form.phone || ''}
                                           onChange={(e) => setForm({...form, phone: e.target.value})} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Program</label>
                                    <input type="text" className="form-control"
                                           value={form.program || ''}
                                           onChange={(e) => setForm({...form, program: e.target.value})}
                                           required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Semester</label>
                                    <input type="number" className="form-control"
                                           value={form.semester}
                                           min="1" max="8"
                                           onChange={(e) => setForm({...form, semester: e.target.value})}
                                           required />
                                </div>
                                <div className="d-flex gap-2">
                                    <button type="submit" className="btn btn-primary">
                                        {id ? 'Update' : 'Save'}
                                    </button>
                                    <button type="button" className="btn btn-secondary"
                                            onClick={() => navigate('/students')}>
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

export default StudentForm;
