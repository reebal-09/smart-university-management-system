import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createFaculty, getFacultyById, updateFaculty } from '../../api/faculty';

const FacultyForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        facultyId: '', firstName: '', lastName: '',
        email: '', password: '', phone: '', department: '', designation: ''
    });

    useEffect(() => {
        if (id) {
            getFacultyById(id).then((res) => setForm({...res.data, password: ''}));
        }
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (id) {
                await updateFaculty(id, form);
            } else {
                await createFaculty(form);
            }
            navigate('/faculty');
        } catch {
            alert('Error saving faculty');
        }
    };

    return (
        <div className="container page-enter mt-4">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card shadow">
                        <div className="card-body">
                            <h4 className="mb-4">
                                {id ? '✏️ Edit Faculty' : '➕ Add Faculty'}
                            </h4>
                            {!id && <div className="alert alert-info">This also creates the faculty login account.</div>}
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label">Faculty ID</label>
                                    <input type="text" className="form-control"
                                           value={form.facultyId}
                                           onChange={(e) => setForm({...form, facultyId: e.target.value})}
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
                                           placeholder={id ? 'Leave blank to keep current password' : 'Default: Faculty@123 if empty'} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Phone</label>
                                    <input type="text" className="form-control"
                                           value={form.phone || ''}
                                           onChange={(e) => setForm({...form, phone: e.target.value})} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Department</label>
                                    <input type="text" className="form-control"
                                           value={form.department || ''}
                                           onChange={(e) => setForm({...form, department: e.target.value})}
                                           required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Designation</label>
                                    <input type="text" className="form-control"
                                           value={form.designation || ''}
                                           onChange={(e) => setForm({...form, designation: e.target.value})}
                                           required />
                                </div>
                                <div className="d-flex gap-2">
                                    <button type="submit" className="btn btn-success">
                                        {id ? 'Update' : 'Save'}
                                    </button>
                                    <button type="button" className="btn btn-secondary"
                                            onClick={() => navigate('/faculty')}>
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

export default FacultyForm;
