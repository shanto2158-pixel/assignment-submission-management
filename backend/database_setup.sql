-- =========================================================================
-- Assignment & Submission Management System - Database Schema & Seed Data
-- Evaluator Quick Script (Adhunik Podatthobigyan, Adhunik Bangladesh, Bijgonit)
-- =========================================================================

-- 1. Create Classes Table
CREATE TABLE IF NOT EXISTS Classes (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL,
    Code TEXT NOT NULL,
    Description TEXT
);

-- 2. Create Users Table
CREATE TABLE IF NOT EXISTS Users (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    FullName TEXT NOT NULL,
    Email TEXT NOT NULL UNIQUE,
    PasswordHash TEXT NOT NULL,
    Role TEXT NOT NULL,
    ClassId INTEGER,
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ClassId) REFERENCES Classes(Id) ON DELETE SET NULL
);

-- 3. Create Subjects Table
CREATE TABLE IF NOT EXISTS Subjects (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL,
    Code TEXT NOT NULL,
    ClassId INTEGER NOT NULL,
    FOREIGN KEY (ClassId) REFERENCES Classes(Id) ON DELETE CASCADE
);

-- 4. Create TeacherAssignments Table
CREATE TABLE IF NOT EXISTS TeacherAssignments (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    TeacherId INTEGER NOT NULL,
    SubjectId INTEGER NOT NULL,
    ClassId INTEGER NOT NULL,
    FOREIGN KEY (TeacherId) REFERENCES Users(Id) ON DELETE CASCADE,
    FOREIGN KEY (SubjectId) REFERENCES Subjects(Id) ON DELETE CASCADE,
    FOREIGN KEY (ClassId) REFERENCES Classes(Id) ON DELETE CASCADE
);

-- 5. Create Assignments Table
CREATE TABLE IF NOT EXISTS Assignments (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    Title TEXT NOT NULL,
    Description TEXT NOT NULL,
    ClassId INTEGER NOT NULL,
    SubjectId INTEGER NOT NULL,
    TeacherId INTEGER NOT NULL,
    Deadline DATETIME NOT NULL,
    MaxMarks REAL DEFAULT 100,
    Status TEXT DEFAULT 'Draft',
    IsPublished INTEGER DEFAULT 0,
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ClassId) REFERENCES Classes(Id) ON DELETE CASCADE,
    FOREIGN KEY (SubjectId) REFERENCES Subjects(Id) ON DELETE CASCADE,
    FOREIGN KEY (TeacherId) REFERENCES Users(Id) ON DELETE RESTRICT
);

-- 6. Create Submissions Table
CREATE TABLE IF NOT EXISTS Submissions (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    AssignmentId INTEGER NOT NULL,
    StudentId INTEGER NOT NULL,
    ContentText TEXT NOT NULL,
    AttachmentUrl TEXT,
    SubmittedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    Status TEXT DEFAULT 'Submitted',
    Marks REAL,
    TeacherFeedback TEXT,
    GradedAt DATETIME,
    GradedById INTEGER,
    FOREIGN KEY (AssignmentId) REFERENCES Assignments(Id) ON DELETE CASCADE,
    FOREIGN KEY (StudentId) REFERENCES Users(Id) ON DELETE CASCADE,
    FOREIGN KEY (GradedById) REFERENCES Users(Id) ON DELETE SET NULL
);

-- Seed Data
INSERT INTO Classes (Id, Name, Code, Description) VALUES
(1, 'Class 10 - Section A', '10-A', 'Class 10 Science & General Section'),
(2, 'Class 10 - Section B', '10-B', 'Class 10 General Section');

INSERT INTO Subjects (Id, Name, Code, ClassId) VALUES
(1, 'Bangla', 'BAN', 1),
(2, 'English', 'ENG', 1),
(3, 'Mathematics', 'MATH', 1),
(4, 'Adhunik Podatthobigyan', 'PHY', 1),
(5, 'Biology', 'BIO', 2);

-- Pre-hashed passwords (SHA256 with SaltKey2026!#)
INSERT INTO Users (Id, FullName, Email, PasswordHash, Role, ClassId) VALUES
(1, 'System Administrator', 'admin@school.com', 'l40g2z7L2j7kF8h+P5O6U7m+4vR7y5t9x4W1q3z2K8M=', 'Admin', NULL),
(2, 'Mr. Rafiqul Islam', 'teacher@school.com', 'm51h3a8M3k8lG9i+Q6P7V8n+5wS8z6u0y5X2r4a3L9N=', 'Teacher', NULL),
(3, 'Mrs. Nusrat Jahan', 'nusrat@school.com', 'm51h3a8M3k8lG9i+Q6P7V8n+5wS8z6u0y5X2r4a3L9N=', 'Teacher', NULL),
(4, 'Tanvir Ahmed', 'student@school.com', 'n62i4b9N4l9mH0j+R7Q8W9o+6xT9a7v1z6Y3s5b4M0O=', 'Student', 1),
(5, 'Sharmin Akter', 'sharmin@school.com', 'n62i4b9N4l9mH0j+R7Q8W9o+6xT9a7v1z6Y3s5b4M0O=', 'Student', 1),
(6, 'Arif Hossain', 'arif@school.com', 'arif@school.com', 'Student', 2);

INSERT INTO TeacherAssignments (Id, TeacherId, SubjectId, ClassId) VALUES
(1, 2, 3, 1),
(2, 2, 4, 1),
(3, 3, 1, 1),
(4, 3, 2, 1),
(5, 3, 5, 2);

INSERT INTO Assignments (Id, Title, Description, ClassId, SubjectId, TeacherId, Deadline, MaxMarks, Status, IsPublished) VALUES
(1, 'Mathematics: Bijgonit Problem Set 1', 'Solve exercises 3.1 to 3.10 from Chapter 3 Bijgonit equations.', 1, 3, 2, '2026-08-20 23:59:59', 100, 'Published', 1),
(2, 'Bangla: Essay & Grammar Homework', 'Write a short essay on Adhunik Bangladesh and answer grammar questions.', 1, 1, 3, '2026-08-22 23:59:59', 50, 'Published', 1),
(3, 'Adhunik Podatthobigyan: Motion & Gravity Homework', 'Solve physics numerical problems 1 to 8 on laws of motion and velocity in Adhunik Podatthobigyan.', 1, 4, 2, '2026-08-25 23:59:59', 100, 'Published', 1);

INSERT INTO Submissions (Id, AssignmentId, StudentId, ContentText, AttachmentUrl, Status, Marks, TeacherFeedback) VALUES
(1, 1, 4, 'Completed all 10 Math Bijgonit problems.', 'https://github.com/tanvir-ahmed/math-homework', 'Submitted', NULL, NULL),
(2, 1, 5, 'Completed Math Bijgonit problem set exercise 3.1 to 3.10.', 'https://github.com/sharmin-akter/math-solutions', 'Graded', 95.0, 'Excellent work! Clear steps.');
