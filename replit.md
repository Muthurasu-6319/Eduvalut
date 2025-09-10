# Overview

Smart Student Hub is a full-stack student management platform built with React, Express, TypeScript, and PostgreSQL. The application provides comprehensive student information management including profile management, certificate tracking, academic performance analytics, portfolio generation, and AI-powered chatbot assistance. The system supports multiple user roles (student, faculty, admin) with role-based access control and features real-time data visualization, automated resume generation, and public portfolio sharing.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite for fast development and building
- **UI Library**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query for server state management and React Context for authentication state
- **Routing**: Wouter for lightweight client-side routing
- **Charts**: Chart.js for data visualization of student performance metrics
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **File Upload**: Multer middleware for certificate file handling
- **API Design**: RESTful API with role-based middleware protection

## Database Design
- **Database**: PostgreSQL with Neon serverless deployment
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Key Tables**:
  - Users (authentication and roles)
  - Students (profile and academic data)
  - Certificates (document management with approval workflow)
  - Marks (academic performance tracking)
  - Attendance Records (attendance tracking)
  - Chat Messages (AI chatbot history)
- **Relationships**: Proper foreign key relationships with cascade operations
- **Enums**: Type-safe enums for roles, departments, years, and certificate status

## Authentication & Authorization
- **Strategy**: JWT tokens with role-based access control (student, faculty, admin)
- **Security**: Password hashing with bcrypt, token verification middleware
- **Session Management**: Client-side token storage with automatic refresh
- **Protected Routes**: Route-level and component-level authentication guards

## File Management
- **Upload Strategy**: Local file storage with organized directory structure
- **File Types**: Support for images (JPG, PNG) and PDF documents
- **Validation**: File type and size validation (5MB limit)
- **Organization**: Structured file paths with unique naming conventions

## PDF Generation
- **Library**: Puppeteer for server-side PDF generation
- **Use Cases**: Automated student resume generation and administrative reports
- **Templates**: HTML-based templates with dynamic data injection

## Real-time Features
- **Charts**: Dynamic data visualization for attendance and marks
- **Updates**: Real-time data updates using TanStack Query invalidation
- **Notifications**: Toast-based user feedback system

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **WebSocket Support**: Real-time database connections via WebSocket constructor

## AI Integration
- **OpenAI API**: GPT-5 model integration for intelligent chatbot responses
- **Context Awareness**: Student-specific context injection for personalized assistance
- **Error Handling**: Graceful fallback for API failures

## Email Services
- **Nodemailer**: SMTP email delivery for certificate approval notifications
- **Gmail Integration**: Configured for Gmail SMTP with app-specific passwords
- **Templates**: HTML email templates for professional communication

## Development Tools
- **Vite**: Fast development server with HMR and optimized production builds
- **Replit Integration**: Runtime error overlay and cartographer for development
- **TypeScript**: Full type safety across frontend and backend
- **Tailwind CSS**: Utility-first CSS framework with custom design system

## UI Component Library
- **Radix UI**: Accessible, unstyled UI primitives
- **shadcn/ui**: Pre-built component library with consistent theming
- **Lucide Icons**: Comprehensive icon set for interface elements

## Validation & Forms
- **Zod**: Runtime type validation for API inputs and form data
- **React Hook Form**: Performant form handling with validation integration
- **Type Safety**: Shared schema definitions between client and server