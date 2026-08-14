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
    public class AssignmentsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AssignmentsController(AppDbContext context)
        {
            _context = context;
        }

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        private string GetUserRole() => User.FindFirstValue(ClaimTypes.Role)!;

        [HttpGet]
        public async Task<ActionResult<IEnumerable<AssignmentDto>>> GetAssignments([FromQuery] int? classId, [FromQuery] int? subjectId)
        {
            var userId = GetUserId();
            var userRole = GetUserRole();

            var query = _context.Assignments
                .Include(a => a.Class)
                .Include(a => a.Subject)
                .Include(a => a.Teacher)
                .Include(a => a.Submissions)
                .AsQueryable();

            if (classId.HasValue) query = query.Where(a => a.ClassId == classId.Value);
            if (subjectId.HasValue) query = query.Where(a => a.SubjectId == subjectId.Value);

            if (userRole == UserRoles.Student)
            {
                var student = await _context.Users.FindAsync(userId);
                if (student?.ClassId == null)
                {
                    return Ok(new List<AssignmentDto>());
                }

                // Students only see published assignments for their class
                query = query.Where(a => a.ClassId == student.ClassId && a.IsPublished);
            }
            else if (userRole == UserRoles.Teacher)
            {
                // Teachers see assignments created by them or assigned to their subjects
                query = query.Where(a => a.TeacherId == userId);
            }

            var assignments = await query.OrderByDescending(a => a.CreatedAt).ToListAsync();

            var dtos = assignments.Select(a =>
            {
                SubmissionDto? mySubmission = null;
                if (userRole == UserRoles.Student)
                {
                    var sub = a.Submissions.FirstOrDefault(s => s.StudentId == userId);
                    if (sub != null)
                    {
                        mySubmission = new SubmissionDto
                        {
                            Id = sub.Id,
                            AssignmentId = sub.AssignmentId,
                            ContentText = sub.ContentText,
                            AttachmentUrl = sub.AttachmentUrl,
                            SubmittedAt = sub.SubmittedAt,
                            UpdatedAt = sub.UpdatedAt,
                            Status = sub.Status,
                            Marks = sub.Marks,
                            TeacherFeedback = sub.TeacherFeedback,
                            GradedAt = sub.GradedAt
                        };
                    }
                }

                return new AssignmentDto
                {
                    Id = a.Id,
                    Title = a.Title,
                    Description = a.Description,
                    ClassId = a.ClassId,
                    ClassName = a.Class?.Name ?? "",
                    SubjectId = a.SubjectId,
                    SubjectName = a.Subject?.Name ?? "",
                    TeacherId = a.TeacherId,
                    TeacherName = a.Teacher?.FullName ?? "",
                    Deadline = a.Deadline,
                    MaxMarks = a.MaxMarks,
                    Status = a.Status,
                    IsPublished = a.IsPublished,
                    CreatedAt = a.CreatedAt,
                    SubmissionCount = a.Submissions.Count,
                    MySubmission = mySubmission
                };
            }).ToList();

            return Ok(dtos);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<AssignmentDto>> GetAssignment(int id)
        {
            var userId = GetUserId();
            var userRole = GetUserRole();

            var assignment = await _context.Assignments
                .Include(a => a.Class)
                .Include(a => a.Subject)
                .Include(a => a.Teacher)
                .Include(a => a.Submissions)
                .FirstOrDefaultAsync(a => a.Id == id);

            if (assignment == null)
            {
                return NotFound();
            }

            if (userRole == UserRoles.Student)
            {
                var student = await _context.Users.FindAsync(userId);
                if (assignment.ClassId != student?.ClassId || !assignment.IsPublished)
                {
                    return Forbid();
                }
            }

            SubmissionDto? mySubmission = null;
            if (userRole == UserRoles.Student)
            {
                var sub = assignment.Submissions.FirstOrDefault(s => s.StudentId == userId);
                if (sub != null)
                {
                    mySubmission = new SubmissionDto
                    {
                        Id = sub.Id,
                        AssignmentId = sub.AssignmentId,
                        ContentText = sub.ContentText,
                        AttachmentUrl = sub.AttachmentUrl,
                        SubmittedAt = sub.SubmittedAt,
                        UpdatedAt = sub.UpdatedAt,
                        Status = sub.Status,
                        Marks = sub.Marks,
                        TeacherFeedback = sub.TeacherFeedback,
                        GradedAt = sub.GradedAt
                    };
                }
            }

            return Ok(new AssignmentDto
            {
                Id = assignment.Id,
                Title = assignment.Title,
                Description = assignment.Description,
                ClassId = assignment.ClassId,
                ClassName = assignment.Class?.Name ?? "",
                SubjectId = assignment.SubjectId,
                SubjectName = assignment.Subject?.Name ?? "",
                TeacherId = assignment.TeacherId,
                TeacherName = assignment.Teacher?.FullName ?? "",
                Deadline = assignment.Deadline,
                MaxMarks = assignment.MaxMarks,
                Status = assignment.Status,
                IsPublished = assignment.IsPublished,
                CreatedAt = assignment.CreatedAt,
                SubmissionCount = assignment.Submissions.Count,
                MySubmission = mySubmission
            });
        }

        [Authorize(Roles = $"{UserRoles.Teacher},{UserRoles.Admin}")]
        [HttpPost]
        public async Task<ActionResult<AssignmentDto>> CreateAssignment([FromBody] CreateAssignmentDto dto)
        {
            var userId = GetUserId();

            var classExists = await _context.Classes.AnyAsync(c => c.Id == dto.ClassId);
            var subjectExists = await _context.Subjects.AnyAsync(s => s.Id == dto.SubjectId);

            if (!classExists || !subjectExists)
            {
                return BadRequest(new { message = "Invalid Class or Subject specified." });
            }

            var assignment = new Assignment
            {
                Title = dto.Title,
                Description = dto.Description,
                ClassId = dto.ClassId,
                SubjectId = dto.SubjectId,
                TeacherId = userId,
                Deadline = dto.Deadline,
                MaxMarks = dto.MaxMarks,
                IsPublished = dto.IsPublished,
                Status = dto.IsPublished ? AssignmentStatus.Published : AssignmentStatus.Draft,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Assignments.Add(assignment);
            await _context.SaveChangesAsync();

            var created = await _context.Assignments
                .Include(a => a.Class)
                .Include(a => a.Subject)
                .Include(a => a.Teacher)
                .FirstAsync(a => a.Id == assignment.Id);

            return CreatedAtAction(nameof(GetAssignment), new { id = assignment.Id }, new AssignmentDto
            {
                Id = created.Id,
                Title = created.Title,
                Description = created.Description,
                ClassId = created.ClassId,
                ClassName = created.Class?.Name ?? "",
                SubjectId = created.SubjectId,
                SubjectName = created.Subject?.Name ?? "",
                TeacherId = created.TeacherId,
                TeacherName = created.Teacher?.FullName ?? "",
                Deadline = created.Deadline,
                MaxMarks = created.MaxMarks,
                Status = created.Status,
                IsPublished = created.IsPublished,
                CreatedAt = created.CreatedAt,
                SubmissionCount = 0
            });
        }

        [Authorize(Roles = $"{UserRoles.Teacher},{UserRoles.Admin}")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateAssignment(int id, [FromBody] UpdateAssignmentDto dto)
        {
            var userId = GetUserId();
            var role = GetUserRole();

            var assignment = await _context.Assignments.FindAsync(id);
            if (assignment == null)
            {
                return NotFound();
            }

            if (role != UserRoles.Admin && assignment.TeacherId != userId)
            {
                return Forbid();
            }

            assignment.Title = dto.Title;
            assignment.Description = dto.Description;
            assignment.Deadline = dto.Deadline;
            assignment.MaxMarks = dto.MaxMarks;
            assignment.IsPublished = dto.IsPublished;
            assignment.Status = dto.IsPublished ? AssignmentStatus.Published : AssignmentStatus.Draft;
            assignment.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [Authorize(Roles = $"{UserRoles.Teacher},{UserRoles.Admin}")]
        [HttpPatch("{id}/publish")]
        public async Task<IActionResult> TogglePublishStatus(int id, [FromQuery] bool publish = true)
        {
            var userId = GetUserId();
            var role = GetUserRole();

            var assignment = await _context.Assignments.FindAsync(id);
            if (assignment == null)
            {
                return NotFound();
            }

            if (role != UserRoles.Admin && assignment.TeacherId != userId)
            {
                return Forbid();
            }

            assignment.IsPublished = publish;
            assignment.Status = publish ? AssignmentStatus.Published : AssignmentStatus.Draft;
            assignment.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { message = $"Assignment status updated to {(publish ? "Published" : "Draft")}" });
        }

        [Authorize(Roles = $"{UserRoles.Teacher},{UserRoles.Admin}")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAssignment(int id)
        {
            var userId = GetUserId();
            var role = GetUserRole();

            var assignment = await _context.Assignments.FindAsync(id);
            if (assignment == null)
            {
                return NotFound();
            }

            if (role != UserRoles.Admin && assignment.TeacherId != userId)
            {
                return Forbid();
            }

            _context.Assignments.Remove(assignment);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
