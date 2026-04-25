# Football Team Management Dashboard

A comprehensive web-based management system built for professional football operations. This dashboard allows users to manage players, match schedules, training sessions, and trophy records efficiently.

## 🚀 Tech Stack
- **Framework:** Next.js (App Router)
- **Database ORM:** Prisma
- **Database:** MySQL
- **Styling:** Tailwind CSS & Shadcn UI
- **Language:** TypeScript

## 📋 Prerequisites
Before running this project, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Git](https://git-scm.com/)

## 🛠 Setup Instructions

### 1. Clone the repository
git clone [https://github.com/Mubin2003/mancity-dashboard.git](https://github.com/Mubin2003/mancity-dashboard.git)
cd mancity-dashboard

### 2. Install dependencies
npm install

### 3. Environment Configuration
Create a .env file in the root directory and add your database connection string:
DATABASE_URL="mysql://root:@localhost:3306/mcfc_management"

### 4. Database Initialization
Ensure your database server is running, then push the schema:
npx prisma db push

### 5. Running the Application
Start the development server:
npm run dev
Open http://localhost:3000 in your browser
