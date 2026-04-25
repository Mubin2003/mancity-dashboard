# ⚽ Football Team Management Dashboard

A comprehensive web-based management system built for professional football operations. This dashboard enables efficient management of players, match schedules, training sessions, and trophy records.

---

## 🚀 Tech Stack

- **Framework:** Next.js (App Router)
- **Database ORM:** Prisma
- **Database:** MySQL
- **Styling:** Tailwind CSS & Shadcn UI
- **Language:** TypeScript

---

## 📋 Prerequisites

Before running this project, make sure you have:

- Node.js (v18 or higher)
- Git
- MySQL installed and running

---

## 🛠 Setup Instructions

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/Mubin2003/mancity-dashboard.git
cd mancity-dashboard
```

---

### 2️⃣ Install Dependencies

```bash
npm install
```

---

### 3️⃣ Environment Configuration

Create a `.env` file in the root directory and add:

```env
DATABASE_URL="mysql://root:@localhost:3306/your_database_name"
```

⚠️ Replace `your_database_name` with your actual database name.

---

### 4️⃣ Database Initialization

Make sure your MySQL server is running, then execute:

```bash
npx prisma db push
```

---

### 5️⃣ Run the Application

```bash
npm run dev
```

Open your browser and go to:

```
http://localhost:3000
```

---

## 📌 Features

- Player Management  
- Match Scheduling  
- Training Session Tracking  
- Trophy Records Management  
- Real-time Dashboard Overview  

---

## 📂 Project Structure (High-Level)

```
/app
/components
/lib
/prisma
/public
```
