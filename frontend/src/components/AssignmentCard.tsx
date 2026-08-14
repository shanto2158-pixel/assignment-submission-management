'use client';

import React from 'react';
import { Assignment } from '@/types';
import { useAuth } from '@/context/AuthContext';

interface AssignmentCardProps {
  assignment: Assignment;
  onOpenSubmit?: (assignment: Assignment) => void;
  onOpenSubmissionsList?: (assignment: Assignment) => void;
  onEdit?: (assignment: Assignment) => void;
  onDelete?: (id: number) => void;
  onTogglePublish?: (id: number, currentPublish: boolean) => void;
}

export const AssignmentCard: React.FC<AssignmentCardProps> = ({
  assignment,
  onOpenSubmit,
  onOpenSubmissionsList,
  onEdit,
  onDelete,
  onTogglePublish,
}) => {
  const { user } = useAuth();
  const deadlineDate = new Date(assignment.deadline);
  const isPastDeadline = new Date() > deadlineDate;

  const mySub = assignment.mySubmission;

  return (
    <div className="p-5 bg-white rounded border border-gray-300 shadow-sm flex flex-col justify-between space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
          <div className="flex items-center gap-1.5 font-medium text-gray-600">
            <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-300">{assignment.className}</span>
            <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-300">{assignment.subjectName}</span>
          </div>

          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
            !assignment.isPublished
              ? 'bg-yellow-100 text-yellow-800 border border-yellow-300'
              : isPastDeadline
              ? 'bg-gray-200 text-gray-800 border border-gray-300'
              : 'bg-green-100 text-green-800 border border-green-300'
          }`}>
            {!assignment.isPublished ? 'Draft' : isPastDeadline ? 'Closed' : 'Published'}
          </span>
        </div>

        <h3 className="text-base font-bold text-gray-900 leading-snug">
          {assignment.title}
        </h3>

        <p className="text-xs text-gray-700 line-clamp-3 leading-relaxed whitespace-pre-line">
          {assignment.description}
        </p>
      </div>

      <div className="pt-3 border-t border-gray-200 space-y-3 text-xs">
        <div className="flex items-center justify-between text-gray-600">
          <span>Deadline: {deadlineDate.toLocaleDateString()} {deadlineDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <span className="font-bold text-gray-900">Max Marks: {assignment.maxMarks}</span>
        </div>

        {user?.role === 'Student' && (
          <div className="p-2.5 bg-gray-50 border border-gray-200 rounded flex items-center justify-between">
            <span className="font-medium text-gray-700">
              {mySub ? `Status: ${mySub.status}` : 'Status: Not Submitted'}
            </span>
            {mySub?.marks !== undefined && mySub.marks !== null && (
              <span className="font-bold text-black">
                Grade: {mySub.marks} / {assignment.maxMarks}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          {user?.role === 'Student' && (
            <button
              onClick={() => onOpenSubmit?.(assignment)}
              disabled={isPastDeadline && !mySub}
              className={`w-full py-2 px-3 rounded text-xs font-semibold border transition ${
                mySub
                  ? 'bg-gray-100 hover:bg-gray-200 text-gray-900 border-gray-300'
                  : isPastDeadline
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200'
                  : 'bg-black hover:bg-gray-800 text-white border-black shadow-sm'
              }`}
            >
              {mySub ? 'View / Edit Solution' : isPastDeadline ? 'Deadline Passed' : 'Submit Answer'}
            </button>
          )}

          {(user?.role === 'Teacher' || user?.role === 'Admin') && (
            <div className="w-full flex items-center justify-between gap-2">
              <button
                onClick={() => onOpenSubmissionsList?.(assignment)}
                className="flex-1 py-1.5 px-2.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-900 border border-gray-300 text-xs font-medium"
              >
                Submissions ({assignment.submissionCount})
              </button>

              {onTogglePublish && (
                <button
                  onClick={() => onTogglePublish(assignment.id, assignment.isPublished)}
                  className="py-1.5 px-2.5 rounded bg-white hover:bg-gray-100 text-gray-800 border border-gray-300 text-xs font-medium"
                >
                  {assignment.isPublished ? 'Unpublish' : 'Publish'}
                </button>
              )}

              {onEdit && (
                <button
                  onClick={() => onEdit(assignment)}
                  className="py-1.5 px-2 rounded bg-white hover:bg-gray-100 text-gray-800 border border-gray-300 text-xs"
                >
                  Edit
                </button>
              )}

              {onDelete && (
                <button
                  onClick={() => onDelete(assignment.id)}
                  className="py-1.5 px-2 rounded bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs"
                >
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
