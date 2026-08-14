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
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DashboardController(AppDbContext context)
        {
            _context = context;
        }

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        private string GetUserRole() => User.FindFirstValue(ClaimTypes.Role)!;

        [HttpGet("stats")]
        public async Task<ActionResult<DashboardStatsDto>> GetStats()
        {
            var userId = GetUserId();
            var role = GetUserRole();

            var totalUsers = await _context.Users.CountAsync();
            var totalTeachers = await _context.Users.CountAsync(u => u.Role == UserRoles.Teacher);
            var totalStudents = await _context.Users.CountAsync(u => u.Role == UserRoles.Student);
            var totalClasses = await _context.Classes.CountAsync();
            var totalSubjects = await _context.Subjects.CountAsync();

            int totalAssignments = 0;
            int totalSubmissions = 0;
            int pendingSubmissions = 0;

            if (role == UserRoles.Admin)
            {
                totalAssignments = await _context.Assignments.CountAsync();
                totalSubmissions = await _context.Submissions.CountAsync();
                pendingSubmissions = await _context.Submissions.CountAsync(s => s.Status == SubmissionStatus.Submitted);
            }
            else if (role == UserRoles.Teacher)
            {
                var myAssignmentsQuery = _context.Assignments.Where(a => a.TeacherId == userId);
                totalAssignments = await myAssignmentsQuery.CountAsync();

                var myAssignmentIds = await myAssignmentsQuery.Select(a => a.Id).ToListAsync();
                totalSubmissions = await _context.Submissions.CountAsync(s => myAssignmentIds.Contains(s.AssignmentId));
                pendingSubmissions = await _context.Submissions.CountAsync(s => myAssignmentIds.Contains(s.AssignmentId) && s.Status == SubmissionStatus.Submitted);
            }
            else if (role == UserRoles.Student)
            {
                var student = await _context.Users.FindAsync(userId);
                if (student?.ClassId != null)
                {
                    totalAssignments = await _context.Assignments.CountAsync(a => a.ClassId == student.ClassId && a.IsPublished);
                }
                totalSubmissions = await _context.Submissions.CountAsync(s => s.StudentId == userId);
                pendingSubmissions = await _context.Submissions.CountAsync(s => s.StudentId == userId && s.Status == SubmissionStatus.Submitted);
            }

            return Ok(new DashboardStatsDto
            {
                TotalUsers = totalUsers,
                TotalTeachers = totalTeachers,
                TotalStudents = totalStudents,
                TotalClasses = totalClasses,
                TotalSubjects = totalSubjects,
                TotalAssignments = totalAssignments,
                TotalSubmissions = totalSubmissions,
                PendingSubmissionsToGrade = pendingSubmissions
            });
        }
    }
}
