using System;
using System.Linq;
using AssignmentManagement.Api.Models;
using AssignmentManagement.Api.Services;

namespace AssignmentManagement.Api.Data
{
    public static class DbSeeder
    {
        public static void SeedData(AppDbContext context, IPasswordHasher passwordHasher)
        {
            context.Database.EnsureCreated();

            // Clear database to re-seed requested custom texts
            context.Submissions.RemoveRange(context.Submissions);
            context.Assignments.RemoveRange(context.Assignments);
            context.TeacherAssignments.RemoveRange(context.TeacherAssignments);
            context.Subjects.RemoveRange(context.Subjects);
            context.Users.RemoveRange(context.Users);
            context.Classes.RemoveRange(context.Classes);
            context.SaveChanges();

            // 1. Create Classes
            var class10A = new Class
            {
                Name = "Class 10 - Section A",
                Code = "10-A",
                Description = "Class 10 Science & General Section"
            };

            var class10B = new Class
            {
                Name = "Class 10 - Section B",
                Code = "10-B",
                Description = "Class 10 General Section"
            };

            context.Classes.AddRange(class10A, class10B);
            context.SaveChanges();

            // 2. Simple Subjects (with Adhunik Podatthobigyan)
            var banglaSubject = new Subject
            {
                Name = "Bangla",
                Code = "BAN",
                ClassId = class10A.Id
            };

            var englishSubject = new Subject
            {
                Name = "English",
                Code = "ENG",
                ClassId = class10A.Id
            };

            var mathSubject = new Subject
            {
                Name = "Mathematics",
                Code = "MATH",
                ClassId = class10A.Id
            };

            var physicsSubject = new Subject
            {
                Name = "Adhunik Podatthobigyan",
                Code = "PHY",
                ClassId = class10A.Id
            };

            var biologySubject = new Subject
            {
                Name = "Biology",
                Code = "BIO",
                ClassId = class10B.Id
            };

            context.Subjects.AddRange(banglaSubject, englishSubject, mathSubject, physicsSubject, biologySubject);
            context.SaveChanges();

            // 3. Simple Users
            var admin = new User
            {
                FullName = "System Administrator",
                Email = "admin@school.com",
                PasswordHash = passwordHasher.HashPassword("Admin123!"),
                Role = UserRoles.Admin
            };

            var teacher1 = new User
            {
                FullName = "Mr. Rafiqul Islam",
                Email = "teacher@school.com",
                PasswordHash = passwordHasher.HashPassword("Teacher123!"),
                Role = UserRoles.Teacher
            };

            var teacher2 = new User
            {
                FullName = "Mrs. Nusrat Jahan",
                Email = "nusrat@school.com",
                PasswordHash = passwordHasher.HashPassword("Teacher123!"),
                Role = UserRoles.Teacher
            };

            var student1 = new User
            {
                FullName = "Tanvir Ahmed",
                Email = "student@school.com",
                PasswordHash = passwordHasher.HashPassword("Student123!"),
                Role = UserRoles.Student,
                ClassId = class10A.Id
            };

            var student2 = new User
            {
                FullName = "Sharmin Akter",
                Email = "sharmin@school.com",
                PasswordHash = passwordHasher.HashPassword("Student123!"),
                Role = UserRoles.Student,
                ClassId = class10A.Id
            };

            var student3 = new User
            {
                FullName = "Arif Hossain",
                Email = "arif@school.com",
                PasswordHash = passwordHasher.HashPassword("Student123!"),
                Role = UserRoles.Student,
                ClassId = class10B.Id
            };

            context.Users.AddRange(admin, teacher1, teacher2, student1, student2, student3);
            context.SaveChanges();

            // 4. Assign Teachers
            var ta1 = new TeacherAssignment { TeacherId = teacher1.Id, SubjectId = mathSubject.Id, ClassId = class10A.Id };
            var ta2 = new TeacherAssignment { TeacherId = teacher1.Id, SubjectId = physicsSubject.Id, ClassId = class10A.Id };
            var ta3 = new TeacherAssignment { TeacherId = teacher2.Id, SubjectId = banglaSubject.Id, ClassId = class10A.Id };
            var ta4 = new TeacherAssignment { TeacherId = teacher2.Id, SubjectId = englishSubject.Id, ClassId = class10A.Id };
            var ta5 = new TeacherAssignment { TeacherId = teacher2.Id, SubjectId = biologySubject.Id, ClassId = class10B.Id };

            context.TeacherAssignments.AddRange(ta1, ta2, ta3, ta4, ta5);
            context.SaveChanges();

            // 5. Assignments (with requested text edits: Bijgonit, Adhunik Bangladesh, Adhunik Podatthobigyan)
            var assignment1 = new Assignment
            {
                Title = "Mathematics: Bijgonit Problem Set 1",
                Description = "Solve exercises 3.1 to 3.10 from Chapter 3 Bijgonit equations.",
                ClassId = class10A.Id,
                SubjectId = mathSubject.Id,
                TeacherId = teacher1.Id,
                Deadline = DateTime.UtcNow.AddDays(5),
                MaxMarks = 100,
                IsPublished = true,
                Status = AssignmentStatus.Published,
                CreatedAt = DateTime.UtcNow.AddDays(-2)
            };

            var assignment2 = new Assignment
            {
                Title = "Bangla: Essay & Grammar Homework",
                Description = "Write a short essay on 'Adhunik Bangladesh' and answer grammar questions.",
                ClassId = class10A.Id,
                SubjectId = banglaSubject.Id,
                TeacherId = teacher2.Id,
                Deadline = DateTime.UtcNow.AddDays(7),
                MaxMarks = 50,
                IsPublished = true,
                Status = AssignmentStatus.Published,
                CreatedAt = DateTime.UtcNow.AddDays(-1)
            };

            var assignment3 = new Assignment
            {
                Title = "Adhunik Podatthobigyan: Motion & Gravity Homework",
                Description = "Solve physics numerical problems 1 to 8 on laws of motion and velocity in Adhunik Podatthobigyan.",
                ClassId = class10A.Id,
                SubjectId = physicsSubject.Id,
                TeacherId = teacher1.Id,
                Deadline = DateTime.UtcNow.AddDays(10),
                MaxMarks = 100,
                IsPublished = true,
                Status = AssignmentStatus.Published,
                CreatedAt = DateTime.UtcNow
            };

            context.Assignments.AddRange(assignment1, assignment2, assignment3);
            context.SaveChanges();

            // 6. Submissions
            var submission1 = new Submission
            {
                AssignmentId = assignment1.Id,
                StudentId = student1.Id,
                ContentText = "Completed all 10 Math Bijgonit problems. Step by step solutions written.",
                AttachmentUrl = "https://github.com/tanvir-ahmed/math-homework",
                SubmittedAt = DateTime.UtcNow.AddHours(-10),
                Status = SubmissionStatus.Submitted
            };

            var submission2 = new Submission
            {
                AssignmentId = assignment1.Id,
                StudentId = student2.Id,
                ContentText = "Completed Math Bijgonit problem set exercise 3.1 to 3.10.",
                AttachmentUrl = "https://github.com/sharmin-akter/math-solutions",
                SubmittedAt = DateTime.UtcNow.AddHours(-18),
                Status = SubmissionStatus.Graded,
                Marks = 95,
                TeacherFeedback = "Excellent work! Clear steps and accurate calculations.",
                GradedAt = DateTime.UtcNow.AddHours(-3),
                GradedById = teacher1.Id
            };

            context.Submissions.AddRange(submission1, submission2);
            context.SaveChanges();
        }
    }
}
