'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { StatCard } from '@/components/StatCard';
import { AssignmentCard } from '@/components/AssignmentCard';
import { AssignmentModal } from '@/components/AssignmentModal';
import { SubmissionModal } from '@/components/SubmissionModal';
import { GradingModal } from '@/components/GradingModal';
import { Assignment, Submission, DashboardStats, ClassItem, SubjectItem } from '@/types';
import { api } from '@/lib/api';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);

  const [isSubmissionModalOpen, setIsSubmissionModalOpen] = useState(false);
  const [activeSubmitAssignment, setActiveSubmitAssignment] = useState<Assignment | null>(null);

  const [isGradingModalOpen, setIsGradingModalOpen] = useState(false);
  const [activeGradingSubmission, setActiveGradingSubmission] = useState<Submission | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user) {
      fetchDashboardData();
    }
  }, [user, authLoading]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, assignRes, classRes, subRes] = await Promise.all([
        api.get<DashboardStats>('/dashboard/stats'),
        api.get<Assignment[]>('/assignments'),
        api.get<ClassItem[]>('/classes'),
        api.get<SubjectItem[]>('/subjects'),
      ]);

      setStats(statsRes.data);
      setAssignments(assignRes.data);
      setClasses(classRes.data);
      setSubjects(subRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAssignment = async (data: any) => {
    if (editingAssignment) {
      await api.put(`/assignments/${editingAssignment.id}`, data);
    } else {
      await api.post('/assignments', data);
    }
    await fetchDashboardData();
  };

  const handleTogglePublish = async (id: number, currentPublish: boolean) => {
    await api.patch(`/assignments/${id}/publish?publish=${!currentPublish}`);
    await fetchDashboardData();
  };

  const handleDeleteAssignment = async (id: number) => {
    if (confirm('Are you sure you want to delete this assignment?')) {
      await api.delete(`/assignments/${id}`);
      await fetchDashboardData();
    }
  };

  const handleSaveSubmission = async (data: any) => {
    if (activeSubmitAssignment?.mySubmission) {
      await api.put(`/submissions/${activeSubmitAssignment.mySubmission.id}`, data);
    } else {
      await api.post('/submissions', data);
    }
    await fetchDashboardData();
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center text-gray-500 text-xs">
        Loading session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 space-y-6 max-w-7xl">
          {/* Header Banner */}
          <div className="p-5 bg-gray-50 border border-gray-200 rounded flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Welcome, {user.fullName}</h1>
              <p className="text-xs text-gray-600">
                Logged in as <span className="font-bold text-black">{user.role}</span>
              </p>
            </div>

            {(user.role === 'Teacher' || user.role === 'Admin') && (
              <button
                onClick={() => {
                  setEditingAssignment(null);
                  setIsAssignmentModalOpen(true);
                }}
                className="px-4 py-2 rounded bg-black hover:bg-gray-800 text-white font-semibold text-xs transition"
              >
                + Create Assignment
              </button>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Active Assignments"
              value={stats?.totalAssignments ?? 0}
              subtitle="Total course tasks"
            />
            <StatCard
              title="Submissions"
              value={stats?.totalSubmissions ?? 0}
              subtitle="Student answer submissions"
            />
            <StatCard
              title={user.role === 'Student' ? 'Class' : 'Pending to Grade'}
              value={user.role === 'Student' ? (user.className || 'Grade 10-A') : (stats?.pendingSubmissionsToGrade ?? 0)}
              subtitle={user.role === 'Student' ? 'Enrolled cohort' : 'Requires grading'}
            />
            <StatCard
              title="Classes & Subjects"
              value={`${stats?.totalClasses ?? 0} / ${stats?.totalSubjects ?? 0}`}
              subtitle="Total system courses"
            />
          </div>

          {/* Assignments List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
              <h2 className="text-base font-bold text-gray-900">Assignments</h2>
              <span className="text-xs text-gray-500">{assignments.length} Total</span>
            </div>

            {loading ? (
              <div className="p-8 text-center text-gray-500 text-xs">Loading assignments...</div>
            ) : assignments.length === 0 ? (
              <div className="p-8 bg-gray-50 border border-gray-200 rounded text-center text-gray-600 text-xs">
                No assignments found.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {assignments.map((assignment) => (
                  <AssignmentCard
                    key={assignment.id}
                    assignment={assignment}
                    onOpenSubmit={(a) => {
                      setActiveSubmitAssignment(a);
                      setIsSubmissionModalOpen(true);
                    }}
                    onOpenSubmissionsList={(a) => {
                      router.push(`/submissions?assignmentId=${a.id}`);
                    }}
                    onEdit={(a) => {
                      setEditingAssignment(a);
                      setIsAssignmentModalOpen(true);
                    }}
                    onDelete={handleDeleteAssignment}
                    onTogglePublish={handleTogglePublish}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      <AssignmentModal
        isOpen={isAssignmentModalOpen}
        onClose={() => setIsAssignmentModalOpen(false)}
        onSave={handleSaveAssignment}
        assignmentToEdit={editingAssignment}
        classes={classes}
        subjects={subjects}
      />

      <SubmissionModal
        isOpen={isSubmissionModalOpen}
        onClose={() => setIsSubmissionModalOpen(false)}
        onSave={handleSaveSubmission}
        assignment={activeSubmitAssignment}
        existingSubmission={activeSubmitAssignment?.mySubmission}
      />

      <GradingModal
        isOpen={isGradingModalOpen}
        onClose={() => setIsGradingModalOpen(false)}
        onGrade={async (subId, data) => {
          await api.post(`/submissions/${subId}/grade`, data);
          await fetchDashboardData();
        }}
        submission={activeGradingSubmission}
      />
    </div>
  );
}
