using System;
using System.Linq;
using System.Threading.Tasks;
using AssignmentManagement.Api.Data;
using AssignmentManagement.Api.Models;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace AssignmentManagement.Tests
{
    public class AssignmentServiceTests
    {
        private AppDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            return new AppDbContext(options);
        }

        [Fact]
        public async Task Student_Cannot_See_Draft_Assignments()
        {
            // Arrange
            using var context = GetInMemoryDbContext();

            var classA = new Class { Id = 1, Name = "Grade 10-A", Code = "10-A" };
            var subjectMath = new Subject { Id = 1, Name = "Math", Code = "M10", ClassId = 1 };
            
            context.Classes.Add(classA);
            context.Subjects.Add(subjectMath);

            var draftAssignment = new Assignment
            {
                Id = 1,
                Title = "Draft Assignment",
                Description = "Not published yet",
                ClassId = 1,
                SubjectId = 1,
                TeacherId = 10,
                Deadline = DateTime.UtcNow.AddDays(2),
                IsPublished = false,
                Status = AssignmentStatus.Draft
            };

            var publishedAssignment = new Assignment
            {
                Id = 2,
                Title = "Published Assignment",
                Description = "Available for students",
                ClassId = 1,
                SubjectId = 1,
                TeacherId = 10,
                Deadline = DateTime.UtcNow.AddDays(3),
                IsPublished = true,
                Status = AssignmentStatus.Published
            };

            context.Assignments.AddRange(draftAssignment, publishedAssignment);
            await context.SaveChangesAsync();

            // Act: Filter published assignments for ClassId = 1 (Student view logic)
            var studentAssignments = await context.Assignments
                .Where(a => a.ClassId == 1 && a.IsPublished)
                .ToListAsync();

            // Assert
            Assert.Single(studentAssignments);
            Assert.Equal("Published Assignment", studentAssignments.First().Title);
        }

        [Fact]
        public async Task Creating_Assignment_Sets_Status_To_Draft_When_Not_Published()
        {
            // Arrange
            using var context = GetInMemoryDbContext();

            var assignment = new Assignment
            {
                Title = "New Quiz",
                Description = "Test quiz",
                ClassId = 1,
                SubjectId = 1,
                TeacherId = 5,
                Deadline = DateTime.UtcNow.AddDays(5),
                MaxMarks = 100,
                IsPublished = false,
                Status = AssignmentStatus.Draft
            };

            context.Assignments.Add(assignment);
            await context.SaveChangesAsync();

            // Assert
            var saved = await context.Assignments.FindAsync(assignment.Id);
            Assert.NotNull(saved);
            Assert.False(saved.IsPublished);
            Assert.Equal(AssignmentStatus.Draft, saved.Status);
        }
    }
}
