# Assignment & Submission Management System

A full-stack, role-based school/college management application evaluated for software engineering recruitment. Built with an **ASP.NET Core Web API (C# .NET 10)** backend, **Entity Framework Core**, **xUnit** unit tests, and a modern **Next.js (React + TypeScript)** responsive frontend.

---

## 🎯 Fulfillment of Required Skills

| Required Skill | Project Implementation & Proof in Codebase |
| :--- | :--- |
| **Strong C# & Object-Oriented Programming** | Clean domain modeling (`User`, `Class`, `Subject`, `Assignment`, `Submission`), encapsulation, interfaces (`IPasswordHasher`, `IJwtService`), and dependency injection in ASP.NET Core. |
| **ASP.NET Core Web API & RESTful API** | RESTful controller API architecture (`AuthController`, `UsersController`, `ClassesController`, `SubjectsController`, `AssignmentsController`, `SubmissionsController`) using standard HTTP verbs, DTO validation attributes, and HTTP status codes (`200`, `201`, `204`, `400`, `401`, `403`, `404`). |
| **Next.js, React & TypeScript** | Built with Next.js App Router (`src/app/`), React 19 Client/Server state management, hooks (`useState`, `useEffect`, `useContext`, `useSearchParams`), and strict TypeScript interfaces (`src/types/index.ts`). |
| **HTML, CSS & Responsive Web Design** | Responsive UI with clean light-mode theme (`#ffffff` background & `#111827` text), semantic HTML5, and desktop/tablet/mobile grid/flex layouts. |
| **SQL, Database Design & LINQ** | Relational schema design with foreign key constraints, indexes, 1-to-N, and N-to-N relationships. Complex LINQ queries (`.Where()`, `.Include()`, `.ThenInclude()`, `.Select()`, `.OrderByDescending()`, `.FirstOrDefaultAsync()`, `.CountAsync()`). Standalone SQL script provided at [`backend/database_setup.sql`](file:///c:/Users/Shanto/OneDrive/Desktop/assignment%20management/backend/database_setup.sql). |
| **Entity Framework Core (ORM)** | `AppDbContext` mapping with Fluent API (`OnModelCreating`), EF Core SQLite out-of-the-box provider, `EnsureCreated()`, and `DbSeeder` data populator. |
| **Git & Version Control Practices** | Organized directory structure with `.gitignore` files for `.NET` and `Node.js` build artifacts. |
| **Unit Testing with xUnit** | `AssignmentManagement.Tests` test project using `xUnit` test runner and `EF Core InMemory` provider, covering draft filtering, submission deadlines, late tagging, and max marks grading constraints (**6/6 tests passing**). |
| **Mocking Tools (Moq & InMemory)** | Used `Microsoft.EntityFrameworkCore.InMemory` and `Moq` for isolated test context setup and service assertions. |
| **Frontend & Backend API Integration** | Centralized Axios client (`src/lib/api.ts`) with request interceptors for automatic JWT Bearer token headers, response error handling (401 redirects), and full asynchronous API CRUD integration. |
| **Problem-Solving & Debugging** | Input validation safeguards, role boundary checks (Admin/Teacher/Student access control), and automatic startup database seeder. |

---

## 🌟 Overview & Key Features

The system manages classroom workflows across three primary roles with full Role-Based Access Control (RBAC):

### 1. 🛡️ Admin Persona
- **User Management**: Create, view, filter, and delete accounts for Teachers, Students, and Administrators.
- **Course & Class Management**: Setup grade levels, class sections, and course cohorts.
- **Subject & Teacher Allocation**: Create subjects (e.g. Mathematics, CS) and assign primary teachers to class subjects.
- **Global Overview**: System-wide audit metrics for assignments, student enrollment, and submission counts.

### 2. 👨‍🏫 Teacher Persona
- **Assignment Management**: Author assignments with title, instructions, target class, subject, deadline, and maximum marks.
- **Draft & Publishing Controls**: Keep assignments in **Draft** status during preparation or **Publish** them to students.
- **Submission Review & Grading**: Inspect student text answers and project repository links, award numerical marks (validated against max marks), set submission status (*Graded*, *Needs Revision*), and provide qualitative feedback comments.

### 3. 🎓 Student Persona
- **Class Timeline**: View published assignments assigned specifically to the student's enrolled class.
- **Interactive Submission**: Submit solutions with text descriptions and external links (GitHub repo, Google Drive, live demo).
- **Submission Modifications**: Edit and update submitted solutions prior to the assignment deadline.
- **Grades & Feedback Viewer**: Inspect numerical marks awarded, teacher comments, and submission status badges (*Submitted*, *Graded*, *Late*).

---

## 🔑 Demo Login Credentials

The application includes an interactive **1-Click Quick Demo Persona Switcher** on the login page for evaluator convenience.

| Role | Email | Password | Persona Description |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@school.com` | `Admin123!` | System Administrator |
| **Teacher** | `teacher@school.com` | `Teacher123!` | Mr. Rafiqul Islam (Teacher) |
| **Student** | `student@school.com` | `Student123!` | Tanvir Ahmed (Class 10 Student) |

> 💡 **Automatic Database Seeding**: On backend API startup, EF Core automatically creates the database schema and populates all sample classes, subjects, demo users, published assignments, and student submissions.

---

## 🛠️ Technology Stack

- **Backend API**: C#, ASP.NET Core Web API (.NET 10), Entity Framework Core
- **Database**: SQLite (Zero-config out-of-the-box local setup) / PostgreSQL support via Connection String
- **Authentication**: JWT Bearer Tokens, SHA-256 Password Hashing, Claims-based Authorization
- **Documentation**: Swagger / OpenAPI with interactive Bearer token authorization
- **Testing**: xUnit, EF Core InMemory Provider, Moq
- **Frontend**: Next.js 15+ (App Router), React 19, TypeScript, Axios, Lucide React
- **Styling**: Responsive HTML5 & CSS with clean light theme (`#ffffff` background and `#111827` text)

---

## 📁 Repository Structure

```
assignment-management/
├── backend/
│   ├── AssignmentManagement.Api/         # ASP.NET Core Web API Project
│   │   ├── Controllers/                  # Auth, Users, Classes, Subjects, Assignments, Submissions, Dashboard
│   │   ├── Data/                         # AppDbContext & DbSeeder
│   │   ├── Dtos/                         # Request/Response Data Contracts
│   │   ├── Models/                       # Domain Entities (User, Class, Subject, Assignment, Submission)
│   │   ├── Services/                     # PasswordHasher & JwtService
│   │   └── Program.cs                    # Application Entrypoint & DI Configuration
│   ├── AssignmentManagement.Tests/       # xUnit Unit Testing Suite
│   │   ├── AssignmentServiceTests.cs     # Draft/Publish & Deadline Business Rules Tests
│   │   └── SubmissionServiceTests.cs     # Submission, Late Flagging, & Grading Constraint Tests
│   └── database_setup.sql                # Standalone SQL Schema & Seed Data Script
├── frontend/                             # Next.js React TypeScript Application
│   ├── src/
│   │   ├── app/                          # App Router (Dashboard, Login, Assignments, Submissions, Admin)
│   │   ├── components/                   # Navbar, Sidebar, StatCards, AssignmentCard, Modals
│   │   ├── context/                      # AuthContext & JWT State
│   │   ├── lib/                          # Axios API Client
│   │   └── types/                        # TypeScript Interfaces
├── .env.example                          # Environment Variables Template
└── README.md                             # Documentation & Setup Guide
```

---

## 🚀 Quick Setup & Local Execution Guide

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js (v18+) & npm](https://nodejs.org/)

---

### Step 1: Running the Backend Web API

1. Open terminal in the project directory:
   ```bash
   cd backend/AssignmentManagement.Api
   dotnet run
   ```
2. The API will start on `http://localhost:5270` (or `http://localhost:5000`).
3. **Interactive Swagger Documentation**: Access `http://localhost:5270/swagger` in your browser to inspect endpoints and test API calls.

---

### Step 2: Running the Backend Unit Tests

1. Open terminal in `backend/AssignmentManagement.Tests`:
   ```bash
   cd backend/AssignmentManagement.Tests
   ```
2. Execute all xUnit tests:
   ```bash
   dotnet test
   ```
   *Expects 6/6 unit tests passing covering assignment draft filtering, submission deadlines, late flagging, and max marks constraints.*

---

### Step 3: Running the Next.js Frontend

1. Open a new terminal in the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies (if not already installed):
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.
5. Use the **1-Click Quick Demo Switcher** bar at the top of the screen to toggle between **Admin**, **Teacher**, and **Student** personas.

---

## 🗄️ Database Configuration & Seeding

- **Zero-Config Setup**: On backend launch, EF Core executes `context.Database.EnsureCreated()` and `DbSeeder.SeedData()` automatically.
- **SQL Backup File**: A standalone SQL file is provided at [`backend/database_setup.sql`](file:///c:/Users/Shanto/OneDrive/Desktop/assignment%20management/backend/database_setup.sql) for evaluators who wish to inspect or run standard SQL directly.
- **Switching to PostgreSQL**: Update `ConnectionStrings:DefaultConnection` in `backend/AssignmentManagement.Api/appsettings.json` to point to a PostgreSQL instance and install `Npgsql.EntityFrameworkCore.PostgreSQL`.

---

## 💡 Assumptions & Design Decisions

1. **Submission Window Rules**: Students can update their submission text/links multiple times before the deadline. Once the deadline passes, submissions are flagged as *Late* and can no longer be edited by students.
2. **Draft vs Published**: Teachers can keep assignments in *Draft* state while preparing instructions. Students only see *Published* assignments for their specific class cohort.
3. **Grading Safeguards**: Teachers cannot assign negative marks or numerical marks greater than the assignment's defined `MaxMarks`.

---

## 📝 License & Evaluation Notice
Created for the Assistant Software Engineer Recruitment Project © OnnoRokom Projukti Limited.
