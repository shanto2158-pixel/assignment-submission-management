using System.Collections.Generic;
using System.Linq;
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
    public class SubjectsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public SubjectsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<SubjectDto>>> GetSubjects([FromQuery] int? classId)
        {
            var query = _context.Subjects
                .Include(s => s.Class)
                .Include(s => s.TeacherAssignments)
                    .ThenInclude(ta => ta.Teacher)
                .AsQueryable();

            if (classId.HasValue)
            {
                query = query.Where(s => s.ClassId == classId.Value);
            }

            var subjects = await query.Select(s => new SubjectDto
            {
                Id = s.Id,
                Name = s.Name,
                Code = s.Code,
                ClassId = s.ClassId,
                ClassName = s.Class != null ? s.Class.Name : string.Empty,
                TeacherName = s.TeacherAssignments.Select(ta => ta.Teacher!.FullName).FirstOrDefault(),
                TeacherId = s.TeacherAssignments.Select(ta => ta.TeacherId).FirstOrDefault()
            }).ToListAsync();

            return Ok(subjects);
        }

        [Authorize(Roles = UserRoles.Admin)]
        [HttpPost]
        public async Task<ActionResult<SubjectDto>> CreateSubject([FromBody] CreateSubjectDto dto)
        {
            var classExists = await _context.Classes.AnyAsync(c => c.Id == dto.ClassId);
            if (!classExists)
            {
                return BadRequest(new { message = "Invalid Class ID" });
            }

            var subject = new Subject
            {
                Name = dto.Name,
                Code = dto.Code,
                ClassId = dto.ClassId
            };

            _context.Subjects.Add(subject);
            await _context.SaveChangesAsync();

            var created = await _context.Subjects.Include(s => s.Class).FirstAsync(s => s.Id == subject.Id);

            return CreatedAtAction(nameof(GetSubjects), new { id = subject.Id }, new SubjectDto
            {
                Id = created.Id,
                Name = created.Name,
                Code = created.Code,
                ClassId = created.ClassId,
                ClassName = created.Class?.Name ?? ""
            });
        }

        [Authorize(Roles = UserRoles.Admin)]
        [HttpPost("assign-teacher")]
        public async Task<IActionResult> AssignTeacher([FromBody] AssignTeacherDto dto)
        {
            var teacher = await _context.Users.FirstOrDefaultAsync(u => u.Id == dto.TeacherId && u.Role == UserRoles.Teacher);
            if (teacher == null)
            {
                return BadRequest(new { message = "Target user is not a valid Teacher." });
            }

            var subject = await _context.Subjects.FindAsync(dto.SubjectId);
            if (subject == null)
            {
                return BadRequest(new { message = "Subject not found." });
            }

            // Remove existing assignments for subject
            var existing = _context.TeacherAssignments.Where(ta => ta.SubjectId == dto.SubjectId);
            _context.TeacherAssignments.RemoveRange(existing);

            var newAssignment = new TeacherAssignment
            {
                TeacherId = dto.TeacherId,
                SubjectId = dto.SubjectId,
                ClassId = dto.ClassId
            };

            _context.TeacherAssignments.Add(newAssignment);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Teacher successfully assigned to subject." });
        }

        [Authorize(Roles = UserRoles.Admin)]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSubject(int id)
        {
            var subject = await _context.Subjects.FindAsync(id);
            if (subject == null)
            {
                return NotFound();
            }

            _context.Subjects.Remove(subject);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
