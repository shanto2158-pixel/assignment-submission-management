'use client';

import React, { useState, useEffect } from 'react';
import { Submission } from '@/types';

interface GradingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGrade: (submissionId: number, data: { marks: number; teacherFeedback?: string; newStatus?: string }) => Promise<void>;
  submission: Submission | null;
}

export const GradingModal: React.FC<GradingModalProps> = ({
  isOpen,
  onClose,
  onGrade,
  submission,
}) => {
  const [marks, setMarks] = useState<number>(0);
  const [teacherFeedback, setTeacherFeedback] = useState('');
  const [newStatus, setNewStatus] = useState<'Graded' | 'NeedsRevision'>('Graded');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (submission) {
      setMarks(submission.marks ?? Math.round(submission.maxMarks * 0.85));
      setTeacherFeedback(submission.teacherFeedback || '');
      setNewStatus((submission.status as any) === 'NeedsRevision' ? 'NeedsRevision' : 'Graded');
    }
  }, [submission, isOpen]);

  if (!isOpen || !submission) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (marks < 0 || marks > submission.maxMarks) {
      setError(`Marks must be between 0 and maximum assignment marks (${submission.maxMarks}).`);
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await onGrade(submission.id, {
        marks: Number(marks),
        teacherFeedback: teacherFeedback.trim() || undefined,
        newStatus,
      });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit grade.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white border border-gray-300 rounded-lg w-full max-w-2xl p-6 shadow-xl space-y-4 text-gray-900 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase">Grade Submission</div>
            <h2 className="text-base font-bold text-gray-900">{submission.assignmentTitle}</h2>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-900 font-bold">
            ✕
          </button>
        </div>

        {/* Student Info */}
        <div className="p-3 bg-gray-50 border border-gray-200 rounded text-xs flex justify-between items-center">
          <div>
            <span className="font-bold text-gray-900">Student: {submission.studentName}</span> ({submission.studentEmail})
          </div>
          <div className="text-gray-500">Submitted: {new Date(submission.submittedAt).toLocaleString()}</div>
        </div>

        {/* Answer Content */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-gray-700">Student Solution Text</label>
          <div className="p-3 bg-gray-50 border border-gray-200 rounded text-xs font-mono text-gray-900 max-h-40 overflow-y-auto whitespace-pre-wrap">
            {submission.contentText}
          </div>
          {submission.attachmentUrl && (
            <div className="pt-1">
              <a
                href={submission.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline font-medium"
              >
                Open Link Attachment ({submission.attachmentUrl})
              </a>
            </div>
          )}
        </div>

        {error && (
          <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs border-t border-gray-200 pt-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1 text-gray-700">
                Award Marks (Max: {submission.maxMarks}) *
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max={submission.maxMarks}
                value={marks}
                onChange={(e) => setMarks(Number(e.target.value))}
                required
                className="w-full px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 font-bold focus:outline-none focus:border-black text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1 text-gray-700">Submission Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as any)}
                className="w-full px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black text-xs"
              >
                <option value="Graded">Graded</option>
                <option value="NeedsRevision">Needs Revision</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1 text-gray-700">Teacher Feedback / Comments</label>
            <textarea
              rows={3}
              value={teacherFeedback}
              onChange={(e) => setTeacherFeedback(e.target.value)}
              placeholder="Write feedback comments for the student..."
              className="w-full px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black text-xs"
            />
          </div>

          <div className="pt-3 border-t border-gray-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium text-xs border border-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-1.5 rounded bg-black hover:bg-gray-800 text-white font-semibold text-xs border border-black shadow-sm"
            >
              {submitting ? 'Saving...' : 'Save Grade'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
