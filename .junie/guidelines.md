# Project Guidelines - Dyno Test Application

## Project Overview
This is a **Next.js 15.2.4** web application with **React 19** and **TypeScript** for a dyno test system that manages motor performance testing. This web application handles user management, motor registration, test requests, and viewing test results. The desktop application for actual dyno operations is developed separately outside this project.

## Technology Stack

### Core Framework & UI
- **Framework**: Next.js 15.2.4 with App Router
- **UI Library**: React 19 with TypeScript 5
- **Styling**: Tailwind CSS 4.1.12 with shadcn/ui components
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for data visualization and HP/Torque vs RPM graphs
- **Package Manager**: pnpm

### Authentication & Security
- **Authentication**: NextAuth.js v5 (Auth.js) for secure user authentication
- **Authorization**: Role-based access control (Customer, Admin)
- **Session Management**: JWT tokens with secure refresh mechanism
- **Password Security**: bcryptjs for password hashing
- **CSRF Protection**: Built-in CSRF protection for forms
- **Input Validation**: Zod schemas for comprehensive data validation

### Database & Storage
- **Database**: PostgreSQL for production-grade data storage
- **ORM**: Prisma for type-safe database operations
- **Cloud Database**: Supabase for hosted PostgreSQL with real-time features
- **File Storage**: Supabase Storage for motor images and documents
- **Migration**: Prisma migrations for database schema management
- **Backup**: Automated backup strategies with Supabase

### Development & Deployment
- **Containerization**: Docker & Docker Compose for all environments
- **Environment Management**: Docker containers for development, staging, production
- **CI/CD**: GitHub Actions with Docker builds
- **Testing**: Vitest with React Testing Library
- **Code Quality**: ESLint, Prettier, and TypeScript strict mode

### Additional Dependencies
- **Email Service**: Nodemailer with SMTP for notifications
- **PDF Generation**: Puppeteer for test report generation
- **Real-time Updates**: WebSocket support for live test monitoring
- **Date Handling**: date-fns for robust date/time operations
- **HTTP Client**: Axios for external API calls
- **Logging**: Winston for application logging
- **Monitoring**: Error tracking and performance monitoring
- **Caching**: Redis for session storage and caching (via Docker)

## Build & Configuration Instructions

### Prerequisites
- Node.js (see `.nvmrc` for version)
- pnpm package manager
- Docker & Docker Compose for containerized development
- PostgreSQL (or use Supabase for cloud database)

### Setup & Development
```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Lint code
pnpm lint
```

### Important Configuration Notes
- **ESLint & TypeScript errors are ignored during builds** (see `next.config.mjs`)
- **Image optimization is disabled** for easier deployment
- **Path mapping**: Use `@/` for root-level imports (configured in `tsconfig.json`)

## Testing Information

### Test Configuration
The project uses **Vitest** with React Testing Library for component testing:

- **Config**: `vitest.config.ts`
- **Setup**: `test-setup.ts` (configures jest-dom matchers)
- **Test Directory**: `__tests__/` for test files

### Running Tests
```bash
# Run tests in watch mode
pnpm test

# Run tests once
pnpm test:run

# Run tests with UI
pnpm test:ui
```

### Writing Tests
- Use `.test.tsx` or `.test.ts` extensions
- Place tests in `__tests__/` directory
- Import testing utilities from `@testing-library/react`
- Import test functions from `vitest` (describe, it, expect)

Example test structure:
```typescript
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ComponentName } from '@/path/to/component'

describe('ComponentName', () => {
  it('should render correctly', () => {
    render(<ComponentName />)
    expect(screen.getByText('expected text')).toBeInTheDocument()
  })
})
```

## Code Style & Development Guidelines

### Component Architecture
- Use **shadcn/ui** components from `@/components/ui/`
- Follow **App Router** conventions in `/app` directory
- Organize by feature: `/app/dashboard/[role]/` structure

### Key Directories
- `/app` - Next.js app router pages and layouts
- `/components` - Reusable UI components (shadcn/ui)
- `/contexts` - React context providers
- `/hooks` - Custom React hooks
- `/lib` - Utility functions
- `/styles` - Global stylesheets and Tailwind CSS configuration
- `/public` - Static assets (images, icons, etc.)
- `/docs` - Project documentation

### User Roles & Permissions
The application supports 2 user roles:
1. **Customer** - Register, add motors, request tests
2. **Admin** - Manage users and test data

### Business Context
This is a **dyno test management system** for motor performance testing with:
- Real-time data collection (RPM, torque, horsepower)
- Chart visualization of HP & Torque vs RPM
- PDF report generation

## Docker Configuration

### Container Setup
The application uses Docker for consistent development and deployment environments:

```bash
# Development with Docker Compose
docker-compose up -d

# Build production image
docker build -t dyno-test-app .

# Run with environment variables
docker run -p 3000:3000 --env-file .env dyno-test-app
```

### Environment Configuration
- **Development**: Docker Compose with hot reload
- **Production**: Multi-stage Docker build for optimization
- **Database**: PostgreSQL container or Supabase cloud
- **Caching**: Redis container for session storage
- **File Storage**: Supabase Storage or local volume mounts

## Quality Assurance
- **Always run tests** before submitting changes: `pnpm test:run`
- **Build verification**: Run `pnpm build` to ensure production compatibility
- **Linting**: Use `pnpm lint` for code quality checks
- **Component testing**: Test UI components with React Testing Library
- **Form validation**: Ensure Zod schemas are properly tested
