import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, ArrowRight, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import './Auth.css';

const GoogleIcon = () => (
    <svg className="google-svg-icon" viewBox="0 0 24 24" width="20" height="20">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
    </svg>
);

export default function RegisterPage() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [googleLoading, setGoogleLoading] = useState(false);

    const { register, googleLogin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const searchParams = new URLSearchParams(location.search);
    const redirectTarget = searchParams.get('redirect') || '/';

    const handleGoogleSignIn = async () => {
        setError('');
        setGoogleLoading(true);
        try {
            const res = await googleLogin();
            setGoogleLoading(false);
            if (res.success) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                navigate(redirectTarget);
            } else {
                setError(res.message || 'Google Sign-In failed.');
            }
        } catch (err) {
            setGoogleLoading(false);
            setError('Google sign-in encountered an error. Please try again.');
        }
    };

    const calculateStrength = (pass) => {
        if (!pass) return { text: '', color: '', percent: 0 };
        if (pass.length < 6) return { text: 'Weak', color: '#EF4444', percent: 33 };
        if (pass.length < 10) return { text: 'Medium', color: '#F59E0B', percent: 66 };
        return { text: 'Strong', color: '#10B981', percent: 100 };
    };

    const strength = calculateStrength(password);

    const handleRegister = (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Password and Confirm Password do not match!');
            return;
        }

        const res = register(fullName, email, password, confirmPassword);
        if (res.success) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            navigate(redirectTarget);
        } else {
            setError(res.error || 'Registration failed. Please try again.');
        }
    };

    return (
        <div className="auth-page-root">
            <div className="auth-card-container">
                <div className="auth-header">
                    <span className="auth-badge">CUSTOMER REGISTRATION</span>
                    <h2>CREATE ACCOUNT</h2>
                    <p>Register for express AC service booking and 24/7 priority support</p>
                </div>

                {error && <div className="auth-error-banner">{error}</div>}

                {/* 1-CLICK REAL FIREBASE GOOGLE SIGN-IN BUTTON */}
                <div className="google-auth-section">
                    <button
                        type="button"
                        className="btn-google-login"
                        onClick={handleGoogleSignIn}
                        disabled={googleLoading}
                    >
                        <GoogleIcon />
                        <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
                    </button>

                    <div className="auth-divider">
                        <span>OR FILL REGISTRATION DETAILS</span>
                    </div>
                </div>

                <form className="auth-form" onSubmit={handleRegister}>
                    <div className="input-group">
                        <label>FULL NAME *</label>
                        <div className="input-with-icon">
                            <User size={18} className="input-icon" />
                            <input
                                type="text"
                                className="auth-input"
                                placeholder="e.g. Rahul Sharma"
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
                                placeholder="e.g. rahul@gmail.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <div className="label-row">
                            <label>PASSWORD *</label>
                            {password && (
                                <span style={{ fontSize: '11px', fontWeight: '800', color: strength.color }}>
                                    {strength.text} Password
                                </span>
                            )}
                        </div>
                        <div className="input-with-icon">
                            <Lock size={18} className="input-icon" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="auth-input"
                                placeholder="Create a strong password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                className="toggle-password-btn"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label="Toggle password visibility"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        {password && (
                            <div className="strength-bar-bg">
                                <div
                                    className="strength-bar-fill"
                                    style={{ width: `${strength.percent}%`, backgroundColor: strength.color }}
                                ></div>
                            </div>
                        )}
                    </div>

                    <div className="input-group">
                        <div className="label-row">
                            <label>CONFIRM PASSWORD *</label>
                            {confirmPassword && password === confirmPassword && (
                                <span style={{ fontSize: '11px', fontWeight: '800', color: '#10B981', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                    <CheckCircle2 size={12} /> Passwords Match
                                </span>
                            )}
                        </div>
                        <div className="input-with-icon">
                            <Lock size={18} className="input-icon" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="auth-input"
                                placeholder="Re-enter password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn-auth-submit">
                        <span>Create Account</span>
                        <ArrowRight size={16} />
                    </button>
                </form>

                <div className="auth-footer-action">
                    <span>Already have an account?</span>
                    <Link to={`/login${location.search}`} className="btn-secondary-link">
                        Log In
                    </Link>
                </div>
            </div>
        </div>
    );
}
