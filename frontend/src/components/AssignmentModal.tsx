'use client';

import React, { useState, useEffect } from 'react';
import { Assignment, ClassItem, SubjectItem } from '@/types';

interface AssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  assignmentToEdit?: Assignment | null;
  classes: ClassItem[];
  subjects: SubjectItem[];
}

export const AssignmentModal: React.FC<AssignmentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  assignmentToEdit,
  classes,
  subjects,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [classId, setClassId] = useState<number>(0);
  const [subjectId, setSubjectId] = useState<number>(0);
  const [deadline, setDeadline] = useState('');
  const [maxMarks, setMaxMarks] = useState<number>(100);
  const [isPublished, setIsPublished] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (assignmentToEdit) {
      setTitle(assignmentToEdit.title);
      setDescription(assignmentToEdit.description);
      setClassId(assignmentToEdit.classId);
      setSubjectId(assignmentToEdit.subjectId);
      const date = new Date(assignmentToEdit.deadline);
      const iso = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      setDeadline(iso);
      setMaxMarks(assignmentToEdit.maxMarks);
      setIsPublished(assignmentToEdit.isPublished);
    } else {
      setTitle('');
      setDescription('');
      setClassId(classes[0]?.id || 0);
      setSubjectId(subjects[0]?.id || 0);
      const defaultDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const iso = new Date(defaultDate.getTime() - defaultDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      setDeadline(iso);
      setMaxMarks(100);
      setIsPublished(true);
    }
  }, [assignmentToEdit, classes, subjects, isOpen]);

  const filteredSubjects = subjects.filter((s) => s.classId === classId || classId === 0);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !deadline) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await onSave({
        title,
        description,
        classId: Number(classId),
        subjectId: Number(subjectId || filteredSubjects[0]?.id),
        deadline: new Date(deadline).toISOString(),
        maxMarks: Number(maxMarks),
        isPublished,
      });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save assignment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white border border-gray-300 rounded-lg w-full max-w-xl p-6 shadow-xl space-y-4 text-gray-900 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <h2 className="text-base font-bold text-gray-900">
            {assignmentToEdit ? 'Edit Assignment' : 'Create Assignment'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-900 text-sm font-bold">
            ✕
          </button>
        </div>

        {error && (
          <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1 text-gray-700">Assignment Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Math Homework Chapter 4"
              required
              className="w-full px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1 text-gray-700">Target Class *</label>
              <select
                value={classId}
                onChange={(e) => {
                  const newClassId = Number(e.target.value);
                  setClassId(newClassId);
                  const firstSub = subjects.find((s) => s.classId === newClassId);
                  if (firstSub) setSubjectId(firstSub.id);
                }}
                className="w-full px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black text-xs"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1 text-gray-700">Subject *</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(Number(e.target.value))}
                className="w-full px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black text-xs"
              >
                {filteredSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1 text-gray-700">Submission Deadline *</label>
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                required
                className="w-full px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1 text-gray-700">Maximum Marks *</label>
              <input
                type="number"
                min="1"
                max="1000"
                value={maxMarks}
                onChange={(e) => setMaxMarks(Number(e.target.value))}
                required
                className="w-full px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1 text-gray-700">Assignment Description & Instructions *</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write detailed assignment instructions..."
              required
              className="w-full px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black text-xs"
            />
          </div>

          <div className="p-3 bg-gray-50 border border-gray-200 rounded flex items-center justify-between">
            <div>
              <div className="font-semibold text-gray-900">Publish to Students Immediately</div>
              <div className="text-gray-500">Uncheck to keep as draft</div>
            </div>
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="w-4 h-4 cursor-pointer"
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
              {submitting ? 'Saving...' : assignmentToEdit ? 'Save Changes' : 'Create Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
