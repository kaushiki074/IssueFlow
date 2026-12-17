import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUser } from '../services/authService';
import '../App.css';

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await registerUser(formData);

            alert('Registration successful! Please login.');
            navigate('/login');

        } catch (err) {
            console.error('Registration error:', err);

            setError(
                err.response?.data || 'Registration failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">

            <div className="auth-brand">
                <h1>IssueFlow</h1>
                <p>Manage smarter. Work better.</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>

                <div className="auth-heading">
                    <span>GET STARTED</span>
                    <h2>Create your account</h2>
                    <p>Join IssueFlow and manage your work smarter.</p>
                </div>

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {/* Username */}
                <div className="auth-field floating-field">
                    <input
                        id="register-username"
                        type="text"
                        name="username"
                        placeholder=" "
                        value={formData.username}
                        onChange={handleChange}
                        required
                    />
                    <label htmlFor="register-username">
                        Username
                    </label>
                </div>

                {/* Email */}
                <div className="auth-field floating-field">
                    <input
                        id="register-email"
                        type="email"
                        name="email"
                        placeholder=" "
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                    <label htmlFor="register-email">
                        Email Address
                    </label>
                </div>

                {/* Password */}
                <div className="auth-field floating-field">
                    <input
                        id="register-password"
                        type="password"
                        name="password"
                        placeholder=" "
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />
                    <label htmlFor="register-password">
                        Password
                    </label>
                </div>

                <button
                    className="auth-submit"
                    type="submit"
                    disabled={loading}
                >
                    {loading ? 'Creating Account...' : 'Create Account'}
                </button>

                <div className="auth-footer">
                    <p>
                        Already have an account?{' '}
                        <span onClick={() => navigate('/login')}>
                            Sign In
                        </span>
                    </p>
                </div>

            </form>

            <p className="auth-copyright">
                © 2026 IssueFlow. All rights reserved.
            </p>

        </div>
    );
}

export default Register;