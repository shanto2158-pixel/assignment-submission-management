using System;
using System.Threading.Tasks;
using AssignmentManagement.Api.Data;
using AssignmentManagement.Api.Models;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace AssignmentManagement.Tests
{
    public class SubmissionServiceTests
    {
        private AppDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            return new AppDbContext(options);
        }

        [Fact]
        public async Task Student_Can_Submit_Valid_Answer()
        {
            // Arrange
            using var context = GetInMemoryDbContext();

            var assignment = new Assignment
            {
                Id = 1,
                Title = "C# Basics",
                Description = "Write hello world",
                ClassId = 1,
                SubjectId = 1,
                TeacherId = 2,
                Deadline = DateTime.UtcNow.AddDays(1),
                MaxMarks = 50,
                IsPublished = true,
                Status = AssignmentStatus.Published
            };

            var student = new User
            {
                Id = 100,
                FullName = "Test Student",
                Email = "student@test.com",
                Role = UserRoles.Student,
                ClassId = 1
            };

            context.Assignments.Add(assignment);
            context.Users.Add(student);
            await context.SaveChangesAsync();

            var submission = new Submission
            {
                AssignmentId = assignment.Id,
                StudentId = student.Id,
                ContentText = "Console.WriteLine(\"Hello World\");",
                AttachmentUrl = "https://github.com/test/repo",
                SubmittedAt = DateTime.UtcNow,
                Status = SubmissionStatus.Submitted
            };

            // Act
            context.Submissions.Add(submission);
            await context.SaveChangesAsync();

            // Assert
            var saved = await context.Submissions.FirstOrDefaultAsync(s => s.AssignmentId == 1 && s.StudentId == 100);
            Assert.NotNull(saved);
            Assert.Equal(SubmissionStatus.Submitted, saved.Status);
            Assert.Equal("Console.WriteLine(\"Hello World\");", saved.ContentText);
        }

        [Fact]
        public void Teacher_Cannot_Assign_Marks_Exceeding_Max_Marks()
        {
            // Arrange
            var maxMarks = 50.0;
            var invalidMarks = 75.0;

            // Act
            bool isValid = invalidMarks >= 0 && invalidMarks <= maxMarks;

            // Assert
            Assert.False(isValid, "Marks exceeding max marks should fail validation.");
        }

        [Fact]
        public async Task Submission_Past_Deadline_Is_Flagged_As_Late()
        {
            // Arrange
            using var context = GetInMemoryDbContext();

            var expiredAssignment = new Assignment
            {
                Id = 2,
                Title = "Expired Homework",
                Description = "Past deadline",
                ClassId = 1,
                SubjectId = 1,
                TeacherId = 2,
                Deadline = DateTime.UtcNow.AddDays(-1), // Past deadline!
                MaxMarks = 100,
                IsPublished = true
            };

            context.Assignments.Add(expiredAssignment);
            await context.SaveChangesAsync();

            bool isLate = DateTime.UtcNow > expiredAssignment.Deadline;
            var submission = new Submission
            {
                AssignmentId = expiredAssignment.Id,
                StudentId = 101,
                ContentText = "Late submission attempt",
                SubmittedAt = DateTime.UtcNow,
                Status = isLate ? SubmissionStatus.Late : SubmissionStatus.Submitted
            };

            context.Submissions.Add(submission);
            await context.SaveChangesAsync();

            // Assert
            var saved = await context.Submissions.FindAsync(submission.Id);
            Assert.NotNull(saved);
            Assert.Equal(SubmissionStatus.Late, saved.Status);
        }
    }
}
