# My Garage - Equipment Tracking App

A comprehensive web application for tracking heavy equipment, maintenance records, expenses, and fuel consumption.

## Features

### Equipment Management
- Track all types of equipment:
  - Heavy Machinery
  - Compaction Tools (plate compactors, rammers)
  - Concrete Equipment (mixers, saws, trowels)
  - Generators
  - Light Towers
  - Pumps
  - Air Compressors
  - Power Tools

### Tracking Capabilities
- **Equipment Details**: Make, model, serial number, VIN, year, tire details, notes
- **Maintenance Records**: Oil changes, repairs, inspections, etc.
- **Fuel Tracking**: Gallons, cost per gallon, location, mileage/hours
- **Expense Tracking**: All expenses with yearly totals
- **Service Reminders**: Track due dates and maintenance schedules

### User Roles
- **Regular Users**: See only their own equipment
- **Admin Users**: View all users' equipment across the platform

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm package manager

### Installation

The app is already set up and running! Here's what was done:

1. ✅ Next.js with TypeScript and Tailwind CSS
2. ✅ SQLite database with better-sqlite3
3. ✅ NextAuth authentication
4. ✅ Demo users and data created

### Demo Accounts

**Admin Account:**
- Email: `admin@mygarage.com`
- Password: `admin123`
- Can view all users' equipment

**Regular User Account:**
- Email: `demo@mygarage.com`
- Password: `demo123`
- Has sample equipment with maintenance and expense records

### Accessing the App

The development server is running at:
**http://localhost:3000**

Open this URL in your browser to see the app!

## Usage Guide

### 1. Login
- Navigate to http://localhost:3000
- Use one of the demo accounts above
- Click "Sign In"

### 2. Dashboard
- View all your equipment
- See stats: total equipment, maintenance due, expenses
- Search equipment by name, make, or model
- Click "Add Equipment" to add new equipment

### 3. Adding Equipment
- Click the "Add Equipment" button
- Fill in the form:
  - Equipment Name (required)
  - Category (required)
  - Make, Model, Serial Number
  - VIN, Year
  - Current Hours or Mileage
- Click "Add Equipment"

### 4. Equipment Details
- Click on any equipment card to view details
- Use tabs to navigate:
  - **Overview**: Statistics and summary
  - **Maintenance**: Add and view maintenance records
  - **Expenses**: Track all expenses with yearly totals
  - **Fuel**: Log fuel purchases and consumption

### 5. Maintenance Tracking
- Go to an equipment's detail page
- Click the "Maintenance" tab
- Click "Add Maintenance Record"
- Enter:
  - Type (oil change, repair, inspection, etc.)
  - Date, Description
  - Hours, Cost, Vendor
- View complete maintenance history

### 6. Expense Tracking
- Go to an equipment's detail page
- Click the "Expenses" tab
- Filter by year
- Click "Add Expense"
- Track repairs, parts, fuel, maintenance
- See running total by year

### 7. Fuel Tracking
- Go to an equipment's detail page
- Click the "Fuel" tab
- Click "Add Fuel Record"
- Enter gallons, cost per gallon, location
- Track fuel consumption over time

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite with better-sqlite3
- **Authentication**: NextAuth.js
- **Icons**: Lucide React

## Database

The SQLite database (`my-garage.db`) stores:
- Users and authentication
- Equipment information
- Maintenance records
- Fuel records
- Expenses
- Service reminders
- Document uploads

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm build

# Start production server
npm start

# Reinitialize database (caution: deletes existing data)
node scripts/seed.js
```

## Project Structure

```
My-Garage/
├── app/
│   ├── api/              # API routes
│   │   ├── auth/         # NextAuth
│   │   ├── equipment/    # Equipment CRUD
│   │   ├── maintenance/  # Maintenance records
│   │   ├── expenses/     # Expense tracking
│   │   └── fuel/         # Fuel records
│   ├── dashboard/        # Main dashboard
│   ├── equipment/[id]/   # Equipment detail page
│   ├── login/            # Login page
│   └── layout.tsx        # Root layout
├── components/
│   ├── ui/               # Reusable UI components
│   └── providers/        # Context providers
├── lib/
│   ├── db.ts            # Database setup
│   ├── utils.ts         # Utility functions
│   └── seed.ts          # Database seeding
├── scripts/
│   └── seed.js          # Database initialization
└── my-garage.db         # SQLite database
```

## Future Enhancements

Here are some features you could add:

1. **File Uploads**: Upload invoices, receipts, and photos
2. **Reminders**: Automated maintenance reminders
3. **Analytics**: Charts and graphs for expenses over time
4. **Export**: Export data to CSV/PDF for taxes
5. **GPS Tracking**: Location tracking for equipment
6. **Parts Lookup**: Integration with discount-equipment.com
7. **Recall Checks**: Check for manufacturer recalls
8. **OBD Scanner**: Fault code tracking
9. **Multi-user Companies**: Multiple users per company
10. **Mobile App**: React Native version

## Support

Since you have no coding experience, here are some tips:

- The app is already running and ready to use
- All data is stored locally in the SQLite database
- To reset everything, delete `my-garage.db` and run `node scripts/seed.js`
- The app will auto-reload when you make changes to files

## Notes

- This is a development version running on localhost
- For production deployment, you'll need:
  - A production database (PostgreSQL recommended)
  - Environment variables for security
  - A hosting platform (Vercel, AWS, etc.)
  - SSL certificates for HTTPS

---

**Built with Next.js 14 and TypeScript**
