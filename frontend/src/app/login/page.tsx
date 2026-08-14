'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await login(email.trim(), password);
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (e: string, p: string) => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white p-6 rounded border border-gray-300 shadow-sm space-y-5">
        <div className="text-center space-y-1">
          <h1 className="text-xl font-bold text-gray-900">Assignment Management System</h1>
          <p className="text-xs text-gray-600">Please enter your email and password to sign in</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded">
            {error}
          </div>
        )}

        {/* Standard Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Email Address *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. admin@school.com"
              required
              className="w-full px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black text-xs"
            />
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Password *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded bg-black hover:bg-gray-800 text-white font-bold text-xs shadow-sm transition"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Credentials Info Box */}
        <div className="p-3 bg-gray-50 border border-gray-200 rounded text-xs space-y-2">
          <div className="font-bold text-gray-900 text-center">Available Demo Accounts:</div>
          <div className="space-y-1 text-gray-700">
            <div className="flex justify-between items-center bg-white p-1.5 rounded border border-gray-200">
              <div>
                <span className="font-bold">Admin:</span> admin@school.com
              </div>
              <button
                type="button"
                onClick={() => fillCredentials('admin@school.com', 'Admin123!')}
                className="text-[11px] text-blue-600 underline font-semibold"
              >
                Fill Form
              </button>
            </div>

            <div className="flex justify-between items-center bg-white p-1.5 rounded border border-gray-200">
              <div>
                <span className="font-bold">Teacher:</span> teacher@school.com
              </div>
              <button
                type="button"
                onClick={() => fillCredentials('teacher@school.com', 'Teacher123!')}
                className="text-[11px] text-blue-600 underline font-semibold"
              >
                Fill Form
              </button>
            </div>

            <div className="flex justify-between items-center bg-white p-1.5 rounded border border-gray-200">
              <div>
                <span className="font-bold">Student:</span> student@school.com
              </div>
              <button
                type="button"
                onClick={() => fillCredentials('student@school.com', 'Student123!')}
                className="text-[11px] text-blue-600 underline font-semibold"
              >
                Fill Form
              </button>
            </div>
          </div>
          <div className="text-[11px] text-gray-500 text-center pt-1">
            Default Password for all demo accounts: <span className="font-mono text-black font-semibold">Admin123!</span> / <span className="font-mono text-black font-semibold">Teacher123!</span> / <span className="font-mono text-black font-semibold">Student123!</span>
          </div>
        </div>
      </div>
    </main>
  );
}
