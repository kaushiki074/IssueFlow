import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateUser } from '../services/api';

function Settings() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const [username, setUsername] = useState(user.username || '');
    const [email, setEmail] = useState(user.email || '');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSave = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setLoading(true);

        try {
            const response = await updateUser(user.id, {
                username,
                email
            });

            localStorage.setItem('user', JSON.stringify(response.data));
            setMessage('Profile updated successfully!');
        } catch (err) {
            setError(err.response?.data || 'Unable to update profile.');
        } finally {
            setLoading(false);
        }
    };

    const handleAddAccount = () => {
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    return (
        <div className="main-content settings-page">

            <div className="settings-header">
                <h1>Settings</h1>
                <p>Manage your account information and preferences.</p>
            </div>

            <div className="settings-card">
                <div className="settings-card-heading">
                    <div className="settings-icon">✦</div>
                    <div>
                        <h2>Profile Information</h2>
                        <p>Update your personal account details.</p>
                    </div>
                </div>

                <form onSubmit={handleSave} className="settings-form">

                    <div className="settings-field floating-settings-field">
                        <input
                            id="settings-username"
                            type="text"
                            placeholder=" "
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                        <label htmlFor="settings-username">Username</label>
                    </div>

                    <div className="settings-field floating-settings-field">
                        <input
                            id="settings-email"
                            type="email"
                            placeholder=" "
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        <label htmlFor="settings-email">Email Address</label>
                    </div>

                    {message && (
                        <p className="settings-success">{message}</p>
                    )}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    <div className="settings-actions">
                        <button
                            type="submit"
                            className="settings-save-btn"
                            disabled={loading}
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>

                        <button
                            type="button"
                            className="add-account-btn"
                            onClick={handleAddAccount}
                        >
                            + Add New Account
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default Settings;
