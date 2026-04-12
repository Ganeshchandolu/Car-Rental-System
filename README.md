# DriveHub - Professional Car Rental System

A modern, full-featured car rental application built with Next.js, React, and TypeScript. Experience a premium car rental service with easy booking, secure authentication, and comprehensive fleet management.

## Features

### Customer Features
- **User Authentication**: Secure sign-up and login with password hashing
- **Car Browsing**: Filter and search vehicles by make, fuel type, price, and seating capacity
- **Advanced Booking**: Easy-to-use booking system with date selection and pricing calculation
- **Booking Management**: View booking history and manage active reservations
- **Pricing Calculator**: Real-time price calculation with insurance and tax options

### Admin Features
- **Dashboard**: Overview of key metrics (users, cars, bookings, revenue)
- **Fleet Management**: View and manage all rental cars with status tracking
- **Booking Administration**: Monitor all bookings and customer details
- **User Management**: View all registered customers and their information
- **Revenue Tracking**: Real-time revenue calculation and reporting

## Technology Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Components**: Shadcn/UI components with custom theming
- **Authentication**: JWT-based authentication with secure password hashing (PBKDF2)
- **State Management**: React Context for authentication, React hooks for component state
- **Database**: Mock in-memory storage (easily replaceable with real database)

## Project Structure

```
app/
├── api/                      # API routes
│   ├── auth/                # Authentication endpoints
│   │   ├── login/
│   │   └── register/
│   ├── bookings/            # Booking management
│   ├── cars/                # Car listing and search
│   ├── admin/               # Admin-only endpoints
│   └── init/                # Demo data initialization
├── admin/                   # Admin dashboard
├── customer/                # Customer pages
│   ├── cars/               # Browse available cars
│   ├── booking/[carId]/    # Booking form
│   └── bookings/           # Booking history
├── login/                  # Login page
├── register/               # Registration page
├── context/                # React context providers
│   └── AuthContext.tsx     # Authentication context
└── layout.tsx              # Root layout with providers

components/
├── Header.tsx              # Navigation header
├── HeroSection.tsx         # Landing page hero
├── FeaturesSection.tsx     # Features showcase
├── CarsShowcase.tsx        # Featured cars grid
├── CTASection.tsx          # Call-to-action section
├── Footer.tsx              # Footer
├── CarCard.tsx             # Car listing card component
├── admin/                  # Admin components
│   ├── AdminStats.tsx     # Dashboard statistics
│   ├── AdminBookings.tsx  # Bookings management
│   ├── AdminCars.tsx      # Cars management
│   └── AdminUsers.tsx     # Users management
└── ui/                     # Shadcn UI components

lib/
├── models.ts               # TypeScript interfaces and mock database
├── auth.ts                 # JWT and password hashing utilities
└── utils.ts                # Helper utilities

public/
├── cars/                   # Professional car images
│   ├── camry.jpg
│   ├── accord.jpg
│   ├── bmw.jpg
│   ├── audi.jpg
│   ├── tesla.jpg
│   ├── mercedes.jpg
│   ├── silverado.jpg
│   └── mazda.jpg
└── images/                 # Hero and feature images
    ├── hero.jpg
    ├── fleet.jpg
    ├── booking.jpg
    └── support.jpg
```

## Getting Started

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

1. **Clone and install dependencies**
   ```bash
   cd drivehub
   pnpm install
   ```

2. **Initialize demo data** (optional, creates demo accounts and cars)
   ```
   GET http://localhost:3000/api/init
   ```

3. **Run development server**
   ```bash
   pnpm dev
   ```

4. **Open in browser**
   ```
   http://localhost:3000
   ```

## Demo Credentials

### Customer Account
- **Email**: demo@example.com
- **Password**: password123

### Admin Account
- **Email**: admin@example.com
- **Password**: admin123

## Features in Detail

### Authentication System
- Secure password hashing with PBKDF2 and salt
- JWT token-based authentication (24-hour expiry)
- Protected routes with auth context
- Persistent authentication with localStorage

### Car Browsing & Filtering
- Filter by vehicle make
- Filter by fuel type (petrol, diesel, electric, hybrid)
- Price range filtering
- Seating capacity filtering
- Sort by: rating, price (low-high), price (high-low), newest
- Real-time search results

### Booking System
- Date selection with validation
- Pickup and return location selection
- Insurance option with 15% cost
- Automatic tax calculation (8%)
- Real-time pricing updates
- Booking confirmation and storage

### Pricing Calculation
```
Subtotal = Daily Rate × Number of Days
Insurance = Subtotal × 15% (optional)
Tax = (Subtotal + Insurance) × 8%
Total = Subtotal + Insurance + Tax
```

### Design System
- **Primary Color**: Teal (#0d9488) - for CTAs and highlights
- **Neutral Colors**: Charcoal (#1a1a1a), Gray variations, White
- **Typography**: Professional sans-serif font family
- **Spacing**: Consistent spacing scale using Tailwind utilities
- **Responsive**: Mobile-first design with responsive breakpoints
- **Dark Mode Ready**: Full dark mode support

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Cars
- `GET /api/cars` - List all available cars with filters and sorting
  - Query params: make, fuelType, minPrice, maxPrice, seats, sortBy

### Bookings
- `GET /api/bookings` - Get user's bookings (requires auth)
- `POST /api/bookings` - Create new booking (requires auth)

### Admin
- `GET /api/admin/stats` - Get dashboard statistics

### Utilities
- `GET /api/init` - Initialize demo data

## Authentication Details

### JWT Token Structure
```
Header.Payload.Signature

Payload includes:
- userId: string
- email: string
- role: 'customer' | 'admin'
- iat: issued at timestamp
- exp: expiration timestamp
```

### Password Security
- PBKDF2 hashing with 1000 iterations
- Random salt generation per password
- 64-byte derived key length

## Responsive Design

- **Mobile**: Single column layouts, optimized touch targets
- **Tablet**: 2-column grids, adjusted spacing
- **Desktop**: 3+ column grids, full navigation
- **Large Desktop**: Max-width 7xl containers, sidebar layouts

## Performance Optimizations

- Next.js Image optimization (ready for actual images)
- Efficient component tree with proper code splitting
- Minimal re-renders with React hooks and context
- CSS optimization with Tailwind CSS
- Static asset optimization

## Data Persistence

Currently using in-memory mock database. To use a real database:

1. Update `lib/models.ts` to use your database driver
2. Modify API routes to query real database instead of mockDb
3. Implement proper error handling and validation
4. Add database migrations if needed

Supported databases: PostgreSQL (Neon, Aurora), MongoDB, MySQL, etc.

## Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Connect repository to Vercel
3. Deploy with one click
4. Configure environment variables if needed

### Environment Variables

Currently no required environment variables. For production:
- Add `.env.local` for local development
- Add production variables in Vercel dashboard

## Future Enhancements

- [ ] Real database integration (PostgreSQL, MongoDB)
- [ ] Payment processing (Stripe)
- [ ] Email notifications
- [ ] SMS notifications
- [ ] Advanced booking calendar
- [ ] Customer reviews and ratings
- [ ] Mobile app
- [ ] GPS tracking
- [ ] Loyalty program
- [ ] Insurance options expansion

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT License - Feel free to use for personal or commercial projects

## Support

For issues or questions, please open an issue on GitHub or contact support@drivehub.local

---

Built with ❤️ using Next.js and Vercel
