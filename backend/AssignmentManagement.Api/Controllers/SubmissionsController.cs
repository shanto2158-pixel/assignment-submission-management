using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using AssignmentManagement.Api.Data;
using AssignmentManagement.Api.Dtos;
using AssignmentManagement.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AssignmentManagement.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class SubmissionsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public SubmissionsController(AppDbContext context)
        {
            _context = context;
        }

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        private string GetUserRole() => User.FindFirstValue(ClaimTypes.Role)!;

        // Student submits solution
        [Authorize(Roles = UserRoles.Student)]
        [HttpPost]
        public async Task<ActionResult<SubmissionDto>> CreateSubmission([FromBody] CreateSubmissionDto dto)
        {
            var studentId = GetUserId();

            var assignment = await _context.Assignments.FindAsync(dto.AssignmentId);
            if (assignment == null)
            {
                return NotFound(new { message = "Assignment not found." });
            }

            if (!assignment.IsPublished)
            {
                return BadRequest(new { message = "Cannot submit to an unpublished assignment draft." });
            }

            var student = await _context.Users.FindAsync(studentId);
            if (student?.ClassId != assignment.ClassId)
            {
                return BadRequest(new { message = "You are not enrolled in the class for this assignment." });
            }

            // Check if existing submission already exists
            var existing = await _context.Submissions
                .FirstOrDefaultAsync(s => s.AssignmentId == dto.AssignmentId && s.StudentId == studentId);

            if (existing != null)
            {
                return BadRequest(new { message = "You have already submitted this assignment. Use update endpoint to modify before deadline." });
            }

            bool isLate = DateTime.UtcNow > assignment.Deadline;

            var submission = new Submission
            {
                AssignmentId = dto.AssignmentId,
                StudentId = studentId,
                ContentText = dto.ContentText,
                AttachmentUrl = dto.AttachmentUrl,
                SubmittedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
                Status = isLate ? SubmissionStatus.Late : SubmissionStatus.Submitted
            };

            _context.Submissions.Add(submission);
            await _context.SaveChangesAsync();

            var created = await _context.Submissions
                .Include(s => s.Assignment)
                .Include(s => s.Student)
                .FirstAsync(s => s.Id == submission.Id);

            return CreatedAtAction(nameof(GetMySubmissions), new { id = submission.Id }, MapToDto(created));
        }

        // Student updates submission before deadline
        [Authorize(Roles = UserRoles.Student)]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateSubmission(int id, [FromBody] CreateSubmissionDto dto)
        {
            var studentId = GetUserId();

            var submission = await _context.Submissions
                .Include(s => s.Assignment)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (submission == null)
            {
                return NotFound();
            }

            if (submission.StudentId != studentId)
            {
                return Forbid();
            }

            if (DateTime.UtcNow > submission.Assignment!.Deadline)
            {
                return BadRequest(new { message = "The assignment deadline has passed. Submissions can no longer be modified." });
            }

            submission.ContentText = dto.ContentText;
            submission.AttachmentUrl = dto.AttachmentUrl;
            submission.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        // Teacher or Admin views submissions for an assignment
        [Authorize(Roles = $"{UserRoles.Teacher},{UserRoles.Admin}")]
        [HttpGet("assignment/{assignmentId}")]
        public async Task<ActionResult<IEnumerable<SubmissionDto>>> GetAssignmentSubmissions(int assignmentId)
        {
            var submissions = await _context.Submissions
                .Include(s => s.Assignment)
                .Include(s => s.Student)
                .Include(s => s.GradedBy)
                .Where(s => s.AssignmentId == assignmentId)
                .OrderByDescending(s => s.SubmittedAt)
                .ToListAsync();

            return Ok(submissions.Select(MapToDto).ToList());
        }

        // Student views their own submissions
        [Authorize(Roles = UserRoles.Student)]
        [HttpGet("my")]
        public async Task<ActionResult<IEnumerable<SubmissionDto>>> GetMySubmissions()
        {
            var studentId = GetUserId();

            var submissions = await _context.Submissions
                .Include(s => s.Assignment)
                .Include(s => s.Student)
                .Include(s => s.GradedBy)
                .Where(s => s.StudentId == studentId)
                .OrderByDescending(s => s.SubmittedAt)
                .ToListAsync();

            return Ok(submissions.Select(MapToDto).ToList());
        }

        // Teacher grades submission and provides feedback
        [Authorize(Roles = $"{UserRoles.Teacher},{UserRoles.Admin}")]
        [HttpPost("{id}/grade")]
        public async Task<ActionResult<SubmissionDto>> GradeSubmission(int id, [FromBody] GradeSubmissionDto dto)
        {
            var teacherId = GetUserId();

            var submission = await _context.Submissions
                .Include(s => s.Assignment)
                .Include(s => s.Student)
                .Include(s => s.GradedBy)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (submission == null)
            {
                return NotFound(new { message = "Submission not found." });
            }

            if (dto.Marks < 0 || dto.Marks > submission.Assignment!.MaxMarks)
            {
                return BadRequest(new { message = $"Marks must be between 0 and maximum assignment marks ({submission.Assignment.MaxMarks})." });
            }

            submission.Marks = dto.Marks;
            submission.TeacherFeedback = dto.TeacherFeedback;
            submission.GradedAt = DateTime.UtcNow;
            submission.GradedById = teacherId;
            submission.Status = !string.IsNullOrEmpty(dto.NewStatus) ? dto.NewStatus : SubmissionStatus.Graded;

            await _context.SaveChangesAsync();

            var updated = await _context.Submissions
                .Include(s => s.Assignment)
                .Include(s => s.Student)
                .Include(s => s.GradedBy)
                .FirstAsync(s => s.Id == id);

            return Ok(MapToDto(updated));
        }

        private static SubmissionDto MapToDto(Submission s)
        {
            return new SubmissionDto
            {
                Id = s.Id,
                AssignmentId = s.AssignmentId,
                AssignmentTitle = s.Assignment?.Title ?? "",
                MaxMarks = s.Assignment?.MaxMarks ?? 100,
                Deadline = s.Assignment?.Deadline ?? DateTime.MinValue,
                StudentId = s.StudentId,
                StudentName = s.Student?.FullName ?? "",
                StudentEmail = s.Student?.Email ?? "",
                ContentText = s.ContentText,
                AttachmentUrl = s.AttachmentUrl,
                SubmittedAt = s.SubmittedAt,
                UpdatedAt = s.UpdatedAt,
                Status = s.Status,
                Marks = s.Marks,
                TeacherFeedback = s.TeacherFeedback,
                GradedAt = s.GradedAt,
                GradedByName = s.GradedBy?.FullName
            };
        }
    }
}
