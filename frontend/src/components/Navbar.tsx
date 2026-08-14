'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const [reseeding, setReseeding] = useState(false);
  const [message, setMessage] = useState('');

  const handleReseed = async () => {
    try {
      setReseeding(true);
      await api.post('/auth/seed-demo');
      setMessage('Demo database reset successfully!');
      setTimeout(() => setMessage(''), 3000);
      window.location.reload();
    } catch {
      setMessage('Failed to reset demo data.');
    } finally {
      setReseeding(false);
    }
  };

  return (
    <header className="bg-white border-b border-gray-200">
      {/* Top Bar */}
      <div className="bg-gray-100 border-b border-gray-200 px-4 py-1.5 text-xs flex items-center justify-between gap-2 text-gray-700">
        <div className="font-medium">
          Assignment & Submission Management System
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleReseed}
            disabled={reseeding}
            className="px-2.5 py-0.5 rounded bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 text-xs font-medium"
          >
            {reseeding ? 'Resetting DB...' : 'Reset Demo Database'}
          </button>

          {message && <span className="text-green-700 font-semibold">{message}</span>}
        </div>
      </div>

      {/* Main Nav Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-black text-white font-bold flex items-center justify-center text-sm">
            AS
          </div>
          <div>
            <div className="font-bold text-gray-900 text-base leading-tight">EduAssign Portal</div>
          </div>
        </Link>

        {user && (
          <div className="flex items-center gap-4 text-xs">
            <div className="text-right hidden sm:block">
              <div className="font-semibold text-gray-900">{user.fullName}</div>
              <div className="text-gray-500">{user.email} (<span className="font-bold text-black">{user.role}</span>)</div>
            </div>

            <button
              onClick={logout}
              className="px-3 py-1.5 rounded border border-gray-300 hover:bg-gray-100 text-gray-800 font-medium transition"
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
