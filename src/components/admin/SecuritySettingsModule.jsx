import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
    ShieldCheck,
    KeyRound,
    AlertTriangle,
    Eye,
    EyeOff,
    CheckCircle2,
    XCircle,
    Trash2,
    Database,
    Lock,
    PackageCheck,
    FileSpreadsheet,
    Mail,
    User
} from 'lucide-react';
import './SecuritySettingsModule.css';

export default function SecuritySettingsModule() {
    const { adminUser } = useAuth();
    const [activeTab, setActiveTab] = useState('account'); // 'account' | 'wipe'

    // Change Password Form State
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [pwdLoading, setPwdLoading] = useState(false);
    const [pwdSuccess, setPwdSuccess] = useState('');
    const [pwdError, setPwdError] = useState('');

    // Wipe CRM Data Form State
    const [wipePassword, setWipePassword] = useState('');
    const [showWipePassword, setShowWipePassword] = useState(false);
    const [wipeConfirmText, setWipeConfirmText] = useState('');
    const [wipeAgreement, setWipeAgreement] = useState(false);
    const [wipeLoading, setWipeLoading] = useState(false);
    const [wipeSuccess, setWipeSuccess] = useState('');
    const [wipeError, setWipeError] = useState('');
    const [wipeSummary, setWipeSummary] = useState(null);

    // Handle Change Password Submit
    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPwdSuccess('');
        setPwdError('');

        if (!currentPassword) {
            setPwdError('Please enter your current account password.');
            return;
        }

        if (newPassword.length < 8) {
            setPwdError('New password must be at least 8 characters long.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setPwdError('New password and confirmation do not match.');
            return;
        }

        setPwdLoading(true);
        try {
            const res = await api.post('/admin/change-password', {
                current_password: currentPassword,
                new_password: newPassword,
                confirm_password: confirmPassword
            });

            if (res.success) {
                setPwdSuccess(res.message || 'Password updated successfully!');
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
            } else {
                setPwdError(res.message || 'Failed to update password.');
            }
        } catch (err) {
            setPwdError(err.response?.data?.message || err.message || 'An error occurred while updating password.');
        } finally {
            setPwdLoading(false);
        }
    };

    // Handle Wipe CRM Data Submit
    const handleWipeData = async (e) => {
        e.preventDefault();
        setWipeSuccess('');
        setWipeError('');
        setWipeSummary(null);

        if (!wipePassword) {
            setWipeError('Please enter your administrator account password.');
            return;
        }

        if (wipeConfirmText !== 'WIPE CRM DATA') {
            setWipeError('Please type exact confirmation text: WIPE CRM DATA');
            return;
        }

        if (!wipeAgreement) {
            setWipeError('Please check the acknowledgement box to proceed.');
            return;
        }

        setWipeLoading(true);
        try {
            const res = await api.post('/admin/wipe-crm-data', {
                password: wipePassword,
                confirm_text: wipeConfirmText
            });

            if (res.success) {
                setWipeSuccess(res.message || 'CRM operational data has been wiped successfully.');
                setWipeSummary(res.data?.wiped_records || null);
                setWipePassword('');
                setWipeConfirmText('');
                setWipeAgreement(false);

                // Notify other modules to reload state
                window.dispatchEvent(new Event('crmNotificationUpdate'));
                window.dispatchEvent(new Event('leadStatusChanged'));
            } else {
                setWipeError(res.message || 'Failed to wipe CRM data.');
            }
        } catch (err) {
            setWipeError(err.response?.data?.message || err.message || 'An error occurred during data wipe.');
        } finally {
            setWipeLoading(false);
        }
    };

    return (
        <div className="security-module-container">
            {/* Header */}
            <div className="security-header">
                <div>
                    <h1 className="security-title">Account & Security Management</h1>
                    <p className="security-subtitle">
                        Manage your administrator login credentials, security preferences, and system data controls.
                    </p>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="security-tabs">
                <button
                    type="button"
                    className={`security-tab-btn ${activeTab === 'account' ? 'active' : ''}`}
                    onClick={() => setActiveTab('account')}
                >
                    <KeyRound size={16} />
                    <span>Account & Password</span>
                </button>

                <button
                    type="button"
                    className={`security-tab-btn danger-tab ${activeTab === 'wipe' ? 'active' : ''}`}
                    onClick={() => setActiveTab('wipe')}
                >
                    <Trash2 size={16} />
                    <span>Wipe CRM Data</span>
                </button>
            </div>

            {/* TAB 1: ACCOUNT & CHANGE PASSWORD */}
            {activeTab === 'account' && (
                <div className="security-card">
                    <div className="security-card-header">
                        <div className="security-card-icon">
                            <ShieldCheck size={22} />
                        </div>
                        <div>
                            <h2 className="security-card-title">Administrator Account Details</h2>
                            <p className="security-card-desc">
                                Active credentials and password management for your administrator account.
                            </p>
                        </div>
                    </div>

                    {/* Admin Profile Overview */}
                    <div className="admin-info-grid">
                        <div className="admin-info-item">
                            <div className="admin-info-label">Active Login Email</div>
                            <div className="admin-info-value">
                                <Mail size={16} className="text-teal-600" />
                                <span>{adminUser?.email || 'princeac2017@gmail.com'}</span>
                            </div>
                        </div>

                        <div className="admin-info-item">
                            <div className="admin-info-label">Administrator Name</div>
                            <div className="admin-info-value">
                                <User size={16} className="text-blue-600" />
                                <span>{adminUser?.name || 'Prince AC Admin'}</span>
                            </div>
                        </div>

                        <div className="admin-info-item">
                            <div className="admin-info-label">System Role</div>
                            <div className="admin-info-value">
                                <ShieldCheck size={16} className="text-emerald-600" />
                                <span>Administrator</span>
                            </div>
                        </div>
                    </div>

                    {/* Change Password Form */}
                    <div style={{ marginTop: '2rem' }}>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.4rem' }}>
                            Update Password
                        </h3>
                        <p style={{ fontSize: '0.82rem', color: '#64748B', marginBottom: '1.5rem' }}>
                            Choose a strong, unique password with at least 8 characters. Passwords are securely hashed using bcrypt on the server.
                        </p>

                        {pwdSuccess && (
                            <div className="feedback-msg success">
                                <CheckCircle2 size={18} />
                                <span>{pwdSuccess}</span>
                            </div>
                        )}

                        {pwdError && (
                            <div className="feedback-msg error">
                                <XCircle size={18} />
                                <span>{pwdError}</span>
                            </div>
                        )}

                        <form onSubmit={handleChangePassword} style={{ maxWidth: '480px' }}>
                            <div className="form-group">
                                <label className="form-label">Current Password *</label>
                                <div className="form-input-wrapper">
                                    <input
                                        type={showCurrent ? 'text' : 'password'}
                                        className="form-input"
                                        placeholder="Enter your current password"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle-btn"
                                        onClick={() => setShowCurrent(!showCurrent)}
                                        tabIndex={-1}
                                    >
                                        {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">New Password * (min 8 characters)</label>
                                <div className="form-input-wrapper">
                                    <input
                                        type={showNew ? 'text' : 'password'}
                                        className="form-input"
                                        placeholder="Enter your new secure password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                        minLength={8}
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle-btn"
                                        onClick={() => setShowNew(!showNew)}
                                        tabIndex={-1}
                                    >
                                        {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Confirm New Password *</label>
                                <div className="form-input-wrapper">
                                    <input
                                        type={showConfirm ? 'text' : 'password'}
                                        className="form-input"
                                        placeholder="Repeat new password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle-btn"
                                        onClick={() => setShowConfirm(!showConfirm)}
                                        tabIndex={-1}
                                    >
                                        {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn-save-primary"
                                disabled={pwdLoading || !currentPassword || !newPassword || !confirmPassword}
                            >
                                <Lock size={16} />
                                <span>{pwdLoading ? 'Verifying & Updating...' : 'Save New Password'}</span>
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* TAB 2: WIPE CRM DATA */}
            {activeTab === 'wipe' && (
                <div className="security-card">
                    <div className="security-card-header">
                        <div className="security-card-icon danger">
                            <Trash2 size={22} />
                        </div>
                        <div>
                            <h2 className="security-card-title" style={{ color: '#DC2626' }}>
                                Wipe CRM Operational Data
                            </h2>
                            <p className="security-card-desc">
                                Reset operational CRM records for a clean operational slate while strictly preserving products and accounts.
                            </p>
                        </div>
                    </div>

                    {/* DANGER WARNING BANNER */}
                    <div className="danger-banner">
                        <div className="danger-banner-title">
                            <AlertTriangle size={18} />
                            <span>Permanent Operational Data Reset</span>
                        </div>
                        <p className="danger-banner-text">
                            This action will permanently delete operational activity data, including:
                            <br />
                            <strong>• Bookings, Service Visits, and Calendar Appointments</strong>
                            <br />
                            <strong>• Leads, Customer Inquiries, and Pipeline stages</strong>
                            <br />
                            <strong>• Invoices, Billing Items, and Payment records</strong>
                            <br />
                            <strong>• Purchase Orders, Stock Adjustments, and Inventory Transactions</strong>
                            <br />
                            <strong>• Notifications and Activity Logs</strong>
                        </p>
                    </div>

                    {/* STRICT SAFEGUARD PRESERVATION NOTICE */}
                    <div className="safe-banner">
                        <div className="safe-banner-title">
                            <PackageCheck size={18} />
                            <span>Strict Safeguards — What Is Preserved</span>
                        </div>
                        <p className="safe-banner-text">
                            <strong>1. Products & Catalogue:</strong> All products, specifications, and prices remain 100% intact.
                            <br />
                            <strong>2. Product Images & Uploads:</strong> All product images and files are strictly retained.
                            <br />
                            <strong>3. Administrator Accounts:</strong> Your login credentials, privileges, and settings are never touched.
                            <br />
                            <strong>4. Database Architecture:</strong> Tables, schema constraints, and configurations remain untouched.
                        </p>
                    </div>

                    {wipeSuccess && (
                        <div className="feedback-msg success">
                            <CheckCircle2 size={18} />
                            <span>{wipeSuccess}</span>
                        </div>
                    )}

                    {wipeError && (
                        <div className="feedback-msg error">
                            <XCircle size={18} />
                            <span>{wipeError}</span>
                        </div>
                    )}

                    {/* Two-Step Verification Form */}
                    <form onSubmit={handleWipeData} style={{ maxWidth: '540px' }}>
                        <div className="wipe-confirmation-box">
                            <div className="form-group">
                                <label className="form-label" style={{ color: '#991B1B' }}>
                                    Step 1: Administrator Password Verification *
                                </label>
                                <div className="form-input-wrapper">
                                    <input
                                        type={showWipePassword ? 'text' : 'password'}
                                        className="form-input danger-input"
                                        placeholder="Enter your current password to authorize"
                                        value={wipePassword}
                                        onChange={(e) => setWipePassword(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle-btn"
                                        onClick={() => setShowWipePassword(!showWipePassword)}
                                        tabIndex={-1}
                                    >
                                        {showWipePassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label" style={{ color: '#991B1B' }}>
                                    Step 2: Type "WIPE CRM DATA" to Confirm *
                                </label>
                                <input
                                    type="text"
                                    className="form-input danger-input"
                                    placeholder="WIPE CRM DATA"
                                    value={wipeConfirmText}
                                    onChange={(e) => setWipeConfirmText(e.target.value)}
                                    required
                                />
                            </div>

                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', marginTop: '1rem' }}>
                                <input
                                    type="checkbox"
                                    id="wipeAgreement"
                                    checked={wipeAgreement}
                                    onChange={(e) => setWipeAgreement(e.target.checked)}
                                    style={{ marginTop: '3px', cursor: 'pointer' }}
                                />
                                <label
                                    htmlFor="wipeAgreement"
                                    style={{ fontSize: '0.82rem', color: '#78350F', cursor: 'pointer', lineHeight: 1.4 }}
                                >
                                    I understand that operational CRM data will be permanently wiped. Products, catalogue images, and administrator accounts will remain intact.
                                </label>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn-danger-wipe"
                            disabled={wipeLoading || !wipePassword || wipeConfirmText !== 'WIPE CRM DATA' || !wipeAgreement}
                        >
                            <Trash2 size={18} />
                            <span>{wipeLoading ? 'Authorizing & Resetting CRM Data...' : 'Wipe Operational CRM Data'}</span>
                        </button>
                    </form>

                    {/* WIPE RESULTS SUMMARY */}
                    {wipeSummary && (
                        <div className="wipe-results-box">
                            <h4 style={{ margin: 0, fontSize: '0.9rem', color: '#0F172A', fontWeight: 700 }}>
                                Reset Summary: Operational Tables Cleared
                            </h4>
                            <div className="wipe-results-grid">
                                {Object.entries(wipeSummary).map(([table, count]) => (
                                    <div key={table} className="wipe-result-pill">
                                        <span className="wipe-result-name">{table.replace(/_/g, ' ')}</span>
                                        <span className="wipe-result-count">{count} rows</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
