'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { user } = useAuth();

  if (!user) return null;

  const links = [
    { name: 'Dashboard', href: '/', roles: ['Admin', 'Teacher', 'Student'] },
    { name: 'Assignments', href: '/assignments', roles: ['Admin', 'Teacher', 'Student'] },
    { name: 'Submissions', href: '/submissions', roles: ['Admin', 'Teacher', 'Student'] },
    { name: 'System Admin', href: '/admin', roles: ['Admin'] },
  ];

  const allowedLinks = links.filter((link) => link.roles.includes(user.role));

  return (
    <aside className="w-60 bg-gray-50 border-r border-gray-200 p-4 min-h-[calc(100vh-6.5rem)] flex flex-col justify-between">
      <div className="space-y-6">
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Main Menu
          </div>
          <nav className="space-y-1">
            {allowedLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`block px-3 py-2 rounded text-sm font-medium transition ${
                    isActive
                      ? 'bg-black text-white font-semibold'
                      : 'text-gray-700 hover:bg-gray-200 hover:text-gray-900'
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-3 bg-white rounded border border-gray-200 text-xs space-y-1">
          <div className="font-bold text-gray-900">Active Role: {user.role}</div>
          <p className="text-gray-600">
            {user.role === 'Admin' && 'Full admin control for users & courses.'}
            {user.role === 'Teacher' && 'Create assignments and grade submissions.'}
            {user.role === 'Student' && 'View homework and submit solutions.'}
          </p>
        </div>
      </div>

      <div className="text-[11px] text-gray-400 border-t border-gray-200 pt-3">
        Assignment & Submission System
      </div>
    </aside>
  );
};
