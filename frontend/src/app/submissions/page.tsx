'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { GradingModal } from '@/components/GradingModal';
import { Submission, Assignment } from '@/types';
import { api } from '@/lib/api';

function SubmissionsContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const assignmentIdParam = searchParams.get('assignmentId');

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>(assignmentIdParam || '');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Modal
  const [isGradingModalOpen, setIsGradingModalOpen] = useState(false);
  const [activeSubmission, setActiveSubmission] = useState<Submission | null>(null);

  useEffect(() => {
    fetchAssignments();
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [selectedAssignmentId, user]);

  const fetchAssignments = async () => {
    try {
      const res = await api.get<Assignment[]>('/assignments');
      setAssignments(res.data);
      if (!selectedAssignmentId && res.data.length > 0) {
        setSelectedAssignmentId(res.data[0].id.toString());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      if (user?.role === 'Student') {
        const res = await api.get<Submission[]>('/submissions/my');
        setSubmissions(res.data);
      } else {
        if (selectedAssignmentId) {
          const res = await api.get<Submission[]>(`/submissions/assignment/${selectedAssignmentId}`);
          setSubmissions(res.data);
        } else {
          setSubmissions([]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGradeSave = async (subId: number, data: any) => {
    await api.post(`/submissions/${subId}/grade`, data);
    await fetchSubmissions();
  };

  const filteredSubmissions = submissions.filter((s) => {
    if (!statusFilter) return true;
    return s.status === statusFilter;
  });

  return (
    <div className="flex flex-1">
      <Sidebar />

      <main className="flex-1 p-6 space-y-6 max-w-7xl">
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {user?.role === 'Student' ? 'My Submissions & Grades' : 'Student Submissions'}
            </h1>
            <p className="text-xs text-gray-600">Review student answers, grade, and add feedback</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="p-3 bg-gray-50 border border-gray-200 rounded flex flex-wrap items-center gap-3 text-xs">
          {user?.role !== 'Student' && (
            <div className="flex-1 min-w-[200px]">
              <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">Assignment</label>
              <select
                value={selectedAssignmentId}
                onChange={(e) => setSelectedAssignmentId(e.target.value)}
                className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black"
              >
                <option value="">-- Select Assignment --</option>
                {assignments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title} ({a.className})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="w-44">
            <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">Status Filter</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-1.5 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black"
            >
              <option value="">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Graded">Graded</option>
              <option value="NeedsRevision">Needs Revision</option>
              <option value="Late">Late</option>
            </select>
          </div>
        </div>

        {/* Submissions List */}
        {loading ? (
          <div className="p-8 text-center text-gray-500 text-xs">Loading submissions...</div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="p-8 bg-gray-50 border border-gray-200 rounded text-center text-gray-600 text-xs">
            No submissions found.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredSubmissions.map((sub) => {
              const isGraded = sub.status === 'Graded';
              return (
                <div
                  key={sub.id}
                  className="p-4 bg-white border border-gray-300 rounded shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900">{sub.assignmentTitle}</span>
                      <span className={`px-2 py-0.5 rounded font-semibold text-[11px] ${
                        sub.status === 'Graded'
                          ? 'bg-green-100 text-green-800 border border-green-300'
                          : sub.status === 'Late'
                          ? 'bg-red-100 text-red-800 border border-red-300'
                          : 'bg-blue-100 text-blue-800 border border-blue-300'
                      }`}>
                        {sub.status}
                      </span>
                    </div>

                    <div className="text-gray-700">
                      Student: <span className="font-semibold text-gray-900">{sub.studentName}</span> ({sub.studentEmail})
                    </div>

                    <div className="p-2.5 bg-gray-50 border border-gray-200 rounded font-mono text-gray-800 line-clamp-2">
                      {sub.contentText}
                    </div>

                    {sub.attachmentUrl && (
                      <div>
                        <a
                          href={sub.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline font-medium"
                        >
                          Attachment URL: {sub.attachmentUrl}
                        </a>
                      </div>
                    )}

                    {sub.teacherFeedback && (
                      <div className="p-2 bg-gray-100 border border-gray-300 rounded text-gray-800 italic">
                        Feedback: "{sub.teacherFeedback}"
                      </div>
                    )}
                  </div>

                  <div className="flex md:flex-col items-end justify-between gap-2 min-w-[130px] pt-2 md:pt-0 border-t md:border-t-0 border-gray-200 text-xs">
                    <div className="text-right">
                      <div className="text-gray-500">{new Date(sub.submittedAt).toLocaleDateString()}</div>
                      {sub.marks !== undefined && sub.marks !== null ? (
                        <div className="text-base font-bold text-black">
                          {sub.marks} / {sub.maxMarks}
                        </div>
                      ) : (
                        <div className="font-semibold text-orange-600">Ungraded</div>
                      )}
                    </div>

                    {(user?.role === 'Teacher' || user?.role === 'Admin') && (
                      <button
                        onClick={() => {
                          setActiveSubmission(sub);
                          setIsGradingModalOpen(true);
                        }}
                        className="px-3 py-1 rounded bg-black hover:bg-gray-800 text-white font-semibold text-xs border border-black"
                      >
                        {isGraded ? 'Edit Grade' : 'Grade'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <GradingModal
          isOpen={isGradingModalOpen}
          onClose={() => setIsGradingModalOpen(false)}
          onGrade={handleGradeSave}
          submission={activeSubmission}
        />
      </main>
    </div>
  );
}

export default function SubmissionsPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <Navbar />
      <Suspense fallback={<div className="p-8 text-center text-gray-500 text-xs">Loading page...</div>}>
        <SubmissionsContent />
      </Suspense>
    </div>
  );
}
