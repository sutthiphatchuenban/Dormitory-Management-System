# 🏠 Dormitory Management System (ระบบจัดการหอพัก)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7.3-2D3748)](https://www.prisma.io/)

> ระบบจัดการหอพักแบบครบวงจร 100% ฟรี ไม่มีค่าใช้จ่าย ไม่มีค่าสมัครสมาชิก

[🇹🇭 ไทย](#-ภาษาไทย) | [🇺🇸 English](#-english)

---

## 🇹🇭 ภาษาไทย

### ✨ ฟีเจอร์หลัก

- 🏢 **จัดการห้องพัก** - ติดตามสถานะห้อง (ว่าง/ไม่ว่าง/ซ่อมบำรุง) แบบ Real-time
- 👥 **จัดการผู้เช่า** - ลงทะเบียน สัญญาเช่า Check-in/Check-out
- 💰 **ระบบบิลอัตโนมัติ** - คำนวณค่าน้ำ/ไฟฟ้า สร้างใบแจ้งหนี้รายเดือน
- 💳 **การชำระเงิน** - อัพโหลดสลิป ตรวจสอบการชำระ
- 🔧 **แจ้งซ่อมออนไลน์** - ผู้เช่าแจ้งซ่อม มอบหมายงาน ติดตามสถานะ
- 📢 **ประกาศข่าวสาร** - ส่งประกาศถึงผู้เช่า
- 📊 **รายงานและสถิติ** - รายรับ-รายจ่าย อัตราการเข้าพัก
- 🔐 **3 ระดับสิทธิ์** - Admin, Staff, Tenant

### 🎨 Screenshots

*จะเพิ่มภาพหน้าจอเมื่อพัฒนาเสร็จ*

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

- 🏢 **Room Management** - Track room status (available/occupied/maintenance) in Real-time
- 👥 **Tenant Management** - Registration, lease contracts, Check-in/Check-out
- 💰 **Automated Billing** - Calculate water/electricity, generate monthly invoices
- 💳 **Payment System** - Upload payment slips, verify payments
- 🔧 **Online Maintenance** - Tenants report issues, staff assignment, status tracking
- 📢 **Announcements** - Send notices to tenants
- 📊 **Reports & Analytics** - Revenue, expenses, occupancy rates
- 🔐 **3 Role Levels** - Admin, Staff, Tenant

### 🚀 Quick Start

#### Prerequisites
- Node.js 18+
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

### 📄 License

This project is licensed under the [MIT License](LICENSE) - Free to use, modify, and distribute.

---

## 💖 สนับสนุนโครงการ / Support

ถ้าคุณชอบโครงการนี้ กรุณาให้ ⭐ Star บน GitHub!

If you like this project, please give it a ⭐ Star on GitHub!

---

## 👨‍💻 ผู้พัฒนา / Developer

**[NISIO]** - ผู้สร้างและพัฒนาระบบ

- GitHub: [@yourusername](https://github.com/sutthiphatchuenban)
- Facebook: [Your Facebook](https://www.facebook.com/sutthiphat.chuenban.2024/)
- Email: sutthiphatchuenban@gmail.com

---

**Made with ❤️ for the community**

*สร้างด้วยความตั้งใจเพื่อช่วยเหลือเจ้าของหอพักไทย ใช้ฟรี ไม่มีค่าใช้จ่าย*
