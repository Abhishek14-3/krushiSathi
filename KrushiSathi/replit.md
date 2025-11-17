# Krushi Sathi - Agriculture Marketplace Platform

## Overview
Krushi Sathi is a comprehensive 3-sided marketplace connecting farmers, equipment sellers, and laborers in the agriculture sector. Built with modern web technologies and mobile-first design principles.

## Project Structure
```
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components (farmer, seller, laborer)
│   │   ├── lib/           # Utilities (auth, queryClient)
│   │   └── App.tsx        # Main app with routing
├── server/                # Express backend
│   ├── db.ts             # Database connection
│   ├── auth.ts           # JWT authentication
│   ├── storage.ts        # Database operations
│   ├── routes.ts         # API endpoints
│   └── seed.ts           # Database seeding
└── shared/               # Shared types and schemas
    └── schema.ts         # Database schema with Drizzle ORM
```

## Technology Stack
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (Neon)
- **Authentication**: JWT with bcrypt
- **Type Safety**: TypeScript + Zod validation
- **State Management**: TanStack Query v5
- **Routing**: Wouter

## User Roles

### FARMER
- View weather information
- Browse and book equipment for rental
- Shop for agricultural products (seeds, fertilizers, tools)
- Find and hire skilled laborers
- Manage rental bookings

### SELLER
- List equipment for rental
- Manage equipment inventory (CRUD operations)
- Review and approve/reject booking requests
- Track active bookings and revenue

### LABORER
- Create and update work profile
- Add skills and set daily wage
- Toggle availability status
- Receive job requests from farmers

## Database Schema

### Tables
1. **users** - User accounts with role-based access (FARMER, SELLER, LABORER)
2. **products** - Marketplace items (seeds, fertilizers, tools)
3. **equipment** - Rental equipment owned by sellers
4. **bookings** - Equipment rental requests with status tracking
5. **labor_profiles** - Laborer profiles with skills and availability

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user with role selection
- `POST /api/auth/login` - Login with phone and password
- `GET /api/auth/me` - Get current authenticated user

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create product (admin)

### Equipment
- `GET /api/equipment` - Get all equipment with seller info
- `GET /api/seller/equipment` - Get equipment by authenticated seller
- `POST /api/equipment` - Add new equipment (sellers only)
- `PATCH /api/equipment/:id` - Update equipment (owner only)
- `DELETE /api/equipment/:id` - Delete equipment (owner only)

### Bookings
- `GET /api/bookings` - Get bookings for current user (filtered by role)
- `GET /api/seller/bookings` - Get seller's booking requests
- `POST /api/bookings` - Create booking (farmers only)
- `PATCH /api/bookings/:id/status` - Approve/reject booking (sellers only)

### Labor Profiles
- `GET /api/labor` - Get all laborer profiles
- `GET /api/labor/profile` - Get own profile (laborers only)
- `POST /api/labor/profile` - Create profile (laborers only)
- `PATCH /api/labor/profile` - Update profile (laborers only)

## Features Implemented

### Phase 1: Core Functionality ✅
- [x] User authentication with JWT and bcrypt
- [x] Role-based registration (Farmer/Seller/Laborer)
- [x] Phone-based login system
- [x] Protected routes with role validation
- [x] Bottom tab navigation (mobile-first)

### Phase 2: Farmer Features ✅
- [x] Dashboard with weather widget (mock)
- [x] Quick action cards
- [x] Product marketplace
- [x] Equipment browsing and booking
- [x] Laborer listings with contact functionality
- [x] Booking request management

### Phase 3: Seller Features ✅
- [x] Seller dashboard with statistics
- [x] Equipment inventory management (CRUD)
- [x] Booking request handling (approve/reject)
- [x] Equipment availability tracking

### Phase 4: Laborer Features ✅
- [x] Profile creation and editing
- [x] Skills management
- [x] Daily wage setting
- [x] Availability toggle

## Design System
- **Primary Color**: Green (#16a34a) - Agriculture theme
- **Font**: Inter - Optimized for readability
- **Mobile-First**: Bottom tab navigation, 48px touch targets
- **Components**: shadcn/ui with custom styling
- **Responsive**: Grid layouts adapt to screen size
- **Status Badges**: Color-coded for booking and availability states

## Running the Project
1. Install dependencies: `npm install`
2. Set up database: `npm run db:push`
3. Seed sample data: `npx tsx server/seed.ts`
4. Start development server: `npm run dev`
5. Access at: `http://localhost:5000`

## Recent Changes
- **2025-01-16**: Complete MVP implementation with all three user roles
- **2025-01-16**: Added database schema and PostgreSQL integration
- **2025-01-16**: Implemented JWT authentication with role-based access
- **2025-01-16**: Built all frontend pages with mobile-first design
- **2025-01-16**: Added comprehensive API endpoints for all features

## Next Steps
- Add real weather API integration
- Implement job request system for laborers
- Add payment integration for bookings
- Enhance search and filtering capabilities
- Add notification system for booking updates
