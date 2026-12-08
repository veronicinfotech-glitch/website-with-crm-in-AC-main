import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Menu, LogOut, ShieldCheck, ExternalLink, Bell, Check, CheckCheck } from 'lucide-react';

export default function AdminTopbar({ onToggleMobileSidebar }) {
    const { adminUser, adminLogout } = useAuth();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showDropdown, setShowDropdown] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [latestToastMsg, setLatestToastMsg] = useState('');
    const dropdownRef = useRef(null);
    const prevCountRef = useRef(null);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications/list');
            if (res.success && res.data) {
                const list = res.data.notifications || [];
                const unread = res.data.unread_count ?? 0;
                setNotifications(list);
                setUnreadCount(unread);

                // Show toast when new unread notification arrives
                if (prevCountRef.current !== null && unread > prevCountRef.current) {
                    const latest = list[0];
                    setLatestToastMsg(latest?.title || 'New CRM notification received');
                    setShowToast(true);
                    setTimeout(() => setShowToast(false), 3000);
                }
                prevCountRef.current = unread;
            }
        } catch (err) {
            console.error('Failed to fetch topbar notifications:', err);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const intervalId = setInterval(fetchNotifications, 6000);

        const handleCRMEvent = () => {
            fetchNotifications();
        };
        window.addEventListener('crmNotificationUpdate', handleCRMEvent);
        window.addEventListener('leadStatusChanged', handleCRMEvent);

        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            clearInterval(intervalId);
            window.removeEventListener('crmNotificationUpdate', handleCRMEvent);
            window.removeEventListener('leadStatusChanged', handleCRMEvent);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleMarkAsRead = async (id, e) => {
        if (e) e.stopPropagation();
        try {
            await api.post('/notifications/mark-read', { id });
            setNotifications(prev =>
                prev.map(n => (n.id === id ? { ...n, is_read: 1 } : n))
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error('Failed to mark notification read:', err);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await api.post('/notifications/mark-all-read', {});
            setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
            setUnreadCount(0);
        } catch (err) {
            console.error('Failed to mark all notifications read:', err);
        }
    };

    const handleNotificationClick = async (notif) => {
        if (!notif.is_read) {
            await handleMarkAsRead(notif.id);
        }
        setShowDropdown(false);
        if (notif.link) {
            navigate(notif.link);
        }
    };

    const handleLogout = () => {
        adminLogout();
        navigate('/login');
    };

    const formatTime = (dateStr) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            const now = new Date();
            const diffMs = now - date;
            const diffMin = Math.floor(diffMs / 60000);
            if (diffMin < 1) return 'Just now';
            if (diffMin < 60) return `${diffMin}m ago`;
            const diffHour = Math.floor(diffMin / 60);
            if (diffHour < 24) return `${diffHour}h ago`;
            return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
        } catch {
            return dateStr;
        }
    };

    return (
        <header className="admin-topbar">
            <div className="topbar-left">
                <button
                    className="mobile-toggle-btn"
                    onClick={onToggleMobileSidebar}
                    aria-label="Toggle Navigation Sidebar"
                >
                    <Menu size={20} />
                </button>
                <div className="topbar-breadcrumb">
                    <span className="topbar-brand-name">PRINCE AC</span>
                    <span className="topbar-divider">/</span>
                    <span className="topbar-current-page">MANAGEMENT SYSTEM</span>
                </div>
            </div>

            <div className="topbar-right">
                {/* TOPBAR NOTIFICATION BELL & DROPDOWN */}
                <div className="topbar-notif-container" ref={dropdownRef}>
                    <button
                        type="button"
                        className={`topbar-bell-btn ${showDropdown ? 'active' : ''}`}
                        title={unreadCount > 0 ? `${unreadCount} Unread Notifications` : 'Notifications'}
                        onClick={() => {
                            setShowDropdown(!showDropdown);
                            setShowToast(false);
                        }}
                    >
                        <Bell size={18} />
                        {unreadCount > 0 && (
                            <span className="topbar-notif-badge">{unreadCount}</span>
                        )}
                    </button>

                    {showToast && (
                        <div className="topbar-notif-toast" onClick={() => setShowToast(false)}>
                            <span>🔔 {latestToastMsg}</span>
                        </div>
                    )}

                    {showDropdown && (
                        <div className="topbar-notif-dropdown">
                            <div className="topbar-notif-header">
                                <div className="topbar-notif-title-wrap">
                                    <span>Notifications</span>
                                    {unreadCount > 0 && (
                                        <span className="topbar-notif-unread-pill">{unreadCount} new</span>
                                    )}
                                </div>
                                {unreadCount > 0 && (
                                    <button
                                        type="button"
                                        className="topbar-notif-mark-all"
                                        onClick={handleMarkAllRead}
                                    >
                                        <CheckCheck size={14} />
                                        <span>Mark all read</span>
                                    </button>
                                )}
                            </div>

                            <ul className="topbar-notif-list">
                                {notifications.length === 0 ? (
                                    <li className="topbar-notif-empty">No notifications yet</li>
                                ) : (
                                    notifications.map(n => (
                                        <li
                                            key={n.id}
                                            className={`topbar-notif-item ${!n.is_read ? 'unread' : 'read'}`}
                                            onClick={() => handleNotificationClick(n)}
                                        >
                                            <span className={`topbar-notif-dot ${!n.is_read ? 'unread' : 'read'}`} />
                                            <div className="topbar-notif-body">
                                                <div className="topbar-notif-heading">{n.title}</div>
                                                <div className="topbar-notif-text">{n.message}</div>
                                                <div className="topbar-notif-time">{formatTime(n.created_at)}</div>
                                            </div>
                                            {!n.is_read && (
                                                <button
                                                    type="button"
                                                    className="topbar-notif-action-btn"
                                                    title="Mark as read"
                                                    onClick={(e) => handleMarkAsRead(n.id, e)}
                                                >
                                                    <Check size={13} />
                                                </button>
                                            )}
                                        </li>
                                    ))
                                )}
                            </ul>
                        </div>
                    )}
                </div>

                <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="view-site-link"
                    title="View Customer Site"
                >
                    <span>View Customer Site</span>
                    <ExternalLink size={14} />
                </a>

                {/* SINGLE CONSISTENT ADMIN LABEL (TASK 4) */}
                <div className="topbar-user-profile">
                    <div className="role-badge-pill bg-blue-100 text-blue-800 border-blue-200">
                        <ShieldCheck size={14} />
                        <span>Admin</span>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="btn-admin-logout-topbar"
                    title="Logout Admin Session"
                >
                    <LogOut size={16} />
                    <span className="logout-btn-text">Logout</span>
                </button>
            </div>
        </header>
    );
}
