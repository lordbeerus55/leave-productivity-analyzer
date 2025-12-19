# Leave & Productivity Analyzer

A full-stack web application that analyzes employee attendance, leave usage, and productivity based on uploaded Excel attendance sheets.

## Features

- **Excel File Upload**: Upload .xlsx files with employee attendance data
- **Automatic Data Processing**: Parse Excel files, calculate worked hours, identify leaves
- **Dashboard**: View total expected hours, actual worked hours, leaves used, and productivity percentage
- **Daily Breakdown**: Detailed daily attendance view with status indicators
- **Monthly Analysis**: Select any month/year to view attendance summary

## Business Rules

| Day | Working Hours | Time |
|-----|---------------|------|
| Monday - Friday | 8.5 hours | 10:00 AM - 6:30 PM |
| Saturday | 4 hours (half day) | 10:00 AM - 2:00 PM |
| Sunday | Off | - |

- **Leave Policy**: 2 leaves allowed per month
- **Productivity**: (Actual Worked Hours / Expected Working Hours) × 100

## Tech Stack

- **Frontend**: Next.js 16.x, React, TypeScript
- **Styling**: Tailwind CSS 4.x
- **Database**: MongoDB
- **ORM**: Prisma
- **Excel Parsing**: xlsx library
- **Icons**: Lucide React

## Prerequisites

- Node.js 18+ 
- MongoDB 7.0+
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd leave-productivity-analyzer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up MongoDB**
   
   Make sure MongoDB is running on your system:
   ```bash
   sudo systemctl start mongod
   ```

4. **Configure environment**
   
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="mongodb://localhost:27017/leave_productivity_analyzer"
   ```

5. **Generate Prisma client**
   ```bash
   npx prisma generate
   ```

6. **Run the development server**
   ```bash
   npm run dev
   ```

7. **Open the application**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Sample Excel Format

Your Excel file should have the following columns:

| Employee Name | Date | In-Time | Out-Time |
|---------------|------|---------|----------|
| John Doe | 2024-01-01 | 10:00 | 18:30 |
| John Doe | 2024-01-02 | 10:15 | 18:45 |
| John Doe | 2024-01-03 | | |

**Notes:**
- Missing in-time/out-time indicates a leave day
- Date format: YYYY-MM-DD (or Excel date format)
- Time format: HH:MM (24-hour format)

A sample Excel file (`sample-attendance.xlsx`) is included in the repository for testing.

## Project Structure

```
leave-productivity-analyzer/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── upload/route.ts      # Excel upload endpoint
│   │   │   ├── employees/route.ts   # Get employees endpoint
│   │   │   └── attendance/route.ts  # Get attendance data endpoint
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                 # Main dashboard page
│   ├── components/
│   │   ├── FileUpload.tsx           # File upload component
│   │   └── Dashboard.tsx            # Dashboard with stats
│   └── lib/
│       ├── prisma.ts                # Prisma client
│       └── attendance-utils.ts      # Business logic utilities
├── prisma/
│   └── schema.prisma                # Database schema
├── sample-attendance.xlsx           # Sample test file
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload` | Upload Excel attendance file |
| GET | `/api/employees` | Get list of all employees |
| GET | `/api/attendance` | Get attendance stats (params: employeeId, month, year) |

## Deployment

### Step 1: Set up MongoDB Atlas (Free)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a free account and a free cluster (M0 Sandbox)
3. Create a database user with password
4. Whitelist all IPs (0.0.0.0/0) for Vercel access
5. Get your connection string: `mongodb+srv://username:password@cluster.mongodb.net/leave_productivity_analyzer`

### Step 2: Deploy to Vercel (Recommended)

1. Push your code to GitHub (public repository)
2. Go to [Vercel](https://vercel.com) and sign in with GitHub
3. Click "New Project" and import your repository
4. Add environment variable:
   - Name: `DATABASE_URL`
   - Value: Your MongoDB Atlas connection string
5. Click "Deploy"

### Alternative: Deploy to Netlify

1. Install Netlify CLI: `npm install -g netlify-cli`
2. Build the project: `npm run build`
3. Deploy: `netlify deploy --prod`
4. Set environment variable `DATABASE_URL` in Netlify dashboard

## Live Demo

[Live Demo URL](https://your-app.vercel.app) *(Update after deployment)*

## Author

Your Name - [GitHub](https://github.com/yourusername)

## License

MIT License
