import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { 
    auth, 
    googleProvider, 
    signInWithPopup, 
    signOut, 
    onAuthStateChanged 
} from '../services/firebase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    // Customer session
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('prince_ac_user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    // Firebase Auth User state
    const [firebaseUser, setFirebaseUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    // Admin / Internal Staff session
    const [adminUser, setAdminUser] = useState(() => {
        try {
            const saved = localStorage.getItem('prince_ac_admin_user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    const [adminToken, setAdminToken] = useState(() => {
        try {
            return localStorage.getItem('prince_ac_admin_token') || null;
        } catch {
            return null;
        }
    });

    // Handle 401 unauthorized session expiration dispatches
    useEffect(() => {
        const handleUnauthorized = () => {
            adminLogout();
        };

        window.addEventListener('unauthorized_admin_access', handleUnauthorized);
        return () => {
            window.removeEventListener('unauthorized_admin_access', handleUnauthorized);
        };
    }, []);

    // Firebase Auth State Observer: preserves authentication across refreshes
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentFbUser) => {
            setFirebaseUser(currentFbUser);
            if (currentFbUser) {
                // If user is signed in with Firebase, ensure synced with MySQL backend
                try {
                    const idToken = await currentFbUser.getIdToken();
                    const cleanEmail = currentFbUser.email;
                    const res = await api.post('/auth/google-login', {
                        email_address: cleanEmail,
                        full_name: currentFbUser.displayName || cleanEmail.split('@')[0],
                        user_name: cleanEmail.split('@')[0],
                        avatar: currentFbUser.photoURL || null,
                        firebase_uid: currentFbUser.uid,
                        id_token: idToken,
                        phone_number: currentFbUser.phoneNumber || '9876543210'
                    });

                    if (res.success && res.data) {
                        const token = res.data.token || res.data.access_token;
                        const userData = res.data.user || {
                            user_name: cleanEmail.split('@')[0],
                            full_name: currentFbUser.displayName || 'Google User',
                            email_address: cleanEmail,
                            firebase_uid: currentFbUser.uid,
                            avatar: currentFbUser.photoURL || null,
                            phone_number: '9876543210',
                            auth_provider: 'google'
                        };

                        setUser(userData);
                        localStorage.setItem('prince_ac_user_token', token);
                        localStorage.setItem('prince_ac_user', JSON.stringify(userData));
                    }
                } catch (err) {
                    console.error('Firebase backend sync warning:', err);
                }
            }
            setAuthLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // REAL FIREBASE GOOGLE SIGN-IN
    const loginWithGoogle = async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const fbUser = result.user;
            const idToken = await fbUser.getIdToken();

            const res = await api.post('/auth/google-login', {
                email_address: fbUser.email,
                full_name: fbUser.displayName || fbUser.email.split('@')[0],
                user_name: fbUser.email.split('@')[0],
                avatar: fbUser.photoURL || null,
                firebase_uid: fbUser.uid,
                id_token: idToken,
                phone_number: fbUser.phoneNumber || '9876543210'
            });

            if (res.success && res.data) {
                const token = res.data.token || res.data.access_token;
                const userData = res.data.user || {
                    user_name: fbUser.email.split('@')[0],
                    full_name: fbUser.displayName || 'Google User',
                    email_address: fbUser.email,
                    firebase_uid: fbUser.uid,
                    avatar: fbUser.photoURL || null,
                    phone_number: '9876543210',
                    auth_provider: 'google'
                };

                setUser(userData);
                localStorage.setItem('prince_ac_user_token', token);
                localStorage.setItem('prince_ac_user', JSON.stringify(userData));

                return { success: true, user: userData, token };
            } else {
                return { success: false, message: res.message || 'Failed to sync Google account with database.' };
            }
        } catch (error) {
            console.error('Firebase Google Sign-In error:', error);
            let errorMessage = 'Google Sign-In failed. Please try again.';

            if (error.code === 'auth/popup-closed-by-user') {
                errorMessage = 'Google sign-in was cancelled (popup closed).';
            } else if (error.code === 'auth/popup-blocked') {
                errorMessage = 'Popup blocked by browser. Please allow popups for this site and try again.';
            } else if (error.code === 'auth/unauthorized-domain') {
                const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
                errorMessage = `Domain "${currentHost}" is not authorized in Firebase Console. Go to Firebase Console > Authentication > Settings > Authorized domains and add "${currentHost}".`;
            } else if (error.code === 'auth/network-request-failed') {
                errorMessage = 'Network connection failed. Please check your internet connection.';
            } else if (error.code === 'auth/cancelled-popup-request') {
                errorMessage = 'Multiple popup requests detected. Please try again.';
            } else if (error.message) {
                errorMessage = error.message;
            }

            return { success: false, message: errorMessage, code: error.code };
        }
    };

    // CUSTOMER LOGIN & AUTO-SIGNUP (PHP MySQL API)
    const customerAuth = async ({ user_name, full_name, email_address, phone_number, password }) => {
        try {
            const cleanEmail = (email_address || '').trim();
            const cleanPassword = (password || '').trim();
            // First attempt customer login
            let res = await api.post('/auth/customer-login', {
                user_name: user_name || cleanEmail.split('@')[0],
                email_address: cleanEmail,
                password: cleanPassword
            });

            // If account doesn't exist yet, automatically sign up the customer
            if (!res.success) {
                res = await api.post('/auth/customer-signup', {
                    user_name: user_name || cleanEmail.split('@')[0],
                    full_name: full_name || user_name || cleanEmail.split('@')[0],
                    email_address: cleanEmail,
                    phone_number: phone_number || '9876543210',
                    password: cleanPassword
                });
            }

            if (res.success && res.data) {
                const token = res.data.token || res.data.access_token;
                const userData = res.data.user || {
                    user_name: user_name || email_address.split('@')[0],
                    full_name: full_name || user_name || 'Customer',
                    email_address: email_address,
                    phone_number: phone_number || '9876543210'
                };

                setUser(userData);
                try {
                    localStorage.setItem('prince_ac_user_token', token);
                    localStorage.setItem('prince_ac_user', JSON.stringify(userData));
                } catch (e) {
                    console.error('LocalStorage error:', e);
                }

                return { success: true, user: userData, token };
            } else {
                return { success: false, message: res.message || 'Authentication failed' };
            }
        } catch (err) {
            console.error('Customer Auth Error:', err);
            return { success: false, message: 'Server connection error.' };
        }
    };

    // CUSTOMER LOGIN ONLY (Direct authentication without implicit registration)
    const customerLogin = async (email, password) => {
        try {
            const cleanEmail = (email || '').trim();
            const cleanPassword = (password || '').trim();
            const res = await api.post('/auth/customer-login', {
                email_address: cleanEmail,
                password: cleanPassword
            });

            if (res.success && res.data) {
                const token = res.data.token || res.data.access_token;
                const userData = res.data.user || {
                    email_address: cleanEmail,
                    full_name: cleanEmail.split('@')[0],
                    role: 'customer'
                };

                setUser(userData);
                localStorage.setItem('prince_ac_user_token', token);
                localStorage.setItem('prince_ac_user', JSON.stringify(userData));

                // Clear any leftover admin state to avoid role collision
                setAdminToken(null);
                setAdminUser(null);
                localStorage.removeItem('prince_ac_admin_token');
                localStorage.removeItem('prince_ac_admin_user');

                return { success: true, user: userData, token };
            } else {
                return { success: false, message: res.message || 'Invalid email or password.' };
            }
        } catch (err) {
            console.error('Customer Login Error:', err);
            return { success: false, message: 'Server connection error.' };
        }
    };

    // Legacy sync login helper for backward compatibility
    const login = (email, password) => {
        return customerAuth({
            user_name: email.split('@')[0],
            full_name: email.split('@')[0],
            email_address: email,
            phone_number: '9876543210',
            password: password
        });
    };

    // ADMIN / INTERNAL STAFF LOGIN (PHP MySQL API)
    const adminLogin = async (email, password) => {
        try {
            const cleanEmail = (email || '').trim();
            const cleanPassword = (password || '').trim();
            const res = await api.post('/auth/admin-login', {
                email_address: cleanEmail,
                password: cleanPassword
            });

            if (res.success && res.data) {
                const token = res.data.token || res.data.access_token;
                const role = res.data.role || res.data.user?.role || 'admin';
                const userData = {
                    ...(res.data.user || {}),
                    id: res.data.user?.id || res.data.id || 1,
                    name: res.data.user?.full_name || res.data.full_name || cleanEmail.split('@')[0],
                    full_name: res.data.user?.full_name || res.data.full_name || cleanEmail.split('@')[0],
                    email: cleanEmail,
                    email_address: cleanEmail,
                    role: role
                };

                setAdminToken(token);
                setAdminUser(userData);

                localStorage.setItem('prince_ac_admin_token', token);
                localStorage.setItem('prince_ac_admin_user', JSON.stringify(userData));

                // Clear customer user state so customer session doesn't interfere
                setUser(null);
                localStorage.removeItem('prince_ac_user');
                localStorage.removeItem('prince_ac_user_token');

                return { success: true, user: userData, role: role, token: token };
            } else {
                return { success: false, message: res.message || 'Invalid email or password.' };
            }
        } catch (err) {
            console.error('Admin login exception:', err);
            return { success: false, message: 'Server connection failed.' };
        }
    };

    // CUSTOMER REGISTRATION
    const register = (fullName, email, password, confirmPassword) => {
        if (password !== confirmPassword) {
            return { success: false, error: 'Passwords do not match!' };
        }

        const newUser = {
            email: email,
            name: fullName || email.split('@')[0],
            role: 'customer'
        };

        setUser(newUser);
        try {
            localStorage.setItem('prince_ac_user', JSON.stringify(newUser));
        } catch (e) {
            console.error('LocalStorage error:', e);
        }
        return { success: true, user: newUser };
    };

    // FORGOT PASSWORD
    const forgotPassword = (email) => {
        return { success: true, message: `Password reset link has been sent to ${email}` };
    };

    // CUSTOMER LOGOUT (Firebase + Local Storage)
    const logout = async () => {
        try {
            await signOut(auth);
        } catch (e) {
            console.error('Firebase signOut error:', e);
        }
        setUser(null);
        setFirebaseUser(null);
        try {
            localStorage.removeItem('prince_ac_user');
            localStorage.removeItem('prince_ac_user_token');
        } catch (e) {
            console.error('LocalStorage error:', e);
        }
    };

    // ADMIN LOGOUT
    const adminLogout = () => {
        setAdminUser(null);
        setAdminToken(null);
        try {
            localStorage.removeItem('prince_ac_admin_user');
            localStorage.removeItem('prince_ac_admin_token');
        } catch (e) {
            console.error('LocalStorage error:', e);
        }
    };

    // DIRECT CUSTOMER SIGNUP METHOD
    const customerSignup = async ({ user_name, full_name, email_address, phone_number, password }) => {
        try {
            const res = await api.post('/auth/customer-signup', {
                user_name: user_name || email_address.split('@')[0],
                full_name: full_name || user_name || email_address.split('@')[0],
                email_address: email_address,
                phone_number: phone_number || '9876543210',
                password: password
            });

            if (res.success && res.data) {
                const token = res.data.token || res.data.access_token;
                const userData = res.data.user || {
                    user_name: user_name || email_address.split('@')[0],
                    full_name: full_name || 'Customer',
                    email_address: email_address,
                    phone_number: phone_number || '9876543210'
                };

                setUser(userData);
                try {
                    localStorage.setItem('prince_ac_user_token', token);
                    localStorage.setItem('prince_ac_user', JSON.stringify(userData));
                } catch (e) {
                    console.error('LocalStorage error:', e);
                }

                return { success: true, user: userData, token };
            } else {
                return { success: false, message: res.message || 'Registration failed.' };
            }
        } catch (err) {
            console.error('Customer Signup Error:', err);
            return { success: false, message: 'Server connection error.' };
        }
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            firebaseUser,
            authLoading,
            login,
            customerAuth,
            customerLogin,
            customerSignup,
            googleLogin: loginWithGoogle,
            loginWithGoogle,
            register, 
            forgotPassword, 
            logout,
            adminUser,
            adminToken,
            adminLogin,
            adminLogout
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
