# Dormitory Management System - Design Document
# ระบบจัดการหอพัก - เอกสารออกแบบ

---

## 1. Overview (ภาพรวม)

ระบบจัดการหอพักแบบครบวงจร รองรับการทำงานทั้งฝั่งผู้ดูแลระบบ (Admin/Landlord) และผู้เช่า (Tenant)

### Key Objectives
- จัดการห้องพักและผู้เช่าแบบ Real-time
- ระบบคำนวณค่าเช่าและค่าน้ำ/ไฟฟ้าอัตโนมัติ
- แจ้งเตือนการชำระเงินและการบำรุงรักษา
- รายงานสถิติและการเงิน

---

## 2. User Roles (บทบาทผู้ใช้)

| Role | Description |
|------|-------------|
| **ADMIN** | เจ้าของหอพัก/ผู้จัดการ มีสิทธิ์ทั้งหมด |
| **STAFF** | พนักงาน ช่วยดูแลหอพัก (จำกัดสิทธิ์บางอย่าง) |
| **TENANT** | ผู้เช่าห้องพัก |

**สิทธิ์การใช้งาน:**
- ADMIN: ทุกฟีเจอร์ + ตั้งค่าระบบ
- STAFF: จัดการห้อง, ผู้เช่า, บิล, แจ้งซ่อม (ไม่มีสิทธิ์ตั้งค่าระบบ)
- TENANT: ดูข้อมูลตัวเอง, ชำระเงิน, แจ้งซ่อม

---

## 3. Core Features (ฟีเจอร์หลัก)

### 3.1 การตั้งค่าหอพัก (Dormitory Settings)
- [ ] ตั้งค่าชื่อ ที่อยู่ ข้อมูลติดต่อหอพัก
- [ ] กำหนดค่าน้ำ/ไฟฟ้าต่อหน่วย
- [ ] ตั้งค่าบัญชีธนาคารสำหรับรับโอน
- [ ] อัพโหลดโลโก้/รูปภาพหอพัก

### 3.2 การจัดการห้องพัก (Room Management)
- [ ] สร้าง/แก้ไข/ลบ ห้องพัก
- [ ] จัดการประเภทห้อง (Standard, Deluxe, Suite)
- [ ] ติดตามสถานะห้อง (ว่าง / ไม่ว่าง / ซ่อมบำรุง)
- [ ] ดูประวัติผู้เช่าของแต่ละห้อง

### 3.3 การจัดการผู้เช่า (Tenant Management)
- [ ] ลงทะเบียนผู้เช่าใหม่
- [ ] จัดการสัญญาเช่า (เริ่มต้น-สิ้นสุด)
- [ ] บันทึกข้อมูลส่วนตัวและเอกสาร
- [ ] ระบบ Check-in/Check-out

### 3.4 การจัดการค่าเช่า (Billing System)
- [ ] บันทึกมิเตอร์น้ำ-ไฟฟ้ารายเดือน
- [ ] คำนวณค่าเช่าอัตโนมัติ
- [ ] สร้างใบแจ้งหนี้ (Invoice)
- [ ] ติดตามสถานะการชำระ (รอชำระ / รอตรวจสอบ / ชำระแล้ว / ค้างชำระ)
- [ ] ระบบอัพโหลดสลิปการโอน (Upload รูปภาพ)
- [ ] Admin ตรวจสอบและยืนยันการชำระเงิน

### 3.5 การแจ้งซ่อม (Maintenance Requests)
- [ ] ผู้เช่าสร้างคำขอซ่อม
- [ ] จัดลำดับความสำคัญ (Low/Medium/High/Urgent)
- [ ] มอบหมายงานให้ช่าง
- [ ] ติดตามสถานะงาน (Pending → In Progress → Completed)
- [ ] ประเมินความพึงพอใจหลังซ่อม

### 3.6 การแจ้งข่าวสาร (Announcements)
- [ ] โพสต์ประกาศทั่วไป
- [ ] แจ้งเตือนการชำระเงิน
- [ ] แจ้งงานซ่อมบำรุงประจำปี
- [ ] Push Notification / Email

### 3.7 รายงานและสถิติ (Reports & Analytics)
- [ ] รายงานรายรับ-รายจ่าย
- [ ] สถิติการเข้าพัก (Occupancy Rate)
- [ ] รายงานค่าไฟฟ้า/น้ำประปา
- [ ] สถิติการแจ้งซ่อม
- [ ] Export เป็น Excel/PDF

### 3.8 ระบบสำหรับผู้เช่า (Tenant Portal)
- [ ] ดูข้อมูลส่วนตัวและสัญญา
- [ ] ดูใบแจ้งหนี้และประวัติการชำระ
- [ ] แจ้งซ่อมออนไลน์
- [ ] ดูประกาศข่าวสาร
- [ ] ติดต่อเจ้าหน้าที่

---

## 4. Database Schema (โครงสร้างฐานข้อมูล)

```prisma
// ========================================
// SINGLE DORMITORY SYSTEM (1 หอพักเท่านั้น)
// ========================================

// User Management
model User {
  id          String    @id @default(uuid())
  email       String    @unique
  password    String    // hashed
  firstName   String
  lastName    String
  phone       String?
  role        UserRole  @default(TENANT)
  avatar      String?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  // Relations
  tenant      Tenant?
  staff       Staff?
}

enum UserRole {
  ADMIN       // ผู้ดูแลระบบ (เจ้าของหอ)
  STAFF       // พนักงาน
  TENANT      // ผู้เช่า
}

// Dormitory Settings (Singleton - 1 record only)
model DormitoryConfig {
  id              String    @id @default(cuid())
  name            String    @default("หอพักของฉัน")
  address         String?
  phone           String?
  email           String?
  logoUrl         String?
  
  // ค่าน้ำ/ไฟฟ้า
  waterRate       Decimal   @default(18.00)   // บาทต่อหน่วย
  electricRate    Decimal   @default(8.00)    // บาทต่อหน่วย
  
  // ธนาคารสำหรับโอนเงิน
  bankName        String?
  accountNumber   String?
  accountName     String?
  
  updatedAt       DateTime  @updatedAt
  updatedBy       String?   // User ID
}

// Room Management
model Room {
  id              String      @id @default(uuid())
  roomNumber      String      @unique
  floor           Int         @default(1)
  type            RoomType    @default(STANDARD)
  size            Float?      // ตร.ม.
  basePrice       Decimal     // ราคาค่าเช่าพื้นฐาน
  status          RoomStatus  @default(AVAILABLE)
  amenities       String[]    // ["AC", "TV", "Fridge", "WiFi"]
  description     String?
  images          String[]
  
  // Relations
  tenant          Tenant?
  maintenanceReqs MaintenanceRequest[]
  createdAt       DateTime    @default(now())
}

enum RoomType {
  STANDARD
  DELUXE
  SUITE
}

enum RoomStatus {
  AVAILABLE
  OCCUPIED
  MAINTENANCE
  RESERVED
}

// Tenant & Contract
model Tenant {
  id              String    @id @default(uuid())
  userId          String    @unique
  user            User      @relation(fields: [userId], references: [id])
  idCardNumber    String?
  idCardImage     String?
  emergencyContact String?
  emergencyPhone  String?
  
  // Relations
  roomId          String?   @unique
  room            Room?     @relation(fields: [roomId], references: [id])
  contract        Contract?
  invoices        Invoice[]
  createdAt       DateTime  @default(now())
}

model Contract {
  id              String          @id @default(uuid())
  tenantId        String          @unique
  tenant          Tenant          @relation(fields: [tenantId], references: [id])
  startDate       DateTime
  endDate         DateTime
  depositAmount   Decimal
  status          ContractStatus  @default(ACTIVE)
  documentUrl     String?
  createdAt       DateTime        @default(now())
}

enum ContractStatus {
  ACTIVE
  EXPIRED
  TERMINATED
}

// Billing System
model Invoice {
  id              String          @id @default(uuid())
  invoiceNumber   String          @unique
  month           Int
  year            Int
  
  // ค่าเช่า
  roomPrice       Decimal
  
  // ค่าน้ำ
  waterPrevious   Float
  waterCurrent    Float
  waterUsage      Float
  waterAmount     Decimal
  
  // ค่าไฟ
  electricPrevious Float
  electricCurrent  Float
  electricUsage    Float
  electricAmount   Decimal
  
  // อื่น ๆ
  additionalFees  Decimal         @default(0)
  discount        Decimal         @default(0)
  totalAmount     Decimal
  
  // สถานะการชำระเงิน
  status          InvoiceStatus   @default(PENDING)
  paidAt          DateTime?
  paidAmount      Decimal?
  paymentMethod   PaymentMethod?
  slipImageUrl    String?         // รูปสลิปการโอน
  verifiedBy      String?         // Admin ที่ตรวจสอบ
  verifiedAt      DateTime?       // เวลาที่ตรวจสอบ
  notes           String?         // หมายเหตุการตรวจสอบ
  
  // Relations
  tenantId        String
  tenant          Tenant          @relation(fields: [tenantId], references: [id])
  createdAt       DateTime        @default(now())
  dueDate         DateTime
}

enum InvoiceStatus {
  PENDING           // รอชำระ
  PENDING_VERIFICATION  // รอตรวจสอบสลิป
  PAID              // ชำระแล้ว (ตรวจสอบผ่าน)
  REJECTED          // ปฏิเสธ (สลิปไม่ถูกต้อง)
  OVERDUE           // ค้างชำระ
}

enum PaymentMethod {
  CASH
  BANK_TRANSFER     // โอนผ่านธนาคาร + อัพโหลดสลิป
}

// Maintenance System
model MaintenanceRequest {
  id              String              @id @default(uuid())
  title           String
  description     String
  category        MaintenanceCategory
  priority        Priority            @default(MEDIUM)
  status          MaintenanceStatus   @default(PENDING)
  images          String[]
  
  // Relations
  roomId          String
  room            Room                @relation(fields: [roomId], references: [id])
  requestedBy     String
  assignedTo      String?
  completedAt     DateTime?
  cost            Decimal?
  rating          Int?                // 1-5 stars
  feedback        String?
  createdAt       DateTime            @default(now())
}

enum MaintenanceCategory {
  PLUMBING      // ประปา
  ELECTRICAL    // ไฟฟ้า
  APPLIANCE     // เครื่องใช้ไฟฟ้า
  FURNITURE     // เฟอร์นิเจอร์
  STRUCTURAL    // โครงสร้าง
  CLEANING      // ทำความสะอาด
  OTHER
}

enum Priority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

enum MaintenanceStatus {
  PENDING
  APPROVED
  IN_PROGRESS
  COMPLETED
  CANCELLED
}

// Staff Management (Simple - no dormitory relation)
model Staff {
  id              String    @id @default(uuid())
  userId          String    @unique
  user            User      @relation(fields: [userId], references: [id])
  position        String    @default("พนักงานทั่วไป")
  department      String?
  isActive        Boolean   @default(true)
  createdAt       DateTime  @default(now())
}

// Announcements (Simple - no dormitory relation)
model Announcement {
  id          String    @id @default(uuid())
  title       String
  content     String
  category    AnnouncementCategory @default(GENERAL)
  priority    Priority             @default(MEDIUM)
  isPinned    Boolean              @default(false)
  createdBy   String               // User ID
  createdAt   DateTime             @default(now())
  expiresAt   DateTime?
}

enum AnnouncementCategory {
  GENERAL
  MAINTENANCE
  PAYMENT
  EVENT
  EMERGENCY
}

```

---

## 5. UI/UX Design (การออกแบบหน้าจอ)

### 5.1 Color Palette
```css
/* Primary Colors */
--primary: #3b82f6;        /* Blue-500 */
--primary-dark: #1d4ed8;   /* Blue-700 */
--primary-light: #93c5fd;  /* Blue-300 */

/* Status Colors */
--success: #22c55e;        /* Green-500 - สำเร็จ */
--warning: #f59e0b;        /* Amber-500 - เตือน */
--danger: #ef4444;         /* Red-500 - อันตราย */
--info: #3b82f6;           /* Blue-500 - ข้อมูล */

/* Room Status Colors */
--available: #22c55e;      /* เขียว - ว่าง */
--occupied: #3b82f6;       /* น้ำเงิน - ไม่ว่าง */
--maintenance: #f59e0b;    /* เหลือง - ซ่อมบำรุง */
--reserved: #8b5cf6;       /* ม่วง - จอง */
```

### 5.2 Page Structure

#### Admin Dashboard
```
┌─────────────────────────────────────────────────────────┐
│  Sidebar    │  Header (User, Notifications)            │
│  - Dashboard├──────────────────────────────────────────┤
│  - Rooms    │                                         │
│  - Tenants  │  KPI Cards                              │
│  - Billing  │  [Total Rooms] [Occupied] [Pending]    │
│  - Reports  │  [Revenue This Month]                   │
│  - Settings │                                         │
│             │  ┌─────────────────┐ ┌───────────────┐ │
│             │  │ Occupancy Chart │ │ Recent Bills  │ │
│             │  │                 │ │               │ │
│             │  └─────────────────┘ └───────────────┘ │
│             │  ┌─────────────────┐ ┌───────────────┐ │
│             │  │ Maintenance     │ │ Announcements │ │
│             │  │ Requests        │ │               │ │
│             │  └─────────────────┘ └───────────────┘ │
└─────────────┴─────────────────────────────────────────┘
```

#### Room Management Page
```
┌─────────────────────────────────────────────────────────┐
│  Header: ห้องพักทั้งหมด        [+ เพิ่มห้อง] [Filter]   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Floor 1                                                │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐           │
│  │ 101    │ │ 102    │ │ 103    │ │ 104    │           │
│  │ 🟢ว่าง  │ │ 🔵ไม่ว่าง│ │ 🟡ซ่อม  │ │ 🟢ว่าง  │           │
│  │ ฿3,500 │ │ ฿3,500 │ │ ฿4,000 │ │ ฿3,500 │           │
│  └────────┘ └────────┘ └────────┘ └────────┘           │
│                                                         │
│  Floor 2                                                │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐           │
│  │ 201    │ │ 202    │ │ 203    │ │ 204    │           │
│  │ 🔵ไม่ว่าง│ │ 🟢ว่าง  │ │ 🟢ว่าง  │ │ 🔵ไม่ว่าง│           │
│  │ ฿3,500 │ │ ฿3,500 │ │ ฿4,000 │ │ ฿3,500 │           │
│  └────────┘ └────────┘ └────────┘ └────────┘           │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

#### Tenant Portal
```
┌─────────────────────────────────────────────────────────┐
│  สวัสดี, คุณสมชาย                                       │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐  ┌─────────────────────────┐  │
│  │ ห้องของคุณ          │  │ ใบแจ้งหนี้เดือนนี้      │  │
│  │ ห้อง 205            │  │ ฿4,350                  │  │
│  │ ชั้น 2              │  │ กำหนดชำระ: 05/03/2025  │  │
│  │ ประเภท: Deluxe      │  │ [ชำระเงิน]              │  │
│  └─────────────────────┘  └─────────────────────────┘  │
│                                                         │
│  ┌─────────────────────┐  ┌─────────────────────────┐  │
│  │ มิเตอร์น้ำ-ไฟ      │  │ แจ้งซ่อมด่วน            │  │
│  │ 💧 น้ำ: 125 → 142  │  │ มีปัญหาหรือไม่?         │  │
│  │ ⚡ ไฟ: 4589 → 4723 │  │ [แจ้งซ่อม]              │  │
│  └─────────────────────┘  └─────────────────────────┘  │
│                                                         │
│  ประวัติการชำระเงิน                                    │
│  ┌─────────────────────────────────────────────────┐   │
│  │ เดือน 01/2025  ฿4,200  ✅ ชำระแล้ว  01/01/2025 │   │
│  │ เดือน 12/2024  ฿4,350  ✅ ชำระแล้ว  01/12/2024 │   │
│  │ เดือน 11/2024  ฿4,100  ✅ ชำระแล้ว  01/11/2024 │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 6. API Endpoints (เส้นทาง API)

ดูรายละเอียดเต็มที่ [`api-spec.md`](api-spec.md)

### Authentication (Public)
```
POST /api/auth/login
POST /api/auth/register
```

### Users (Admin/Staff)
```
GET    /api/users?page=1&limit=20&role=TENANT
GET    /api/users/:id
PUT    /api/users/:id
DELETE /api/users/:id
```

### Dormitory Config (Admin only)
```
GET /api/config
PUT /api/config
```

### Contracts
```
GET /api/tenants/:id/contract
PUT /api/tenants/:id/contract
```

### Rooms
```
GET    /api/rooms?status=AVAILABLE&floor=1
POST   /api/rooms
GET    /api/rooms/:id
PUT    /api/rooms/:id
DELETE /api/rooms/:id
GET    /api/rooms/:id/history    # ประวัติผู้เช่า
```

### Tenants
```
GET    /api/tenants?status=ACTIVE
POST   /api/tenants
GET    /api/tenants/:id
PUT    /api/tenants/:id
DELETE /api/tenants/:id
POST   /api/tenants/:id/check-out
```

### Invoices
```
GET    /api/invoices?month=2&year=2025&status=PENDING
POST   /api/invoices
GET    /api/invoices/:id
PUT    /api/invoices/:id
POST   /api/invoices/:id/payment       # อัพโหลดสลิป
POST   /api/invoices/:id/verify        # Admin ตรวจสอบ
GET    /api/invoices/generate          # Preview
POST   /api/invoices/generate          # สร้างบิลทั้งหมด
```

### Maintenance
```
GET    /api/maintenance?status=PENDING
POST   /api/maintenance
GET    /api/maintenance/:id
PUT    /api/maintenance/:id
POST   /api/maintenance/:id/rating
```

### Announcements
```
GET    /api/announcements
POST   /api/announcements
PUT    /api/announcements/:id
DELETE /api/announcements/:id
```

### Staff (Admin only)
```
GET    /api/staff
POST   /api/staff
GET    /api/staff/:id
PUT    /api/staff/:id
DELETE /api/staff/:id
```

### Reports (Admin only)
```
GET /api/reports/revenue?startDate=2025-01-01&endDate=2025-01-31
GET /api/reports/occupancy
GET /api/reports/utilities?month=1&year=2025
GET /api/reports/export?type=revenue&format=excel
```

### Dashboard
```
GET /api/dashboard/stats
```

---

## 7. Routes/Pages (หน้าเว็บ)

### Public Routes
```
/                     # Landing Page
/login                # เข้าสู่ระบบ
/register             # ลงทะเบียน
/forgot-password      # ลืมรหัสผ่าน
```

### Admin Routes
```
/admin/dashboard              # แดชบอร์ด
/admin/rooms                  # จัดการห้อง
/admin/rooms/[id]            # รายละเอียดห้อง
/admin/tenants               # จัดการผู้เช่า
/admin/tenants/[id]          # รายละเอียดผู้เช่า
/admin/billing               # ระบบบิล
/admin/billing/invoices      # ใบแจ้งหนี้
/admin/billing/generate      # สร้างบิล
/admin/maintenance           # แจ้งซ่อม
/admin/announcements         # ประกาศ
/admin/reports               # รายงาน
/admin/settings              # ตั้งค่าทั่วไป
/admin/settings/dormitory    # ตั้งค่าหอพัก (ชื่อ, ค่าน้ำไฟ, ธนาคาร)
```

### Tenant Routes
```
/tenant/dashboard            # หน้าหลักผู้เช่า
/tenant/profile              # โปรไฟล์
/tenant/room                 # ข้อมูมห้อง
/tenant/invoices             # ใบแจ้งหนี้
/tenant/invoices/[id]        # รายละเอียดบิล
/tenant/payments             # ประวัติการชำระ
/tenant/maintenance          # แจ้งซ่อม
/tenant/maintenance/new      # สร้างคำขอซ่อม
/tenant/announcements        # ประกาศ
/contact                     # ติดต่อเจ้าหน้าที่
```

---

## 8. Business Logic (กฎทางธุรกิจ)

### 8.1 การคำนวณค่าเช่า
```typescript
// สูตรคำนวณค่าเช่า
async function calculateInvoice(
  room: Room,
  meters: Meters,
  config: DormitoryConfig
): Invoice {
  const waterUsage = meters.waterCurrent - meters.waterPrevious
  const electricUsage = meters.electricCurrent - meters.electricPrevious
  
  // ดึงค่าน้ำ/ไฟจาก DormitoryConfig
  const waterAmount = waterUsage * config.waterRate
  const electricAmount = electricUsage * config.electricRate
  
  const total = room.basePrice + waterAmount + electricAmount
  
  return {
    roomPrice: room.basePrice,
    waterUsage,
    waterAmount,
    electricUsage,
    electricAmount,
    totalAmount: total
  }
}
```

### 8.2 กฎการเปลี่ยนสถานะห้อง
- `AVAILABLE` → `RESERVED` (เมื่อมีการจอง)
- `RESERVED` → `OCCUPIED` (เมื่อ check-in)
- `OCCUPIED` → `AVAILABLE` (เมื่อ check-out และตรวจสอบห้องแล้ว)
- `AVAILABLE` → `MAINTENANCE` (เมื่อต้องการซ่อมบำรุง)
- `MAINTENANCE` → `AVAILABLE` (เมื่อซ่อมเสร็จ)

### 8.3 การแจ้งเตือน
- แจ้งเตือนก่อนกำหนดชำระ 3 วัน
- แจ้งเตือนเมื่อค้างชำระ
- แจ้งเตือนสัญญาใกล้หมดอายุ (30 วันก่อนหมด)

### 8.4 การแจ้งซ่อม
- ผู้เช่าสร้างคำขอ → ระบบส่งแจ้งเตือนไปที่ Staff
- Staff อนุมัติและมอบหมายงาน → ส่งให้ช่าง
- ช่างอัพเดทสถานะ → ผู้เช่าได้รับแจ้งเตือน
- ซ่อมเสร็จ → ผู้เช่าประเมินความพึงพอใจ

---

## 9. Technical Stack (100% FREE - Open Source)

### Core Framework (Free)
| Technology | Purpose | License |
|------------|---------|---------|
| **Next.js 15** | React Framework | MIT (Free) |
| **React 19** | UI Library | MIT (Free) |
| **TypeScript** | Type Safety | Apache 2.0 (Free) |

### Styling (Free)
| Technology | Purpose | License |
|------------|---------|---------|
| **Tailwind CSS** | CSS Framework | MIT (Free) |
| **shadcn/ui** | UI Components | MIT (Free) |
| **Lucide React** | Icons | ISC (Free) |

### Database & ORM (Free)
| Technology | Purpose | License |
|------------|---------|---------|
| **PostgreSQL** | Database | PostgreSQL License (Free) |
| **Prisma ORM** | Database ORM | Apache 2.0 (Free) |

### State & Form (Free)
| Technology | Purpose | License |
|------------|---------|---------|
| **Zustand** | Global State | MIT (Free) |
| **TanStack Query** | Server State | MIT (Free) |
| **React Hook Form** | Form Management | MIT (Free) |
| **Zod** | Schema Validation | MIT (Free) |

### Auth (Free)
| Technology | Purpose | License |
|------------|---------|---------|
| **NextAuth.js v5** | Authentication | ISC (Free) |
| **bcryptjs** | Password Hashing | MIT (Free) |

### Self-Hosted Services (No Cloud Fees)
```
File Upload:     Local filesystem / MinIO (S3-compatible, free)
Email:           Nodemailer + Gmail SMTP (free)
Notifications:   Web Push API (browser native, free)
Analytics:       Custom dashboard with Prisma
```

### Free Cloud Options (If needed)
```
Database:        Supabase Free Tier (500MB)
                 Railway Free Tier
                 Render Free Tier
Deployment:      Vercel Hobby (free)
                 Netlify (free)
```

### Total Cost: $0
✅ 100% Open Source
✅ No licensing fees
✅ Self-hostable
✅ Production-ready

---

## 10. Future Enhancements (ฟีเจอร์อนาคต)

- [ ] Mobile App (React Native)
- [ ] AI Chatbot สำหรับตอบคำถามผู้เช่า
- [ ] Smart IoT Integration (Smart Lock, Smart Meter)
- [ ] Multi-language Support (TH/EN)
- [ ] Insurance Integration
- [ ] Referral System
- [ ] Review & Rating System

---

**Version:** 1.1.0  
**Last Updated:** 2026-02-02
