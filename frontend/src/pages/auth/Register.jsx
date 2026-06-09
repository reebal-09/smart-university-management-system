import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../../api/auth';
import { setAuth } from '../../utils/auth';

const Register = () => {
    const [form, setForm] = useState({
        firstName: '', lastName: '', email: '', password: ''
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await register(form);
            setAuth(res.data.token, res.data.role, res.data.email, res.data.userId);
            navigate('/dashboard');
        } catch {
            setError('Registration failed. Email may already exist.');
        }
    };

    return (
        <div className="container mt-5 page-enter auth-page">
            <div className="row justify-content-center">
                <div className="col-md-5">
                    <div className="card shadow auth-card">
                        <div className="card-body">
                            <h3 className="card-title text-center mb-4">
                                🎓 Student Register
                            </h3>
                            <p className="text-muted text-center">
                                Public registration is only for students. Faculty/Admin accounts are created by Admin.
                            </p>
                            {error && <div className="alert alert-danger">{error}</div>}
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label">First Name</label>
                                    <input type="text" className="form-control"
                                           value={form.firstName}
                                           onChange={(e) => setForm({...form, firstName: e.target.value})}
                                           required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Last Name</label>
                                    <input type="text" className="form-control"
                                           value={form.lastName}
                                           onChange={(e) => setForm({...form, lastName: e.target.value})}
                                           required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Email</label>
                                    <input type="email" className="form-control"
                                           value={form.email}
                                           onChange={(e) => setForm({...form, email: e.target.value})}
                                           required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Password</label>
                                    <input type="password" className="form-control"
                                           value={form.password}
                                           onChange={(e) => setForm({...form, password: e.target.value})}
                                           required />
                                </div>
                                <button type="submit" className="btn btn-success w-100">
                                    Register as Student
                                </button>
                                <p className="text-center mt-3">
                                    Already have an account?{' '}
                                    <span className="text-primary" style={{cursor:'pointer'}}
                                          onClick={() => navigate('/login')}>
                                        Login
                                    </span>
                                </p>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
