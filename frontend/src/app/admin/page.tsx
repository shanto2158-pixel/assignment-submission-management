'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { User, ClassItem, SubjectItem, UserRole } from '@/types';
import { api } from '@/lib/api';

export default function AdminPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Forms
  const [newUser, setNewUser] = useState({ fullName: '', email: '', password: '', role: 'Student' as UserRole, classId: 0 });
  const [newClass, setNewClass] = useState({ name: '', code: '', description: '' });
  const [newSubject, setNewSubject] = useState({ name: '', code: '', classId: 0 });
  const [assignTeacher, setAssignTeacher] = useState({ teacherId: 0, subjectId: 0, classId: 0 });

  const [activeTab, setActiveTab] = useState<'users' | 'classes' | 'subjects'>('users');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [uRes, cRes, sRes] = await Promise.all([
        api.get<User[]>('/users'),
        api.get<ClassItem[]>('/classes'),
        api.get<SubjectItem[]>('/subjects'),
      ]);
      setUsers(uRes.data);
      setClasses(cRes.data);
      setSubjects(sRes.data);
      if (cRes.data.length > 0) {
        setNewUser((prev) => ({ ...prev, classId: cRes.data[0].id }));
        setNewSubject((prev) => ({ ...prev, classId: cRes.data[0].id }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (text: string) => {
    setMsg(text);
    setTimeout(() => setMsg(''), 3000);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/users', {
        ...newUser,
        classId: newUser.role === 'Student' ? Number(newUser.classId) : undefined,
      });
      setNewUser({ fullName: '', email: '', password: '', role: 'Student', classId: classes[0]?.id || 0 });
      showNotification('User created!');
      fetchAdminData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create user');
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (confirm('Delete user?')) {
      await api.delete(`/users/${id}`);
      showNotification('User deleted');
      fetchAdminData();
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/classes', newClass);
      setNewClass({ name: '', code: '', description: '' });
      showNotification('Class created!');
      fetchAdminData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create class');
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/subjects', {
        ...newSubject,
        classId: Number(newSubject.classId),
      });
      setNewSubject({ name: '', code: '', classId: classes[0]?.id || 0 });
      showNotification('Subject created!');
      fetchAdminData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create subject');
    }
  };

  const handleAssignTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/subjects/assign-teacher', {
        teacherId: Number(assignTeacher.teacherId),
        subjectId: Number(assignTeacher.subjectId),
        classId: Number(assignTeacher.classId),
      });
      showNotification('Teacher assigned!');
      fetchAdminData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to assign teacher');
    }
  };

  if (user?.role !== 'Admin') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center text-red-600 font-bold">
        Access Denied: Admin role required.
      </div>
    );
  }

  const teachers = users.filter((u) => u.role === 'Teacher');

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 space-y-6 max-w-7xl">
          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <div>
              <h1 className="text-xl font-bold text-gray-900">System Administration</h1>
              <p className="text-xs text-gray-600">Manage Users, Classes, Subjects, and Teacher assignments</p>
            </div>
            {msg && <div className="px-3 py-1 bg-green-100 border border-green-300 text-green-800 font-semibold text-xs rounded">{msg}</div>}
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-gray-300 gap-2">
            {[
              { id: 'users', label: 'Users' },
              { id: 'classes', label: 'Classes / Courses' },
              { id: 'subjects', label: 'Subjects & Teachers' },
            ].map((t) => {
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`px-4 py-2 text-xs font-bold border-b-2 transition ${
                    isActive
                      ? 'border-black text-black bg-gray-50'
                      : 'border-transparent text-gray-600 hover:text-black'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Tab 1: Users */}
          {activeTab === 'users' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form */}
              <div className="p-4 bg-white border border-gray-300 rounded space-y-3 h-fit text-xs">
                <h3 className="text-sm font-bold text-gray-900">Add New User</h3>
                <form onSubmit={handleCreateUser} className="space-y-3">
                  <div>
                    <label className="block font-semibold mb-1 text-gray-700">Full Name *</label>
                    <input
                      type="text"
                      value={newUser.fullName}
                      onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                      required
                      placeholder="e.g. John Doe"
                      className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-1 text-gray-700">Email Address *</label>
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      required
                      placeholder="user@school.com"
                      className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-1 text-gray-700">Password *</label>
                    <input
                      type="password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      required
                      placeholder="••••••••"
                      className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-1 text-gray-700">Role *</label>
                    <select
                      value={newUser.role}
                      onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
                      className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900"
                    >
                      <option value="Student">Student</option>
                      <option value="Teacher">Teacher</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>

                  {newUser.role === 'Student' && (
                    <div>
                      <label className="block font-semibold mb-1 text-gray-700">Assign Class</label>
                      <select
                        value={newUser.classId}
                        onChange={(e) => setNewUser({ ...newUser, classId: Number(e.target.value) })}
                        className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900"
                      >
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2 rounded bg-black hover:bg-gray-800 text-white font-semibold text-xs border border-black shadow-sm"
                  >
                    Create User
                  </button>
                </form>
              </div>

              {/* Table */}
              <div className="lg:col-span-2 p-4 bg-white border border-gray-300 rounded space-y-3">
                <h3 className="text-sm font-bold text-gray-900">User List ({users.length})</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-100 border-b border-gray-300 text-gray-700 font-bold">
                        <th className="p-2 border border-gray-300">Name</th>
                        <th className="p-2 border border-gray-300">Email</th>
                        <th className="p-2 border border-gray-300">Role</th>
                        <th className="p-2 border border-gray-300">Class</th>
                        <th className="p-2 border border-gray-300 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id} className="border-b border-gray-200 hover:bg-gray-50">
                          <td className="p-2 border border-gray-200 font-semibold">{u.fullName}</td>
                          <td className="p-2 border border-gray-200 text-gray-600">{u.email}</td>
                          <td className="p-2 border border-gray-200 font-bold">{u.role}</td>
                          <td className="p-2 border border-gray-200 text-gray-600">{u.className || '-'}</td>
                          <td className="p-2 border border-gray-200 text-right">
                            {u.id !== user.id && (
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="px-2 py-0.5 rounded bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs"
                              >
                                Delete
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Classes */}
          {activeTab === 'classes' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="p-4 bg-white border border-gray-300 rounded space-y-3 h-fit text-xs">
                <h3 className="text-sm font-bold text-gray-900">Add Class</h3>
                <form onSubmit={handleCreateClass} className="space-y-3">
                  <div>
                    <label className="block font-semibold mb-1 text-gray-700">Class Name *</label>
                    <input
                      type="text"
                      value={newClass.name}
                      onChange={(e) => setNewClass({ ...newClass, name: e.target.value })}
                      required
                      placeholder="e.g. Grade 10 - Section A"
                      className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-gray-700">Class Code *</label>
                    <input
                      type="text"
                      value={newClass.code}
                      onChange={(e) => setNewClass({ ...newClass, code: e.target.value })}
                      required
                      placeholder="10-A"
                      className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-gray-700">Description</label>
                    <textarea
                      rows={3}
                      value={newClass.description}
                      onChange={(e) => setNewClass({ ...newClass, description: e.target.value })}
                      placeholder="Course description..."
                      className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900"
                    />
                  </div>
                  <button type="submit" className="w-full py-2 rounded bg-black hover:bg-gray-800 text-white font-semibold text-xs shadow-sm">
                    Create Class
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 p-4 bg-white border border-gray-300 rounded space-y-3">
                <h3 className="text-sm font-bold text-gray-900">Class Cohorts</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {classes.map((c) => (
                    <div key={c.id} className="p-3 bg-gray-50 border border-gray-300 rounded space-y-1 text-xs">
                      <div className="flex justify-between items-center font-bold text-gray-900">
                        <span>{c.name}</span>
                        <span className="px-2 py-0.5 bg-white border border-gray-300 rounded font-mono">{c.code}</span>
                      </div>
                      <p className="text-gray-600">{c.description || 'No description'}</p>
                      <div className="text-[11px] text-gray-500 pt-2 border-t border-gray-200 flex justify-between">
                        <span>Students: {c.studentCount}</span>
                        <span>Subjects: {c.subjectCount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Subjects & Teachers */}
          {activeTab === 'subjects' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-4 bg-white border border-gray-300 rounded space-y-3 text-xs">
                <h3 className="text-sm font-bold text-gray-900">Create Subject</h3>
                <form onSubmit={handleCreateSubject} className="space-y-3">
                  <div>
                    <label className="block font-semibold mb-1 text-gray-700">Subject Name *</label>
                    <input
                      type="text"
                      value={newSubject.name}
                      onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                      required
                      placeholder="e.g. Mathematics"
                      className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-gray-700">Subject Code *</label>
                    <input
                      type="text"
                      value={newSubject.code}
                      onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                      required
                      placeholder="MATH-101"
                      className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-gray-700">Class *</label>
                    <select
                      value={newSubject.classId}
                      onChange={(e) => setNewSubject({ ...newSubject, classId: Number(e.target.value) })}
                      className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900"
                    >
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="w-full py-2 rounded bg-black hover:bg-gray-800 text-white font-semibold text-xs shadow-sm">
                    Create Subject
                  </button>
                </form>
              </div>

              <div className="p-4 bg-white border border-gray-300 rounded space-y-3 text-xs">
                <h3 className="text-sm font-bold text-gray-900">Assign Teacher to Subject</h3>
                <form onSubmit={handleAssignTeacherSubmit} className="space-y-3">
                  <div>
                    <label className="block font-semibold mb-1 text-gray-700">Select Teacher *</label>
                    <select
                      value={assignTeacher.teacherId}
                      onChange={(e) => setAssignTeacher({ ...assignTeacher, teacherId: Number(e.target.value) })}
                      required
                      className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900"
                    >
                      <option value="">-- Select Teacher --</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.fullName} ({t.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1 text-gray-700">Select Subject *</label>
                    <select
                      value={assignTeacher.subjectId}
                      onChange={(e) => {
                        const subId = Number(e.target.value);
                        const targetSub = subjects.find((s) => s.id === subId);
                        setAssignTeacher({
                          ...assignTeacher,
                          subjectId: subId,
                          classId: targetSub?.classId || 0,
                        });
                      }}
                      required
                      className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900"
                    >
                      <option value="">-- Select Subject --</option>
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.className})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button type="submit" className="w-full py-2 rounded bg-black hover:bg-gray-800 text-white font-semibold text-xs shadow-sm">
                    Assign Teacher
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 p-4 bg-white border border-gray-300 rounded space-y-3">
                <h3 className="text-sm font-bold text-gray-900">Subjects Directory</h3>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-100 border-b border-gray-300 text-gray-700 font-bold">
                      <th className="p-2 border border-gray-300">Subject</th>
                      <th className="p-2 border border-gray-300">Code</th>
                      <th className="p-2 border border-gray-300">Class</th>
                      <th className="p-2 border border-gray-300">Assigned Teacher</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((s) => (
                      <tr key={s.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="p-2 border border-gray-200 font-semibold">{s.name}</td>
                        <td className="p-2 border border-gray-200 font-mono text-gray-800">{s.code}</td>
                        <td className="p-2 border border-gray-200 text-gray-600">{s.className}</td>
                        <td className="p-2 border border-gray-200 font-medium">
                          {s.teacherName ? s.teacherName : <span className="text-gray-400">Unassigned</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
