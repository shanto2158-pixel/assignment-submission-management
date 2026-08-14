'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { AssignmentCard } from '@/components/AssignmentCard';
import { AssignmentModal } from '@/components/AssignmentModal';
import { SubmissionModal } from '@/components/SubmissionModal';
import { Assignment, ClassItem, SubjectItem } from '@/types';
import { api } from '@/lib/api';

export default function AssignmentsPage() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');

  // Modals
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);

  const [isSubmissionModalOpen, setIsSubmissionModalOpen] = useState(false);
  const [activeSubmitAssignment, setActiveSubmitAssignment] = useState<Assignment | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [assignRes, classRes, subRes] = await Promise.all([
        api.get<Assignment[]>('/assignments'),
        api.get<ClassItem[]>('/classes'),
        api.get<SubjectItem[]>('/subjects'),
      ]);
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
    await fetchData();
  };

  const handleTogglePublish = async (id: number, currentPublish: boolean) => {
    await api.patch(`/assignments/${id}/publish?publish=${!currentPublish}`);
    await fetchData();
  };

  const handleDeleteAssignment = async (id: number) => {
    if (confirm('Are you sure you want to delete this assignment?')) {
      await api.delete(`/assignments/${id}`);
      await fetchData();
    }
  };

  const filteredAssignments = assignments.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = !selectedClass || a.classId.toString() === selectedClass;
    const matchesSubject = !selectedSubject || a.subjectId.toString() === selectedSubject;
    return matchesSearch && matchesClass && matchesSubject;
  });

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 space-y-6 max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-3">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Assignments</h1>
              <p className="text-xs text-gray-600">Search and manage course assignments</p>
            </div>

            {(user?.role === 'Teacher' || user?.role === 'Admin') && (
              <button
                onClick={() => {
                  setEditingAssignment(null);
                  setIsAssignmentModalOpen(true);
                }}
                className="px-3.5 py-2 rounded bg-black hover:bg-gray-800 text-white font-semibold text-xs shadow-sm"
              >
                + Create Assignment
              </button>
            )}
          </div>

          {/* Search & Filter Bar */}
          <div className="p-3 bg-gray-50 border border-gray-200 rounded grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <input
              type="text"
              placeholder="Search title or text..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black"
            />

            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black"
            >
              <option value="">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-3 py-2 rounded bg-white border border-gray-300 text-gray-900 focus:outline-none focus:border-black"
            >
              <option value="">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="p-8 text-center text-gray-500 text-xs">Loading assignments...</div>
          ) : filteredAssignments.length === 0 ? (
            <div className="p-8 bg-gray-50 border border-gray-200 rounded text-center text-gray-600 text-xs">
              No assignments match the search.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAssignments.map((assignment) => (
                <AssignmentCard
                  key={assignment.id}
                  assignment={assignment}
                  onOpenSubmit={(a) => {
                    setActiveSubmitAssignment(a);
                    setIsSubmissionModalOpen(true);
                  }}
                  onOpenSubmissionsList={(a) => {
                    window.location.href = `/submissions?assignmentId=${a.id}`;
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
        onSave={async (data) => {
          if (activeSubmitAssignment?.mySubmission) {
            await api.put(`/submissions/${activeSubmitAssignment.mySubmission.id}`, data);
          } else {
            await api.post('/submissions', data);
          }
          await fetchData();
        }}
        assignment={activeSubmitAssignment}
        existingSubmission={activeSubmitAssignment?.mySubmission}
      />
    </div>
  );
}
