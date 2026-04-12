'use client';

export const dynamic = 'force-dynamic';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { Session, User } from '@supabase/supabase-js';

interface AuthUser {
  id: string;
  email: string;
  name: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  licenseNumber?: string;
  licenseExpiry?: string;
  address?: string;
  role: 'customer' | 'admin';
  membershipType: 'regular' | 'premium';
  isVerified: boolean;
  age?: number;
  createdAt?: string;
  updatedAt?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  sendLoginOtp: (email: string) => Promise<string | void>;
  verifyLoginOtp: (email: string, code: string) => Promise<void>;
  updateUser: (updatedData: Partial<AuthUser>) => void;
  updateProfile: (profileData: Partial<AuthUser>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Build an AuthUser shape from a Supabase user
function buildUserFromSupabase(supaUser: User): AuthUser {
  const meta = supaUser.user_metadata || {};
  const name = meta.full_name || `${meta.firstName || ''} ${meta.lastName || ''}`.trim() || supaUser.email?.split('@')[0] || 'User';
  
  return {
    id: supaUser.id,
    email: supaUser.email || '',
    name,
    firstName: meta.firstName,
    lastName: meta.lastName,
    phone: meta.phone || supaUser.phone || '',
    licenseNumber: meta.licenseNumber,
    licenseExpiry: meta.licenseExpiry,
    address: meta.address,
    role: 'customer',
    membershipType: meta.membershipType || 'regular',
    isVerified: meta.isVerified || false,
    age: meta.age,
    createdAt: supaUser.created_at,
    updatedAt: supaUser.updated_at || supaUser.created_at,
  };
}

// Helper to wrap promises with a timeout
function withTimeout<T>(promise: Promise<T>, ms: number, errorMsg: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(errorMsg)), ms))
  ]);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isAuthenticated = !!user;

  // On mount: check for existing Supabase session OR legacy localStorage session
  useEffect(() => {
    const initAuth = async () => {
      try {
        // 1. Try Supabase session first
        if (supabase) {
          try {
            console.log('AUTH INIT: Checking Supabase session (with 3s timeout)...');
            const { data: { session } } = await withTimeout(
              supabase.auth.getSession(),
              3000,
              'Supabase session check timeout'
            );
            
            if (session?.user) {
              console.log('AUTH INIT: Supabase session found for', session.user.email);
              setUser(buildUserFromSupabase(session.user));
              setToken(session.access_token);
              setIsLoading(false);
              return;
            }
          } catch (e) {
            console.warn('AUTH INIT: Supabase session check failed or timed out:', e);
          }
        }

        // 2. Fall back to legacy mockDb session (admin)
        console.log('AUTH INIT: Checking localStorage...');
        const savedToken = localStorage.getItem('authToken');
        const savedUser = localStorage.getItem('authUser');
        if (savedToken && savedUser) {
          try {
            const parsedUser = JSON.parse(savedUser);
            if (parsedUser && typeof parsedUser === 'object') {
              console.log('AUTH INIT: Local session found for', parsedUser.email);
              setToken(savedToken);
              setUser(parsedUser);
            }
          } catch (e) {
            console.warn('AUTH INIT: Failed to parse saved user from localStorage:', e);
            localStorage.removeItem('authToken');
            localStorage.removeItem('authUser');
          }
        }
        
        // 3. Final safety: If we reached here and still NO user, 
        // ensure the legacy cookie is cleared to prevent middleware redirect loops.
        if (!user && !localStorage.getItem('authToken')) {
          console.log('AUTH INIT: No user found, clearing legacy-auth-token cookie for safety.');
          document.cookie = 'legacy-auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
        }
      } catch (err) {
        console.error('AUTH INIT: error:', err);
      } finally {
        console.log('AUTH INIT: finished.');
        setIsLoading(false);
      }
    };

    initAuth();

    // Listen for Supabase auth changes (token refresh, sign out)
    let subscription: any = null;
    if (supabase) {
      const { data } = supabase.auth.onAuthStateChange(
        (event: string, session: Session | null) => {
          console.log('Supabase Auth Event:', event, session?.user?.email);
          if (session?.user) {
            const userObj = buildUserFromSupabase(session.user);
            const tokenStr = session.access_token;
            setUser(userObj);
            setToken(tokenStr);
            
            // Sync with session persistence
            localStorage.setItem('authToken', tokenStr);
            localStorage.setItem('authUser', JSON.stringify(userObj));
            document.cookie = `legacy-auth-token=${tokenStr}; path=/; max-age=86400; SameSite=Lax`;
          } else if (event === 'SIGNED_OUT' || event === 'USER_DELETED') {
            setUser(null);
            setToken(null);
            localStorage.removeItem('authToken');
            localStorage.removeItem('authUser');
          }
        }
      );
      subscription = data.subscription;
    }

    return () => {
      if (subscription) subscription.unsubscribe();
    };
  }, []);

  // ── Supabase Google Sign In ──
  const signInWithGoogle = async () => {
    if (!supabase) throw new Error('Supabase is not configured.');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + '/customer/cars'
        }
      });
      if (error) throw new Error(error.message);
    } catch (err: any) {
      console.error('Supabase Google Sign In failed:', err.message);
      throw new Error(err.message || 'Google login failed');
    }
  };
  
  // ── Supabase Password Reset ──
  const resetPassword = async (email: string) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/reset-password',
      });
      if (error) throw new Error(error.message);
    } catch (err: any) {
      console.error('Supabase Password Reset failed:', err.message);
      throw new Error(err.message || 'Password reset request failed');
    }
  };

  const updatePassword = async (password: string) => {
    // 1. Try Supabase first if a session exists
    if (supabase) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        try {
          const { error } = await supabase.auth.updateUser({ password });
          if (error) throw new Error(error.message);
          console.log('Password updated successfully via Supabase');
          return;
        } catch (err: any) {
          console.log('Supabase Password Update failed, checking legacy fallback:', err.message);
          // If it's a "session missing" or other specific error, we'll try legacy fallback
        }
      }
    }

    // 2. Legacy fallback
    const effectiveToken = token || localStorage.getItem('authToken');
    
    try {
      const response = await fetch('/api/auth/password/update', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${effectiveToken}` 
        },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Legacy password update failed');
      }

      console.log('Password updated successfully via Legacy API');
    } catch (err: any) {
      console.error('Password Update failed:', err.message);
      throw new Error(err.message || 'Password update failed');
    }
  };

  // ── Unified login (Supabase + Legacy) ──
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const normalizedEmail = email.toLowerCase().trim();
      // 1. Try Supabase first (customers)
      if (supabase) {
        try {
          console.log('LOGIN: Attempting Supabase login (5s timeout)...');
          const { data, error } = await withTimeout(
            supabase.auth.signInWithPassword({ email: normalizedEmail, password }),
            5000,
            'Supabase login timeout'
          );
          
          if (!error && data?.user) {
            console.log('LOGIN: Supabase success:', data.user.email);
            const userObj = buildUserFromSupabase(data.user);
            setUser(userObj);
            
            if (data.session) {
              const tokenStr = data.session.access_token;
              setToken(tokenStr);
              localStorage.setItem('authToken', tokenStr);
              localStorage.setItem('authUser', JSON.stringify(userObj));
              document.cookie = `legacy-auth-token=${tokenStr}; path=/; max-age=86400; SameSite=Lax`;
            }
            return;
          }
          
          // Handle specific Supabase errors
          if (error) {
            if (error.message.includes('Email not confirmed')) {
              throw new Error('Please confirm your email address before logging in. Check your inbox!');
            }
            // Log as info/warning since we have a legacy fallback
            console.log(`Supabase login attempt failed: ${error.message}. Trying legacy fallback...`);
          }
        } catch (supaErr: any) {
          if (supaErr.message?.includes('confirm your email')) {
            throw supaErr;
          }
          console.log('Supabase auth failed, attempting legacy fallback:', supaErr.message);
          // Otherwise, continue to legacy fallback
        }
      }

      console.log('LOGIN: Falling back to legacy login API for', normalizedEmail);
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
      if (!response.ok) {
        const err = await response.json();
        console.error('Legacy Login Error:', err.error);
        throw new Error(err.error || 'Login failed');
      }
      const data = await response.json();
      console.log('Legacy Login Success:', data.user.email);
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('authUser', JSON.stringify(data.user));
      document.cookie = `legacy-auth-token=${data.token}; path=/; max-age=86400; SameSite=Lax`;
    } finally {
      setIsLoading(false);
    }
  };

  // ── Unified register (Supabase + fallback) ──
  const register = async (userData: {
    email: string;
    password: string;
    name: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    licenseNumber?: string;
    licenseExpiry?: string;
    address?: string;
  }) => {
    setIsLoading(true);
    try {
      const names = userData.name.split(' ');
      const firstName = names[0];
      const lastName = names.length > 1 ? names.slice(1).join(' ') : 'User';
      
      let useLegacy = !supabase;

      if (supabase) {
        try {
          console.log('REGISTER: Attempting Supabase register (5s timeout)...');
          const { data, error } = await withTimeout(
            supabase.auth.signUp({
              email: userData.email,
              password: userData.password,
              options: {
                data: {
                  full_name: userData.name,
                  firstName: userData.firstName || firstName,
                  lastName: userData.lastName || lastName,
                  phone: userData.phone,
                  licenseNumber: userData.licenseNumber,
                  licenseExpiry: userData.licenseExpiry,
                  address: userData.address,
                }
              }
            }),
            5000,
            'Supabase register timeout'
          );

          if (error) {
            console.error('Supabase Registration Error:', error.message);
            if (error.message.includes('User already registered')) {
              throw new Error('This email is already registered. Please log in or reset your password.');
            }
            // If Supabase fails due to network/configuration, attempt legacy fallback
            useLegacy = true;
          } else if (data.user) {
            console.log('Supabase Registration Success:', data.user.email);
            const userObj = buildUserFromSupabase(data.user);
            setUser(userObj);
            
            if (data.session) {
              const tokenStr = data.session.access_token;
              setToken(tokenStr);
              localStorage.setItem('authToken', tokenStr);
              localStorage.setItem('authUser', JSON.stringify(userObj));
              document.cookie = `legacy-auth-token=${tokenStr}; path=/; max-age=86400`;
            }

            if (!data.session) {
              throw new Error('Account created! Please check your inbox (and spam) to confirm your email. Note: Supabase default email limits may cause delays.');
            }
            return;
          }
        } catch (supaErr: any) {
          console.error('Supabase registration throw, attempting legacy fallback:', supaErr.message);
          if (supaErr.message?.includes('already registered')) {
            throw supaErr;
          }
          useLegacy = true;
        }
      }

      if (useLegacy) {
        console.log('REGISTER: Falling back to legacy register API for', userData.email);
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: userData.email.toLowerCase().trim(),
            password: userData.password,
            firstName: userData.firstName || firstName,
            lastName: userData.lastName || lastName,
            phone: userData.phone,
            licenseNumber: userData.licenseNumber,
            licenseExpiry: userData.licenseExpiry,
            address: userData.address,
          }),
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || 'Registration failed');
        }

        const data = await response.json();
        console.log('Legacy Registration Success:', data.user.email);
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('authUser', JSON.stringify(data.user));
        document.cookie = `legacy-auth-token=${data.token}; path=/; max-age=86400`;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      if (msg.includes('rate limit')) {
        throw new Error('Too many requests. Please wait a few minutes before trying again.');
      }
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const sendLoginOtp = async (email: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.toLowerCase().trim() }),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to send OTP');
      }
      const data = await response.json();
      return data.code; // Return code for demo purposes
    } finally {
      setIsLoading(false);
    }
  };

  const verifyLoginOtp = async (email: string, code: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.toLowerCase().trim(), code }),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Invalid OTP');
      }
      const data = await response.json();
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('authUser', JSON.stringify(data.user));
      document.cookie = `legacy-auth-token=${data.token}; path=/; max-age=86400; SameSite=Lax`;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    document.cookie = 'legacy-auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
  };

  const updateUser = async (updatedData: Partial<AuthUser>) => {
    if (user) {
      const newUser = { ...user, ...updatedData };
      setUser(newUser);
      localStorage.setItem('authUser', JSON.stringify(newUser));
      
      // Sync with Supabase if active
      if (supabase) {
        try {
          const { error } = await supabase.auth.updateUser({
            data: updatedData
          });
          if (error) console.warn('AuthContext: Supabase metadata sync failed:', error.message);
          else console.log('AuthContext: Supabase metadata sync success');
        } catch (err) {
          console.warn('AuthContext: Supabase sync error:', err);
        }
      }
    }
  };

  const updateProfile = async (profileData: Partial<AuthUser>) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(profileData),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Profile update failed');
      }

      const data = await response.json();
      updateUser(data.user);
      
      // If Supabase is active, we should also update Supabase metadata
      if (supabase) {
        const { error } = await supabase.auth.updateUser({
          data: {
            firstName: data.user.firstName,
            lastName: data.user.lastName,
            full_name: data.user.name,
            phone: data.user.phone,
            membershipType: data.user.membershipType,
            age: data.user.age,
            address: data.user.address,
            licenseNumber: data.user.licenseNumber,
          }
        });
        if (error) console.warn('Supabase metadata sync failed:', error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        signInWithGoogle,
        resetPassword,
        forgotPassword: resetPassword,
        updatePassword,
        sendLoginOtp,
        verifyLoginOtp,
        token,
        isAuthenticated,
        isLoading,
        updateUser,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
