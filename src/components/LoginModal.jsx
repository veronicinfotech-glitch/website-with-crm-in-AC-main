import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Lock, Mail, User, Phone, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import './LoginModal.css';

const GoogleIcon = () => (
    <svg className="google-svg-icon" viewBox="0 0 24 24" width="20" height="20">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
    </svg>
);

export default function LoginModal({ isOpen, onClose, onSuccess, title = "CUSTOMER LOGIN REQUIRED" }) {
    const { customerAuth, googleLogin } = useAuth();
    const [userName, setUserName] = useState('');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);

    if (!isOpen) return null;

    const handleGoogleQuickLogin = async () => {
        setGoogleLoading(true);
        setError('');
        try {
            const res = await googleLogin();
            setGoogleLoading(false);
            if (res.success) {
                if (onSuccess) onSuccess();
                onClose();
            } else {
                setError(res.message || 'Google Sign-In failed.');
            }
        } catch (err) {
            setGoogleLoading(false);
            setError('Google sign-in encountered an error. Please try again.');
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        if (!userName.trim() || !fullName.trim() || !email.trim() || !password.trim()) {
            setError('Please enter Username, Full Name, Email Address, and Password.');
            return;
        }

        setLoading(true);
        const res = await customerAuth({
            user_name: userName,
            full_name: fullName,
            email_address: email,
            phone_number: phone || '9876543210',
            password: password
        });
        setLoading(false);

        if (res.success) {
            if (onSuccess) onSuccess();
            onClose();
        } else {
            setError(res.message || 'Authentication failed. Please check inputs.');
        }
    };

    return (
        <div className="login-modal-overlay" onClick={onClose}>
            <div className="login-modal-card" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={onClose} aria-label="Close Modal">
                    <X size={20} />
                </button>

                <div className="modal-header">
                    <h2>CUSTOMER LOGIN & ACCESS</h2>
                    <p>Enter your details to log in to your account.</p>
                </div>

                {error && <div className="modal-error-banner">{error}</div>}

                {/* 1-CLICK GOOGLE SIGN-IN */}
                <div className="google-auth-section">
                    <button
                        type="button"
                        className="btn-google-login"
                        onClick={handleGoogleQuickLogin}
                        disabled={loading || googleLoading}
                    >
                        <GoogleIcon />
                        <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
                    </button>
                    <div className="auth-divider">
                        <span>OR CONTINUE WITH CREDENTIALS</span>
                    </div>
                </div>

                <form className="modal-form" onSubmit={handleLogin}>
                    <div className="input-group">
                        <label>USER NAME *</label>
                        <div className="input-with-icon">
                            <UserCheck size={18} className="input-icon" />
                            <input
                                type="text"
                                className="auth-input"
                                placeholder="e.g. rajesh_kumar"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>FULL NAME *</label>
                        <div className="input-with-icon">
                            <User size={18} className="input-icon" />
                            <input
                                type="text"
                                className="auth-input"
                                placeholder="e.g. Rajesh Kumar"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>EMAIL ADDRESS *</label>
                        <div className="input-with-icon">
                            <Mail size={18} className="input-icon" />
                            <input
                                type="email"
                                className="auth-input"
                                placeholder="rajesh@gmail.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>PHONE NUMBER (OPTIONAL)</label>
                        <div className="input-with-icon">
                            <Phone size={18} className="input-icon" />
                            <input
                                type="tel"
                                className="auth-input"
                                placeholder="+91 98765 43210"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>PASSWORD *</label>
                        <div className="input-with-icon">
                            <Lock size={18} className="input-icon" />
                            <input
                                type="password"
                                className="auth-input"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="btn-modal-submit">
                        <span>{loading ? 'Logging in...' : 'Log In & Continue Booking'}</span>
                        <ArrowRight size={16} />
                    </button>
                </form>
            </div>
        </div>
    );
}
