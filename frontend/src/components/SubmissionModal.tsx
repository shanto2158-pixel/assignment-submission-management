'use client';

import React, { useState, useEffect } from 'react';
import { Assignment, Submission } from '@/types';

interface SubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { assignmentId: number; contentText: string; attachmentUrl?: string }) => Promise<void>;
  assignment: Assignment | null;
  existingSubmission?: Submission | null;
}

export const SubmissionModal: React.FC<SubmissionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  assignment,
  existingSubmission,
}) => {
  const [contentText, setContentText] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (existingSubmission) {
      setContentText(existingSubmission.contentText);
      setAttachmentUrl(existingSubmission.attachmentUrl || '');
    } else {
      setContentText('');
      setAttachmentUrl('');
    }
  }, [existingSubmission, isOpen]);

  if (!isOpen || !assignment) return null;

  const deadlineDate = new Date(assignment.deadline);
  const isExpired = new Date() > deadlineDate;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contentText.trim()) {
      setError('Please enter your answer text.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await onSave({
        assignmentId: assignment.id,
        contentText,
        attachmentUrl: attachmentUrl.trim() || undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white border border-gray-300 rounded-lg w-full max-w-xl p-6 shadow-xl space-y-4 text-gray-900 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase">
              {existingSubmission ? 'Update Solution' : 'Submit Answer'}
            </div>
            <h2 className="text-base font-bold text-gray-900">{assignment.title}</h2>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-900 font-bold">
            ✕
          </button>
        </div>

        <div className="p-3 bg-gray-50 border border-gray-200 rounded text-xs space-y-1">
          <div className="flex items-center justify-between font-medium">
            <span>Deadline: {deadlineDate.toLocaleString()}</span>
            <span className="font-bold">Max Marks: {assignment.maxMarks}</span>
          </div>
          <p className="text-gray-600 pt-1 border-t border-gray-200">{assignment.description}</p>
        </div>

        {existingSubmission?.status === 'Graded' && (
          <div className="p-3 bg-green-50 border border-green-200 text-green-900 rounded text-xs space-y-1">
            <div className="font-bold flex items-center justify-between">
              <span>Graded</span>
              <span>Marks: {existingSubmission.marks} / {assignment.maxMarks}</span>
            </div>
            {existingSubmission.teacherFeedback && (
              <p className="text-gray-700">Feedback: "{existingSubmission.teacherFeedback}"</p>
            )}
          </div>
        )}

        {error && (
          <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1 text-gray-700">Answer Text / Solution *</label>
            <textarea
              rows={6}
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder="Write or paste your solution here..."
              required
              className="w-full px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black text-xs font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1 text-gray-700">Attachment / Repository Link (Optional)</label>
            <input
              type="url"
              value={attachmentUrl}
              onChange={(e) => setAttachmentUrl(e.target.value)}
              placeholder="https://github.com/username/repository"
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
              disabled={submitting || (isExpired && !existingSubmission)}
              className="px-4 py-1.5 rounded bg-black hover:bg-gray-800 text-white font-semibold text-xs border border-black shadow-sm"
            >
              {submitting ? 'Submitting...' : existingSubmission ? 'Update Solution' : 'Submit Answer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
