<p align="center">
  <img src="https://res.cloudinary.com/dmrokqvnj/image/upload/v1770105926/portfolio/a7k5sxm8oy9wcloyoihh.png" alt="Dormitory Management System Preview" width="100%" />
</p>

<h1 align="center">🏠 Dormitory Management System</h1>
<h3 align="center">ระบบจัดการหอพักแบบครบวงจร 100% ฟรี</h3>

<p align="center">
  <a href="https://opensource.org/licenses/MIT">
    <img src="https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge" alt="License: MIT" />
  </a>
  <a href="https://nextjs.org/">
    <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  </a>
  <a href="https://www.typescriptlang.org/">
    <img src="https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  </a>
  <a href="https://www.prisma.io/">
    <img src="https://img.shields.io/badge/Prisma-7.3-2D3748?style=for-the-badge&logo=prisma" alt="Prisma" />
  </a>
  <a href="https://www.postgresql.org/">
    <img src="https://img.shields.io/badge/PostgreSQL-14+-336791?style=for-the-badge&logo=postgresql" alt="PostgreSQL" />
  </a>
</p>

<p align="center">
  <strong>🎉 ไม่มีค่าใช้จ่าย • ไม่มีค่าสมัครสมาชิก • โอเพ่นซอร์ส 100%</strong>
</p>

<p align="center">
  <a href="#-ภาษาไทย">🇹🇭 ภาษาไทย</a> •
  <a href="#-english">🇺🇸 English</a>
</p>

---

## 🎬 Preview

<p align="center">
  <img src="https://res.cloudinary.com/dmrokqvnj/image/upload/v1770105926/portfolio/a7k5sxm8oy9wcloyoihh.png" alt="Dashboard Preview" width="90%" style="border-radius: 12px; box-shadow: 0 20px 40px rgba(0,0,0,0.2);" />
</p>

---

---

## 🇹🇭 ภาษาไทย

### ✨ ฟีเจอร์หลัก

| 🏢 จัดการห้องพัก | 👥 จัดการผู้เช่า | 💰 ระบบบิล |
|:---:|:---:|:---:|
| ติดตามสถานะห้องแบบ Real-time | ลงทะเบียน สัญญา Check-in/Check-out | คำนวณค่าน้ำ/ไฟ สร้างใบแจ้งหนี้อัตโนมัติ |

| 💳 ชำระเงิน | 🔧 แจ้งซ่อม | 📊 รายงาน |
|:---:|:---:|:---:|
| อัพโหลดสลิป ตรวจสอบการชำระ | แจ้งซ่อมออนไลน์ ติดตามสถานะ | รายรับ-รายจ่าย อัตราการเข้าพัก |

### 🎨 Screenshots

<p align="center">
  <img src="https://res.cloudinary.com/dmrokqvnj/image/upload/v1770105926/portfolio/a7k5sxm8oy9wcloyoihh.png" alt="Dormitory System UI" width="95%" />
  <br>
  <em>หน้าจอ Dashboard แสดงภาพรวมระบบ</em>
</p>

### 🚀 เริ่มต้นใช้งาน

#### ความต้องการของระบบ
- Node.js 20+
- PostgreSQL 14+
- Git

#### ติดตั้ง

```bash
# 1. Clone โปรเจกต์
git clone https://github.com/yourusername/dormitory-management.git
cd dormitory-management

# 2. ติดตั้ง dependencies
npm install

# 3. ตั้งค่า environment variables
cp .env.example .env.local
# แก้ไขไฟล์ .env.local ตามค่าของคุณ

# 4. ตั้งค่าฐานข้อมูล
npx prisma migrate dev
npx prisma db seed

# 5. เริ่ม development server
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000) ในเบราว์เซอร์

#### Default Login
- **Admin**: admin@example.com / admin123
- **Tenant**: tenant@example.com / tenant123

### 📚 เอกสาร

| เอกสาร | รายละเอียด |
|--------|-----------|
| [design.md](design.md) | ออกแบบระบบ, Database Schema, Business Logic |
| [api-spec.md](api-spec.md) | API Specification (48+ endpoints) |
| [wireframe.md](wireframe.md) | ออกแบบหน้าจอ (29+ pages) |
| [task.md](task.md) | งานที่ต้องทำสำหรับนักพัฒนา |
| [DEPLOYMENT.md](DEPLOYMENT.md) | คู่มือการ Deploy |
| [CONTRIBUTING.md](CONTRIBUTING.md) | วิธีการมีส่วนร่วมในโครงการ |

### 🛠️ Tech Stack (100% ฟรี)

| เทคโนโลยี | ใช้สำหรับ |
|-----------|----------|
| [Next.js 15](https://nextjs.org/) | React Framework |
| [TypeScript](https://www.typescriptlang.org/) | Type Safety |
| [Tailwind CSS](https://tailwindcss.com/) | Styling |
| [shadcn/ui](https://ui.shadcn.com/) | UI Components |
| [Prisma 7](https://www.prisma.io/) | Database ORM (TS-Engine) |
| [PostgreSQL](https://www.postgresql.org/) | Database |
| [NextAuth.js v5](https://authjs.dev/) | Authentication |
| [Zustand](https://github.com/pmndrs/zustand) | State Management |
| [TanStack Query](https://tanstack.com/query) | Server State |
| [UploadThing](https://uploadthing.com/) | File Upload |
| [Recharts](https://recharts.org/) | Charts |
| [Vitest](https://vitest.dev/) | Testing |

### 📊 Project Status

- ✅ Phase 1: Core Setup (Database, Auth, State Management)
- ✅ Phase 2: Admin Dashboard
- ✅ Phase 3: Billing System
- ✅ Phase 4: Maintenance System
- ✅ Phase 5: Staff & Announcements
- ✅ Phase 6: Settings (Dormitory Config)
- ✅ Phase 7: Tenant Portal
- ✅ Phase 8: File Upload & Utilities
- ✅ Phase 9: Testing & Polish

### 🤝 การมีส่วนร่วม

เรายินดีรับ Contribution ทุกรูปแบบ! ดูรายละเอียดที่ [CONTRIBUTING.md](CONTRIBUTING.md)

### 📄 License

โปรเจกต์นี้แจกจ่ายภายใต้ [MIT License](LICENSE) - ใช้ฟรี แก้ไขได้ แจกจ่ายต่อได้

---

## 🇺🇸 English

### ✨ Features

| 🏢 Room Management | 👥 Tenant Management | 💰 Automated Billing |
|:---:|:---:|:---:|
| Track room status in Real-time | Registration, lease contracts, Check-in/out | Calculate water/electricity, generate invoices |

| 💳 Payment System | 🔧 Online Maintenance | 📊 Reports |
|:---:|:---:|:---:|
| Upload payment slips, verify | Report issues, track status | Revenue, expenses, occupancy rates |

### 🎨 Screenshots

<p align="center">
  <img src="https://res.cloudinary.com/dmrokqvnj/image/upload/v1770105926/portfolio/a7k5sxm8oy9wcloyoihh.png" alt="Dormitory System UI" width="95%" />
  <br>
  <em>Dashboard overview showing system capabilities</em>
</p>

### 🚀 Quick Start

#### Prerequisites
- Node.js 20+
- PostgreSQL 14+
- Git

#### Installation

```bash
# 1. Clone the repository
git clone https://github.com/sutthiphatchuenban/dormitory-management.git
cd dormitory-management

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your values

# 4. Set up database
npx prisma migrate dev
npx prisma db seed

# 5. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser

#### Default Login
- **Admin**: admin@example.com / admin123
- **Tenant**: tenant@example.com / tenant123

### 📚 Documentation

| Document | Description |
|----------|-------------|
| [design.md](design.md) | System Design, Database Schema, Business Logic |
| [api-spec.md](api-spec.md) | API Specification (48+ endpoints) |
| [wireframe.md](wireframe.md) | UI/UX Design (29+ pages) |
| [task.md](task.md) | Developer Task List |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Deployment Guide |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Contribution Guidelines |

### 🛠️ Tech Stack (100% Free)

| Technology | Purpose |
|------------|---------|
| [Next.js 15](https://nextjs.org/) | React Framework |
| [TypeScript](https://www.typescriptlang.org/) | Type Safety |
| [Tailwind CSS](https://tailwindcss.com/) | Styling |
| [shadcn/ui](https://ui.shadcn.com/) | UI Components |
| [Prisma 7](https://www.prisma.io/) | Database ORM (TS-Engine) |
| [PostgreSQL](https://www.postgresql.org/) | Database |
| [NextAuth.js v5](https://authjs.dev/) | Authentication |
| [Zustand](https://github.com/pmndrs/zustand) | State Management |
| [TanStack Query](https://tanstack.com/query) | Server State |
| [UploadThing](https://uploadthing.com/) | File Upload |
| [Recharts](https://recharts.org/) | Charts |
| [Vitest](https://vitest.dev/) | Testing |

### 📊 Project Status

- ✅ Phase 1: Core Setup (Database, Auth, State Management)
- ✅ Phase 2: Admin Dashboard
- ✅ Phase 3: Billing System
- ✅ Phase 4: Maintenance System
- ✅ Phase 5: Staff & Announcements
- ✅ Phase 6: Settings (Dormitory Config)
- ✅ Phase 7: Tenant Portal
- ✅ Phase 8: File Upload & Utilities
- ✅ Phase 9: Testing & Polish

### 🤝 Contributing

We welcome all forms of contribution! See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

### 📄 License

This project is licensed under the [MIT License](LICENSE) - Free to use, modify, and distribute.

---

## 💖 สนับสนุนโครงการ / Support

ถ้าคุณชอบโครงการนี้ กรุณาให้ ⭐ Star บน GitHub!

If you like this project, please give it a ⭐ Star on GitHub!

---

## 👨‍💻 ผู้พัฒนา / Developer

**[NISIO]** - ผู้สร้างและพัฒนาระบบ

- GitHub: [@sutthiphatchuenban](https://github.com/sutthiphatchuenban)
- Facebook: [sutthiphat chuenban](https://www.facebook.com/sutthiphat.chuenban.2024/)
- Email: sutthiphatchuenban@gmail.com

---

**Made with ❤️ for the community**

*สร้างด้วยความตั้งใจเพื่อช่วยเหลือเจ้าของหอพักไทย ใช้ฟรี ไม่มีค่าใช้จ่าย*
