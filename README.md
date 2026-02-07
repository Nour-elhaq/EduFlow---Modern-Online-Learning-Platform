# EduFlow - Online Learning Platform

EduFlow is a full-stack online learning platform that enables instructors to create and manage courses while providing students with a seamless learning experience. The platform includes comprehensive course management, video streaming, progress tracking, and a complete payment workflow for manual bank transfers.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Admin Panel](#admin-panel)
- [Payment System](#payment-system)
- [Screenshots](#screenshots)
- [License](#license)

---

## Features

### For Students

- **User Registration and Authentication**: Secure signup and login with JWT-based authentication
- **Course Browsing**: Browse available courses with category filtering and search functionality
- **Course Details**: View course descriptions, introduction videos, lesson lists, and pricing
- **Video Player**: Stream course videos with resume playback from where you left off
- **Progress Tracking**: Track lesson completion and overall course progress
- **Dashboard**: Personal dashboard showing enrolled courses with progress statistics
- **Payment Requests**: Submit payment proof for manual bank transfer purchases

### For Administrators

- **Course Management**: Create, edit, and delete courses with custom thumbnails and intro videos
- **Lesson Management**: Upload video lessons with ordering and free preview options
- **User Management**: View and manage all registered users
- **Access Control**: Grant, revoke, pause, or lock course access for individual students
- **Payment Review**: Review payment requests with uploaded receipts and approve or reject them
- **Analytics Dashboard**: Track student activity, identify inactive users, and view individual progress
- **Custom Pages**: Create and manage custom site pages like About, Contact, or Terms of Service
- **Quiz System**: Create quizzes for lessons with multiple choice questions

### Platform Features

- **Responsive Design**: Mobile-friendly interface that works across all devices
- **Dark Mode Support**: Modern UI with CSS custom properties for theming
- **Video Protection**: Secure video streaming with token-based access
- **Real-time Progress**: Automatic saving of video playback position

---

## Tech Stack

### Backend

- **Runtime**: Node.js with Express.js
- **Database**: SQLite with Prisma ORM
- **Authentication**: JSON Web Tokens (JWT) with bcrypt password hashing
- **File Uploads**: Multer for handling video and image uploads
- **Video Streaming**: Custom streaming implementation with range request support

### Frontend

- **Framework**: React 18 with React Router v6
- **Build Tool**: Vite for fast development and optimized builds
- **HTTP Client**: Axios for API requests
- **Styling**: Vanilla CSS with CSS custom properties for theming
- **Rich Text**: Quill.js for course and page content editing

---

## Project Structure

```
learning/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma       # Database schema
│   ├── src/
│   │   ├── controllers/        # Route handlers
│   │   ├── middleware/         # Auth and other middleware
│   │   ├── routes/             # API route definitions
│   │   └── utils/              # Database and helper utilities
│   ├── uploads/
│   │   ├── thumbnails/         # Course thumbnail images
│   │   └── videos/             # Lesson video files
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/         # Reusable React components
    │   ├── context/            # React context for auth state
    │   ├── pages/              # Page components
    │   │   └── admin/          # Admin-specific pages
    │   └── styles/             # Global CSS styles
    └── package.json
```

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn package manager

### Installation



1. Install backend dependencies:
```bash
cd backend
npm install
```

2. Set up the database:
```bash
npx prisma migrate dev
```

3. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

### Running the Application

1. Start the backend server:
```bash
cd backend
npm run dev
```
The backend runs on http://localhost:5000

2. Start the frontend development server:
```bash
cd frontend
npm run dev
```
The frontend runs on http://localhost:5173

### Creating an Admin User

By default, the first user registered will be a regular student. To create an admin user, you can either:

1. Manually update the database to set `isAdmin = true` and `role = 'admin'` for a user
2. Or use a database management tool to update the user record after registration

---

## Environment Variables

Create a `.env` file in the backend directory:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key-here"
PORT=5000
```

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and receive JWT token
- `GET /api/auth/me` - Get current user profile

### Courses
- `GET /api/courses` - Get all published courses
- `GET /api/courses/:id` - Get course details with lessons
- `POST /api/courses` - Create a new course (admin)
- `PUT /api/courses/:id` - Update course (admin)
- `DELETE /api/courses/:id` - Delete course (admin)

### Progress
- `GET /api/progress/course/:courseId` - Get user progress for a course
- `POST /api/progress/:lessonId` - Update lesson progress

### Payments
- `POST /api/payments/request` - Submit payment request
- `GET /api/payments/my-requests` - Get user's payment requests
- `GET /api/payments/all` - Get all payment requests (admin)
- `POST /api/payments/:id/approve` - Approve payment request (admin)
- `POST /api/payments/:id/reject` - Reject payment request (admin)

### Access Control
- `POST /api/admin/access/grant` - Grant course access (admin)
- `PUT /api/admin/access/:id` - Update access status (admin)
- `DELETE /api/admin/access/:id` - Revoke access (admin)
- `GET /api/admin/access/check/:courseId` - Check if user has access

### Analytics
- `GET /api/admin/analytics/students` - Get all student analytics (admin)
- `GET /api/admin/analytics/student/:id` - Get individual student details (admin)

---

## Admin Panel

The admin panel provides a centralized interface for managing the entire platform:

### Course Management
Create and edit courses with rich text descriptions, custom CSS styling, category assignment, pricing, and thumbnail images. Each course can have an optional introduction video that is freely viewable.

### Lesson Management
Upload video lessons to courses with custom ordering. Mark lessons as free previews to allow users to sample content before purchasing. The system handles video uploads and streaming automatically.

### User Management
View all registered users with their roles, registration dates, and activity status. Administrators can monitor user engagement across the platform.

### Access Control
Manually grant or revoke course access for specific students. This is useful for free enrollments, promotional access, or handling refunds. Access can be paused or locked without being fully revoked.

### Payment Requests
Review payment submissions from students who have made bank transfers. Each request includes the transaction reference, amount, notes, and an uploaded receipt image. Approve to automatically grant access or reject with a reason.

### Analytics
Monitor student engagement with filtering by activity level. View which students are active, moderately active, inactive, or have never logged in. Drill down into individual student profiles to see their course progress.

---

## Payment System

EduFlow uses a manual payment verification system designed for bank transfers:

### Student Flow
1. Student views a course and clicks "Buy Now"
2. Bank account details are displayed for transfer
3. After making the transfer, student submits a payment request with:
   - Transaction reference number
   - Optional notes
   - Screenshot of payment receipt (required)
4. Student waits for admin approval

### Admin Flow
1. Admin receives notification of pending payment requests
2. Admin reviews the request including the receipt image
3. Admin can click the image to view it in full size
4. Admin approves (access is automatically granted) or rejects with a reason

### Bank Details Configuration
Update the bank details in `frontend/src/pages/BuyCourse.jsx` with your actual bank information:
- Bank name
- Account name
- Account number
- IBAN
- SWIFT/BIC code

---

## Database Schema

The application uses the following main models:

- **User**: Stores user accounts with authentication and role information
- **Course**: Contains course metadata including title, description, price, and media
- **Lesson**: Individual lessons belonging to courses with video content
- **Module**: Optional grouping for lessons within a course
- **Progress**: Tracks user progress through lessons
- **CourseAccess**: Manages which users have access to which courses
- **PaymentRequest**: Stores payment submissions awaiting approval
- **Quiz**: Quizzes that can be attached to lessons
- **QuizQuestion**: Individual questions within quizzes
- **QuizAttempt**: Records of user quiz submissions
- **Announcement**: Platform or course-specific announcements
- **Page**: Custom content pages for the site

---

## Contributing

Contributions are welcome. Please feel free to submit a Pull Request.

---

## License

This project is licensed under the MIT License.
