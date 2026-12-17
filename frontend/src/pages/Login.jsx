import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../services/authService';
import '../App.css';

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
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
            const response = await loginUser(formData);

            localStorage.setItem(
                'user',
                JSON.stringify(response.data)
            );

            window.location.href = '/';
        } catch (err) {
            console.error('Login error:', err);

            setError(
                err.response?.data || 'Login failed. Please try again.'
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
                    <span>WELCOME BACK</span>
                    <h2>Sign in to your account</h2>
                    <p>Enter your details to continue to IssueFlow.</p>
                </div>

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {/* Email Field */}
                <div className="auth-field floating-field">
                    <input
                        id="login-email"
                        type="email"
                        name="email"
                        placeholder=" "
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                    <label htmlFor="login-email">
                        Email Address
                    </label>
                </div>

                {/* Password Field */}
                <div className="auth-field floating-field">
                    <input
                        id="login-password"
                        type="password"
                        name="password"
                        placeholder=" "
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />
                    <label htmlFor="login-password">
                        Password
                    </label>
                </div>

                <button
                    className="auth-submit"
                    type="submit"
                    disabled={loading}
                >
                    {loading ? 'Signing in...' : 'Sign In'}
                </button>

                <div className="auth-footer">
                    <p>
                        Don't have an account?{' '}
                        <span onClick={() => navigate('/register')}>
                            Create account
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

export default Login;