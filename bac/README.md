# SLSU Student Portal API

A robust, scalable backend for the Southern Luzon State University (SLSU) Student Portal, built with Express.js, TypeScript, and MongoDB. This API serves as the core infrastructure for managing student records, faculty information, academic courses, grading, and campus communication.

## 🚀 Features

- **TypeScript**: Fully typed codebase for reliability and maintainability.
- **Express.js**: High-performance "serverless-ready" web API framework.
- **MongoDB & Mongoose**: Flexible document-based data modeling for complex academic relationships.
- **🔐 Comprehensive Auth & Security**:
  - **JWT Authentication**: Secure, stateless user sessions.
  - **Role-Based Access Control (RBAC)**: Fine-grained permissions for `admin`, `registrar`, `faculty`, `student`, and `department_head`.
  - **Security Best Practices**: `helmet`, `mongo-sanitize`, `rate-limiting`, and `cors` enabled.
- **☁️ Modern Integration**:
  - **Cloudinary**: Handling profile photos and document uploads.
  - **Vercel Ready**: Configured for seamless serverless deployment.
- **📝 Documentation**:
  - **Swagger UI**: Interactive API testing playground available at `/api-docs`.
  - **API Navigation**: Root endpoint `/api` provides a directory of available resources.

## 🏛️ Core Modules

The API implements a comprehensive schema representing the university ecosystem:

- **User Management**: Centralized `User` table linked to specific profiles.
- **Profiles**: specialized `Student` and `Faculty` records.
- **Academic Setup**: `Courses` (Subjects), `Schedules`, and `Enrollments`.
- **Grading System**: `Grades` management with semester/academic year tracking.
- **Assignments**: `Assignments` and `Submissions` workflow.
- **Communication**: Internal `Messages` and campus-wide `Announcements`.
- **Support**: `SupportTickets` and `CourseFeedback` systems.
- **Logging**: `ActivityLogs` for auditing system actions.

## 📂 Project Structure

```bash
src/
├── api/                        # Vercel Serverless Entry Point
├── config/                     # Environment, Database, Swagger setup
├── controllers/                # Request Handlers
│   ├── auth.controller.ts
│   ├── user.controller.ts
│   └── handlerFactory.ts       # Generic CRUD Controller
├── middleware/                 # Security & Validation
├── models/                     # Mongoose Schemas
│   ├── activity_log.model.ts
│   ├── assignment.model.ts
│   ├── communication.model.ts
│   ├── course.model.ts
│   ├── enrollment.model.ts
│   ├── faculty.model.ts
│   ├── grade.model.ts
│   ├── role.model.ts
│   ├── schedule.model.ts
│   ├── student.model.ts
│   ├── support.model.ts
│   └── user.model.ts
├── routes/                     # API Route Definitions
│   ├── activity_log.routes.ts
│   ├── announcement.routes.ts
│   ├── assignment.routes.ts
│   ├── auth.routes.ts
│   ├── course.routes.ts
│   ├── course_feedback.routes.ts
│   ├── enrollment.routes.ts
│   ├── faculty.routes.ts
│   ├── grade.routes.ts
│   ├── message.routes.ts
│   ├── schedule.routes.ts
│   ├── student.routes.ts
│   ├── submission.routes.ts
│   ├── support_ticket.routes.ts
│   ├── user.routes.ts
│   └── user_role.routes.ts
├── scripts/                    # Utilities (Seeding, Testing)
├── services/                   # External Services (Cloudinary)
├── utils/                      # Shared Utilities (Logger, AppError)
├── app.ts                      # App Configuration
└── server.ts                   # Server Entry Point
```

## 🛠️ Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB (Atlas or Local)
- Cloudinary Account (for media uploads)

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd slsup-api
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the root directory:
   ```env
   NODE_ENV=development
   PORT=3000
   MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/cluster
   JWT_SECRET=your-jwt-secret
   JWT_EXPIRES_IN=90d
   CORS_ORIGIN=*
   
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_key
   CLOUDINARY_API_SECRET=your_secret
   ```

### Running the Application

- **Development**:
  ```bash
  npm run dev
  ```

- **Production / Build**:
  ```bash
  npm run build
  npm start
  ```

## 📚 API Documentation

Once the server is running, visit:
**`http://localhost:3000/api-docs`**

For a JSON list of all endpoints, you can also visit:
**`http://localhost:3000/api`**

## � Key Endpoints

### Authentication
- `POST /api/v1/auth/login` - Authenticate and receive JWT
- `POST /api/v1/user-roles` - Assign roles (Admin).

### Academic
- `GET /api/v1/students` - List students
- `GET /api/v1/courses` - List courses
- `POST /api/v1/enrollments` - Enroll a student
- `PATCH /api/v1/grades/:id` - Update student grade

### Communication
- `GET /api/v1/announcements` - View campus announcements
- `POST /api/v1/messages` - Send internal message

*(See Swagger UI for the full list of 15+ resources)*

## 👤 Author

**jon-carlo**
