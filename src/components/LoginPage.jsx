import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, User, Lock, Mail, Phone, ArrowRight, Eye, EyeOff, UserCheck } from 'lucide-react';
import './Auth.css';

const GoogleIcon = () => (
    <svg className="google-svg-icon" viewBox="0 0 24 24" width="20" height="20">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
    </svg>
);

export default function LoginPage() {
    const [isRegister, setIsRegister] = useState(false); // false = Login, true = Sign in / Register
    
    // Form fields
    const [userName, setUserName] = useState('');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);

    const { customerSignup, customerLogin, adminLogin, adminUser, adminToken, googleLogin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const searchParams = new URLSearchParams(location.search);
    const redirectTarget = searchParams.get('redirect') || '/';

    // If an administrator is already logged in, redirect them to admin dashboard
    useEffect(() => {
        if (adminUser && adminToken && ['admin', 'office_staff', 'technician'].includes(adminUser.role)) {
            const adminDest = (redirectTarget && redirectTarget.startsWith('/admin') && redirectTarget !== '/admin/login')
                ? redirectTarget
                : '/admin/dashboard';
            navigate(adminDest, { replace: true });
        }
    }, [adminUser, adminToken, redirectTarget, navigate]);

    const handleGoogleSignIn = async () => {
        setError('');
        setGoogleLoading(true);
        try {
            const res = await googleLogin();
            setGoogleLoading(false);
            if (res.success) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                const dest = (redirectTarget && !redirectTarget.startsWith('/admin')) ? redirectTarget : '/';
                navigate(dest);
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

        const cleanEmail = email.trim();
        const cleanPassword = password.trim();

        if (!cleanEmail || !cleanPassword) {
            setError('Please enter Email Address and Password.');
            return;
        }

        setLoading(true);

        if (isRegister) {
            if (!fullName.trim()) {
                setLoading(false);
                setError('Please enter your Full Name.');
                return;
            }
            const uName = userName.trim() || cleanEmail.split('@')[0];
            const regRes = await customerSignup({
                user_name: uName,
                full_name: fullName.trim(),
                email_address: cleanEmail,
                phone_number: phone.trim() || '9876543210',
                password: cleanPassword
            });
            setLoading(false);

            if (regRes.success) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                const customerDest = (redirectTarget && !redirectTarget.startsWith('/admin')) ? redirectTarget : '/';
                navigate(customerDest);
            } else {
                setError(regRes.message || 'Registration failed. Please try again.');
            }
            return;
        }

        // --- AUTHENTICATION FLOW (Backend Authoritative Role Determination) ---
        // 1. First, attempt Admin / Staff authentication via /auth/admin-login
        const adminRes = await adminLogin(cleanEmail, cleanPassword);

        if (adminRes.success) {
            setLoading(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            // Direct administrator to the admin dashboard (or specific requested admin sub-route)
            const adminDest = (redirectTarget && redirectTarget.startsWith('/admin') && redirectTarget !== '/admin/login')
                ? redirectTarget
                : '/admin/dashboard';
            navigate(adminDest);
            return;
        }

        // 2. If not an admin/staff account, attempt Customer login via /auth/customer-login
        const customerRes = await customerLogin(cleanEmail, cleanPassword);
        setLoading(false);

        if (customerRes.success) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            // Customer accounts must never be routed to admin destinations
            const customerDest = (redirectTarget && !redirectTarget.startsWith('/admin'))
                ? redirectTarget
                : '/';
            navigate(customerDest);
            return;
        }

        // 3. Neither admin nor customer credentials matched
        setError('Invalid Email or Password.');
    };

    return (
        <div className="auth-page-root">
            <div className="auth-card-container">

                <div className="auth-header">
                    <span className="auth-badge">
                        {isRegister ? 'NEW REGISTRATION' : 'ACCOUNT ACCESS'}
                    </span>
                    <h2>
                        {isRegister ? 'CREATE NEW ACCOUNT' : 'USER LOGIN & ACCESS'}
                    </h2>
                    <p>
                        {isRegister ? 'Register your account to save your bookings in database' : 'Enter your email address and password to log in'}
                    </p>
                </div>

                <div className="auth-mode-toggle-sub">
                    <button
                        type="button"
                        className={`auth-sub-tab ${!isRegister ? 'active' : ''}`}
                        onClick={() => { setIsRegister(false); setError(''); }}
                    >
                        Login
                    </button>
                    <button
                        type="button"
                        className={`auth-sub-tab ${isRegister ? 'active' : ''}`}
                        onClick={() => { setIsRegister(true); setError(''); }}
                    >
                        Sign in
                    </button>
                </div>

                {searchParams.get('redirect') === '/book-service' && (
                    <div className="auth-info-banner">
                        🔒 Please log in or register your account to continue to Express AC Service Booking.
                    </div>
                )}

                {error && <div className="auth-error-banner">{error}</div>}

                {/* 1-CLICK REAL FIREBASE GOOGLE SIGN-IN BUTTON */}
                <div className="google-auth-section">
                    <button
                        type="button"
                        className="btn-google-login"
                        onClick={handleGoogleSignIn}
                        disabled={loading || googleLoading}
                    >
                        <GoogleIcon />
                        <span>
                            {googleLoading
                                ? 'Connecting to Google...'
                                : (isRegister ? 'Sign in with Google' : 'Continue with Google')}
                        </span>
                    </button>

                    <div className="auth-divider">
                        <span>OR CONTINUE WITH EMAIL</span>
                    </div>
                </div>

                <form className="auth-form" onSubmit={handleLogin}>
                    
                    {/* REGISTRATION EXTRA FIELDS */}
                    {isRegister && (
                        <>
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
                                <label>USERNAME (OPTIONAL)</label>
                                <div className="input-with-icon">
                                    <UserCheck size={18} className="input-icon" />
                                    <input
                                        type="text"
                                        className="auth-input"
                                        placeholder="e.g. rajesh_kumar"
                                        value={userName}
                                        onChange={(e) => setUserName(e.target.value)}
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    {/* EMAIL ADDRESS */}
                    <div className="input-group">
                        <label>EMAIL ADDRESS *</label>
                        <div className="input-with-icon">
                            <Mail size={18} className="input-icon" />
                            <input
                                type="email"
                                className="auth-input"
                                placeholder="enter your email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* PHONE NUMBER FOR REGISTRATION */}
                    {isRegister && (
                        <div className="input-group">
                            <label>PHONE NUMBER</label>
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
                    )}

                    {/* PASSWORD */}
                    <div className="input-group">
                        <div className="label-row">
                            <label>PASSWORD *</label>
                        </div>
                        <div className="input-with-icon">
                            <Lock size={18} className="input-icon" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="auth-input"
                                placeholder="••••••••"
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
                    </div>

                    <button type="submit" disabled={loading || googleLoading} className="btn-auth-submit">
                        <span>
                            {loading
                                ? 'Processing...'
                                : (isRegister ? 'Sign in' : 'Login')}
                        </span>
                        <ArrowRight size={16} />
                    </button>
                </form>
            </div>
        </div>
    );
}
