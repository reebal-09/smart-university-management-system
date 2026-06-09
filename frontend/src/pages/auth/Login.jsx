import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../../api/auth';
import { setAuth } from '../../utils/auth';

const Login = () => {
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await login(form);
            setAuth(res.data.token, res.data.role, res.data.email, res.data.userId);
            navigate('/dashboard');
        } catch {
            setError('Invalid email or password');
        }
    };

    return (
        <div className="container mt-5 page-enter auth-page">
            <div className="row justify-content-center">
                <div className="col-md-4">
                    <div className="card shadow auth-card">
                        <div className="card-body">
                            <h3 className="card-title text-center mb-4">
                                🎓 University Login
                            </h3>
                            {error && <div className="alert alert-danger">{error}</div>}
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label">Email</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        value={form.email}
                                        onChange={(e) => setForm({...form, email: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Password</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        value={form.password}
                                        onChange={(e) => setForm({...form, password: e.target.value})}
                                        required
                                    />
                                </div>
                                <button type="submit" className="btn btn-primary w-100">
                                    Login
                                </button>
                                <p className="text-center mt-3">
                                    Don't have an account?{' '}
                                    <span className="text-primary" style={{cursor:'pointer'}}
                                          onClick={() => navigate('/register')}>
                                        Register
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

export default Login;