using System;
using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace AssignmentManagement.Api.Models
{
    public static class UserRoles
    {
        public const string Admin = "Admin";
        public const string Teacher = "Teacher";
        public const string Student = "Student";
    }

    public static class AssignmentStatus
    {
        public const string Draft = "Draft";
        public const string Published = "Published";
        public const string Closed = "Closed";
    }

    public static class SubmissionStatus
    {
        public const string Submitted = "Submitted";
        public const string Graded = "Graded";
        public const string NeedsRevision = "NeedsRevision";
        public const string Late = "Late";
    }

    public class User
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Role { get; set; } = UserRoles.Student;
        
        // Nullable for Admin / Teacher, set for Student
        public int? ClassId { get; set; }
        public Class? Class { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [JsonIgnore]
        public ICollection<Submission> Submissions { get; set; } = new List<Submission>();
        
        [JsonIgnore]
        public ICollection<Assignment> CreatedAssignments { get; set; } = new List<Assignment>();

        [JsonIgnore]
        public ICollection<TeacherAssignment> TeacherAssignments { get; set; } = new List<TeacherAssignment>();
    }

    public class Class
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty; // e.g., "Grade 10 - Section A"
        public string Code { get; set; } = string.Empty; // e.g., "10-A"
        public string Description { get; set; } = string.Empty;

        [JsonIgnore]
        public ICollection<User> Students { get; set; } = new List<User>();
        
        [JsonIgnore]
        public ICollection<Subject> Subjects { get; set; } = new List<Subject>();

        [JsonIgnore]
        public ICollection<Assignment> Assignments { get; set; } = new List<Assignment>();
    }

    public class Subject
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty; // e.g., "Mathematics", "Physics"
        public string Code { get; set; } = string.Empty; // e.g., "MATH101"
        
        public int ClassId { get; set; }
        public Class? Class { get; set; }

        [JsonIgnore]
        public ICollection<TeacherAssignment> TeacherAssignments { get; set; } = new List<TeacherAssignment>();

        [JsonIgnore]
        public ICollection<Assignment> Assignments { get; set; } = new List<Assignment>();
    }

    public class TeacherAssignment
    {
        public int Id { get; set; }
        
        public int TeacherId { get; set; }
        public User? Teacher { get; set; }

        public int SubjectId { get; set; }
        public Subject? Subject { get; set; }

        public int ClassId { get; set; }
        public Class? Class { get; set; }
    }

    public class Assignment
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;

        public int ClassId { get; set; }
        public Class? Class { get; set; }

        public int SubjectId { get; set; }
        public Subject? Subject { get; set; }

        public int TeacherId { get; set; }
        public User? Teacher { get; set; }

        public DateTime Deadline { get; set; }
        public double MaxMarks { get; set; } = 100;
        public string Status { get; set; } = AssignmentStatus.Draft;
        public bool IsPublished { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public ICollection<Submission> Submissions { get; set; } = new List<Submission>();
    }

    public class Submission
    {
        public int Id { get; set; }

        public int AssignmentId { get; set; }
        public Assignment? Assignment { get; set; }

        public int StudentId { get; set; }
        public User? Student { get; set; }

        public string ContentText { get; set; } = string.Empty;
        public string? AttachmentUrl { get; set; }

        public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public string Status { get; set; } = SubmissionStatus.Submitted;

        public double? Marks { get; set; }
        public string? TeacherFeedback { get; set; }
        public DateTime? GradedAt { get; set; }

        public int? GradedById { get; set; }
        public User? GradedBy { get; set; }
    }
}
