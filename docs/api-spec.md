# Dormitory Management System - API Specification
# ระบบจัดการหอพัก - เอกสาร API

---

## Base URL
```
Development: http://localhost:3000/api
Production:  https://your-domain.com/api
```

---

## Authentication

All endpoints (except public) require Bearer token in header:
```http
Authorization: Bearer <jwt_token>
```

### Auth Endpoints (Public)

#### POST `/auth/login`
Login user

**Request:**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@example.com",
      "firstName": "สมชาย",
      "lastName": "ใจดี",
      "role": "ADMIN",
      "avatar": "https://..."
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Error 401:**
```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

---

#### POST `/auth/register`
Register new tenant (self-registration)

**Request:**
```json
{
  "email": "tenant@example.com",
  "password": "password123",
  "firstName": "สมหญิง",
  "lastName": "รักเรียน",
  "phone": "0812345678"
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "token": "eyJhbGci..."
  }
}
```

---

## Users (Admin/Staff only)

### GET `/users`
List all users with pagination

**Query Parameters:**
```
?page=1&limit=20&role=TENANT&search=สมชาย
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "uuid",
        "email": "tenant@example.com",
        "firstName": "สมชาย",
        "lastName": "ใจดี",
        "role": "TENANT",
        "phone": "0812345678",
        "avatar": "https://...",
        "createdAt": "2025-01-15T08:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

---

### GET `/users/:id`
Get user details

**Response 200:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "tenant@example.com",
      "firstName": "สมชาย",
      "lastName": "ใจดี",
      "role": "TENANT",
      "phone": "0812345678",
      "avatar": "https://...",
      "tenant": {
        "id": "tenant-uuid",
        "idCardNumber": "1234567890123",
        "emergencyContact": "คุณแม่",
        "emergencyPhone": "0898765432",
        "room": {
          "id": "room-uuid",
          "roomNumber": "101"
        }
      }
    }
  }
}
```

---

### PUT `/users/:id`
Update user

**Request:**
```json
{
  "firstName": "สมชัย",
  "lastName": "ใจดี",
  "phone": "0811111111"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "user": { ...updated... }
  }
}
```

---

### DELETE `/users/:id`
Delete user (Admin only)

**Response 200:**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

---

## Dormitory Config (Admin only)

### GET `/config`
Get dormitory configuration

**Response 200:**
```json
{
  "success": true,
  "data": {
    "config": {
      "id": "config-uuid",
      "name": "หอพักสุขใจ",
      "address": "123 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110",
      "phone": "02-123-4567",
      "email": "contact@sukjai-dorm.com",
      "logoUrl": "https://...",
      "waterRate": 18.00,
      "electricRate": 8.00,
      "bankName": "ธนาคารกสิกรไทย",
      "accountNumber": "123-4-56789-0",
      "accountName": "นายสมชาย ใจดี"
    }
  }
}
```

---

### PUT `/config`
Update dormitory configuration

**Request:**
```json
{
  "name": "หอพักสุขใจ 2",
  "address": "456 ถนนเพชรบุรี...",
  "phone": "02-999-9999",
  "waterRate": 20.00,
  "electricRate": 8.50,
  "bankName": "ธนาคารไทยพาณิชย์",
  "accountNumber": "987-6-54321-0",
  "accountName": "บจก. สุขใจ พร็อพเพอร์ตี้"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "config": { ...updated... }
  }
}
```

---

## Rooms

### GET `/rooms`
List all rooms

**Query Parameters:**
```
?status=AVAILABLE&floor=1&type=STANDARD&search=101
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "rooms": [
      {
        "id": "room-uuid",
        "roomNumber": "101",
        "floor": 1,
        "type": "STANDARD",
        "size": 25.5,
        "basePrice": 3500.00,
        "status": "AVAILABLE",
        "amenities": ["AC", "TV", "Fridge", "WiFi"],
        "description": "ห้องมุม วิวดี",
        "images": ["https://...", "https://..."],
        "tenant": null,
        "createdAt": "2025-01-01T00:00:00Z"
      },
      {
        "id": "room-uuid-2",
        "roomNumber": "102",
        "floor": 1,
        "type": "DELUXE",
        "basePrice": 4500.00,
        "status": "OCCUPIED",
        "tenant": {
          "id": "tenant-uuid",
          "user": {
            "firstName": "สมชาย",
            "lastName": "ใจดี"
          }
        }
      }
    ]
  }
}
```

---

### POST `/rooms`
Create new room (Admin/Staff)

**Request:**
```json
{
  "roomNumber": "205",
  "floor": 2,
  "type": "DELUXE",
  "size": 30.0,
  "basePrice": 4500.00,
  "amenities": ["AC", "TV", "Fridge", "WiFi", "WaterHeater"],
  "description": "ห้องใหญ่ วิวสระว่ายน้ำ"
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "room": { ...created... }
  }
}
```

---

### GET `/rooms/:id`
Get room details

**Response 200:**
```json
{
  "success": true,
  "data": {
    "room": {
      "id": "room-uuid",
      "roomNumber": "101",
      "floor": 1,
      "type": "STANDARD",
      "size": 25.5,
      "basePrice": 3500.00,
      "status": "OCCUPIED",
      "amenities": ["AC", "TV", "Fridge", "WiFi"],
      "description": "ห้องมุม วิวดี",
      "images": ["https://..."],
      "tenant": {
        "id": "tenant-uuid",
        "user": {
          "id": "user-uuid",
          "firstName": "สมชาย",
          "lastName": "ใจดี",
          "phone": "0812345678"
        },
        "contract": {
          "startDate": "2025-01-01",
          "endDate": "2025-12-31"
        }
      },
      "history": [
        {
          "tenant": { ... },
          "checkIn": "2024-01-01",
          "checkOut": "2024-12-31"
        }
      ]
    }
  }
}
```

---

### PUT `/rooms/:id`
Update room

**Request:**
```json
{
  "basePrice": 3800.00,
  "amenities": ["AC", "TV", "Fridge", "WiFi", "Microwave"],
  "status": "MAINTENANCE"
}
```

---

### DELETE `/rooms/:id`
Delete room (only if no tenant history)

---

### GET `/rooms/:id/history`
Get room tenant history

**Response 200:**
```json
{
  "success": true,
  "data": {
    "history": [
      {
        "id": "tenant-uuid-1",
        "user": {
          "firstName": "สมชาย",
          "lastName": "ใจดี"
        },
        "contract": {
          "startDate": "2024-01-01",
          "endDate": "2024-12-31",
          "status": "TERMINATED"
        },
        "checkOutDate": "2024-12-31",
        "notes": "ย้ายออกตามสัญญา"
      },
      {
        "id": "tenant-uuid-2",
        "user": {
          "firstName": "สมหญิง",
          "lastName": "รักเรียน"
        },
        "contract": {
          "startDate": "2025-01-01",
          "endDate": "2025-12-31",
          "status": "ACTIVE"
        },
        "checkOutDate": null,
        "notes": null
      }
    ]
  }
}
```

---

## Tenants

### GET `/tenants`
List all tenants

**Query Parameters:**
```
?status=ACTIVE&roomId=uuid&search=สมชาย
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "tenants": [
      {
        "id": "tenant-uuid",
        "user": {
          "id": "user-uuid",
          "firstName": "สมชาย",
          "lastName": "ใจดี",
          "email": "tenant@example.com",
          "phone": "0812345678"
        },
        "idCardNumber": "1234567890123",
        "room": {
          "id": "room-uuid",
          "roomNumber": "101"
        },
        "contract": {
          "startDate": "2025-01-01",
          "endDate": "2025-12-31",
          "status": "ACTIVE"
        },
        "createdAt": "2025-01-01T00:00:00Z"
      }
    ]
  }
}
```

---

### POST `/tenants`
Register new tenant and assign room

**Request:**
```json
{
  "user": {
    "email": "newtenant@example.com",
    "password": "password123",
    "firstName": "สมหญิง",
    "lastName": "รักเรียน",
    "phone": "0898765432"
  },
  "idCardNumber": "9876543210987",
  "idCardImage": "https://...",
  "emergencyContact": "คุณแม่",
  "emergencyPhone": "0811111111",
  "roomId": "room-uuid",
  "contract": {
    "startDate": "2025-02-01",
    "endDate": "2026-01-31",
    "depositAmount": 7000.00
  }
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "tenant": { ... },
    "user": { ... },
    "contract": { ... }
  }
}
```

---

### GET `/tenants/:id`
Get tenant details

**Response 200:**
```json
{
  "success": true,
  "data": {
    "tenant": {
      "id": "tenant-uuid",
      "user": { ... },
      "idCardNumber": "1234567890123",
      "idCardImage": "https://...",
      "emergencyContact": "คุณแม่",
      "emergencyPhone": "0898765432",
      "room": {
        "id": "room-uuid",
        "roomNumber": "101",
        "basePrice": 3500.00
      },
      "contract": {
        "id": "contract-uuid",
        "startDate": "2025-01-01",
        "endDate": "2025-12-31",
        "depositAmount": 7000.00,
        "status": "ACTIVE",
        "documentUrl": "https://..."
      },
      "invoices": [
        { "month": 1, "year": 2025, "totalAmount": 4200, "status": "PAID" },
        { "month": 2, "year": 2025, "totalAmount": 4350, "status": "PENDING" }
      ]
    }
  }
}
```

---

### PUT `/tenants/:id`
Update tenant info

**Request:**
```json
{
  "emergencyContact": "คุณพ่อ",
  "emergencyPhone": "0822222222",
  "idCardImage": "https://new-image..."
}
```

---

### POST `/tenants/:id/check-out`
Process tenant check-out

**Request:**
```json
{
  "checkOutDate": "2025-06-30",
  "returnDeposit": 6500.00,
  "deductionReason": "ซ่อมแอร์ 500 บาท",
  "notes": "ห้องสภาพดี"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "tenant": { ...updated... },
    "room": { "status": "AVAILABLE" },
    "contract": { "status": "TERMINATED" }
  }
}
```

---

## Contracts

### GET `/tenants/:id/contract`
Get tenant contract details

**Response 200:**
```json
{
  "success": true,
  "data": {
    "contract": {
      "id": "contract-uuid",
      "tenantId": "tenant-uuid",
      "startDate": "2025-01-01",
      "endDate": "2025-12-31",
      "depositAmount": 7000.00,
      "status": "ACTIVE",
      "documentUrl": "https://...",
      "createdAt": "2025-01-01T00:00:00Z",
      "tenant": {
        "id": "tenant-uuid",
        "user": {
          "firstName": "สมชาย",
          "lastName": "ใจดี"
        },
        "room": {
          "roomNumber": "101"
        }
      }
    }
  }
}
```

---

### PUT `/tenants/:id/contract`
Update tenant contract

**Request:**
```json
{
  "startDate": "2025-01-01",
  "endDate": "2026-12-31",
  "depositAmount": 8000.00,
  "documentUrl": "https://..."
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "contract": { ...updated... }
  }
}
```

---

## Invoices

### GET `/invoices`
List all invoices

**Query Parameters:**
```
?month=2&year=2025&status=PENDING&tenantId=uuid
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "invoices": [
      {
        "id": "invoice-uuid",
        "invoiceNumber": "INV-2025-02-001",
        "month": 2,
        "year": 2025,
        "roomPrice": 3500.00,
        "waterPrevious": 125.0,
        "waterCurrent": 142.0,
        "waterUsage": 17.0,
        "waterAmount": 306.00,
        "electricPrevious": 4589.0,
        "electricCurrent": 4723.0,
        "electricUsage": 134.0,
        "electricAmount": 1072.00,
        "additionalFees": 0,
        "discount": 0,
        "totalAmount": 4878.00,
        "status": "PENDING",
        "dueDate": "2025-02-05",
        "tenant": {
          "id": "tenant-uuid",
          "user": { "firstName": "สมชาย", "lastName": "ใจดี" },
          "room": { "roomNumber": "101" }
        }
      }
    ]
  }
}
```

---

### POST `/invoices`
Create new invoice

**Request:**
```json
{
  "tenantId": "tenant-uuid",
  "month": 2,
  "year": 2025,
  "waterCurrent": 142.0,
  "electricCurrent": 4723.0,
  "additionalFees": 200.00,
  "discount": 0,
  "dueDate": "2025-02-05"
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "invoice": {
      "id": "invoice-uuid",
      "invoiceNumber": "INV-2025-02-001",
      "month": 2,
      "year": 2025,
      "roomPrice": 3500.00,
      "waterPrevious": 125.0,
      "waterCurrent": 142.0,
      "waterUsage": 17.0,
      "waterAmount": 306.00,
      "electricPrevious": 4589.0,
      "electricCurrent": 4723.0,
      "electricUsage": 134.0,
      "electricAmount": 1072.00,
      "additionalFees": 200.00,
      "discount": 0,
      "totalAmount": 5078.00,
      "status": "PENDING",
      "dueDate": "2025-02-05",
      "createdAt": "2025-02-01T00:00:00Z"
    }
  }
}
```

---

### GET `/invoices/:id`
Get invoice details

---

### PUT `/invoices/:id`
Update invoice (before payment)

---

### POST `/invoices/:id/payment`
Submit payment with slip upload

**Request (multipart/form-data):**
```
slipImage: File (image)
paidAmount: 4878.00
paymentMethod: BANK_TRANSFER
notes: "โอนจากบัญชีกสิกร"
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "invoice": {
      "id": "invoice-uuid",
      "status": "PENDING_VERIFICATION",
      "slipImageUrl": "https://...",
      "paidAmount": 4878.00,
      "paymentMethod": "BANK_TRANSFER",
      "notes": "โอนจากบัญชีกสิกร",
      "submittedAt": "2025-02-03T14:30:00Z"
    }
  }
}
```

---

### POST `/invoices/:id/verify`
Admin verify payment (Admin only)

**Request:**
```json
{
  "status": "PAID",  // or "REJECTED"
  "notes": "ตรวจสอบถูกต้อง"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "invoice": {
      "id": "invoice-uuid",
      "status": "PAID",
      "verifiedBy": "admin-uuid",
      "verifiedAt": "2025-02-03T15:00:00Z",
      "notes": "ตรวจสอบถูกต้อง"
    }
  }
}
```

---

### GET `/invoices/generate`
Preview invoice generation for next month

**Query Parameters:**
```
?month=3&year=2025
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "preview": [
      {
        "tenantId": "tenant-uuid",
        "tenantName": "สมชาย ใจดี",
        "roomNumber": "101",
        "waterCurrent": 142,
        "electricCurrent": 4723,
        "estimatedTotal": 4878.00
      }
    ],
    "totalInvoices": 45,
    "totalAmount": 215000.00
  }
}
```

---

### POST `/invoices/generate`
Generate invoices for all active tenants

**Request:**
```json
{
  "month": 3,
  "year": 2025,
  "dueDate": "2025-03-05"
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "generated": 45,
    "invoices": [ ... ]
  }
}
```

---

## Staff (Admin only)

### GET `/staff`
List all staff members

**Response 200:**
```json
{
  "success": true,
  "data": {
    "staff": [
      {
        "id": "staff-uuid",
        "user": {
          "id": "user-uuid",
          "email": "staff@example.com",
          "firstName": "สมศักดิ์",
          "lastName": "ช่างซ่อม",
          "phone": "0812345678",
          "avatar": "https://..."
        },
        "position": "ช่างเทคนิค",
        "department": "maintenance",
        "isActive": true,
        "createdAt": "2025-01-01T00:00:00Z"
      }
    ]
  }
}
```

---

### POST `/staff`
Create new staff member

**Request:**
```json
{
  "user": {
    "email": "newstaff@example.com",
    "password": "password123",
    "firstName": "สมศรี",
    "lastName": "พนักงานต้อนรับ",
    "phone": "0898765432"
  },
  "position": "พนักงานต้อนรับ",
  "department": "frontdesk"
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "staff": { ...created... },
    "user": { ... }
  }
}
```

---

### GET `/staff/:id`
Get staff details

**Response 200:**
```json
{
  "success": true,
  "data": {
    "staff": {
      "id": "staff-uuid",
      "user": { ... },
      "position": "ช่างเทคนิค",
      "department": "maintenance",
      "isActive": true,
      "maintenanceRequests": [
        {
          "id": "req-uuid",
          "title": "ซ่อมแอร์",
          "status": "COMPLETED",
          "completedAt": "2025-02-01T00:00:00Z"
        }
      ]
    }
  }
}
```

---

### PUT `/staff/:id`
Update staff member

**Request:**
```json
{
  "position": "หัวหน้าช่าง",
  "department": "maintenance",
  "isActive": true
}
```

---

### DELETE `/staff/:id`
Remove staff member (soft delete - set isActive: false)

**Response 200:**
```json
{
  "success": true,
  "message": "Staff member deactivated"
}
```

---

## Maintenance Requests

### GET `/maintenance`
List all maintenance requests

**Query Parameters:**
```
?status=PENDING&priority=HIGH&roomId=uuid
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "requests": [
      {
        "id": "maintenance-uuid",
        "title": "แอร์ไม่เย็น",
        "description": "เปิดแอร์ทั้งวันแต่ห้องยังร้อน",
        "category": "APPLIANCE",
        "priority": "HIGH",
        "status": "PENDING",
        "images": ["https://..."],
        "room": {
          "id": "room-uuid",
          "roomNumber": "101"
        },
        "requestedBy": {
          "id": "user-uuid",
          "firstName": "สมชาย",
          "lastName": "ใจดี"
        },
        "assignedTo": null,
        "createdAt": "2025-02-03T10:00:00Z"
      }
    ]
  }
}
```

---

### POST `/maintenance`
Create maintenance request (Tenant/Admin)

**Request:**
```json
{
  "title": "น้ำรั่วในห้องน้ำ",
  "description": "ก๊อกน้ำรั่วตลอดเวลา",
  "category": "PLUMBING",
  "priority": "MEDIUM",
  "images": ["https://...", "https://..."]
}
```

**Note:** For tenants, `roomId` is auto-detected from their assigned room.

---

### GET `/maintenance/:id`
Get maintenance request details

---

### PUT `/maintenance/:id`
Update maintenance request

**Request (Staff update status):**
```json
{
  "status": "IN_PROGRESS",
  "assignedTo": "staff-uuid"
}
```

**Request (Complete with cost):**
```json
{
  "status": "COMPLETED",
  "cost": 500.00
}
```

---

### POST `/maintenance/:id/rating`
Tenant rate completed maintenance

**Request:**
```json
{
  "rating": 5,
  "feedback": "ช่างมาเร็ว ซ่อมดีมากค่ะ"
}
```

---

## Announcements

### GET `/announcements`
List all announcements

**Query Parameters:**
```
?category=GENERAL&pinned=true
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "announcements": [
      {
        "id": "announcement-uuid",
        "title": "แจ้งงานซ่อมบำรุงระบบไฟฟ้า",
        "content": "วันที่ 10 กุมภาพันธ์ จะมีการตัดไฟชั่วคราว...",
        "category": "MAINTENANCE",
        "priority": "HIGH",
        "isPinned": true,
        "createdBy": {
          "firstName": "ผู้จัดการ",
          "lastName": "ใหญ่"
        },
        "createdAt": "2025-02-01T00:00:00Z",
        "expiresAt": "2025-02-10T00:00:00Z"
      }
    ]
  }
}
```

---

### POST `/announcements`
Create announcement (Admin only)

**Request:**
```json
{
  "title": "กำหนดการจ่ายค่าเช่า",
  "content": "กรุณาชำระค่าเช่าภายในวันที่ 5 ของทุกเดือน...",
  "category": "PAYMENT",
  "priority": "MEDIUM",
  "isPinned": true,
  "expiresAt": "2025-12-31T23:59:59Z"
}
```

---

### PUT `/announcements/:id`
Update announcement

---

### DELETE `/announcements/:id`
Delete announcement

---

## Reports (Admin only)

### GET `/reports/revenue`
Revenue report

**Query Parameters:**
```
?startDate=2025-01-01&endDate=2025-01-31
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "period": {
      "start": "2025-01-01",
      "end": "2025-01-31"
    },
    "summary": {
      "totalRevenue": 215000.00,
      "totalPaid": 198000.00,
      "totalPending": 17000.00,
      "totalOverdue": 0
    },
    "byRoom": [
      { "roomNumber": "101", "revenue": 4878.00, "paid": 4878.00 }
    ],
    "daily": [
      { "date": "2025-01-05", "amount": 15000.00 },
      { "date": "2025-01-06", "amount": 8000.00 }
    ]
  }
}
```

---

### GET `/reports/occupancy`
Occupancy statistics

**Response 200:**
```json
{
  "success": true,
  "data": {
    "totalRooms": 50,
    "available": 5,
    "occupied": 42,
    "maintenance": 3,
    "occupancyRate": 84.0,
    "byFloor": [
      { "floor": 1, "total": 10, "occupied": 9 },
      { "floor": 2, "total": 10, "occupied": 8 }
    ],
    "byType": [
      { "type": "STANDARD", "total": 30, "occupied": 25 },
      { "type": "DELUXE", "total": 15, "occupied": 14 },
      { "type": "SUITE", "total": 5, "occupied": 3 }
    ]
  }
}
```

---

### GET `/reports/utilities`
Utilities usage report

**Query Parameters:**
```
?month=1&year=2025
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "month": 1,
    "year": 2025,
    "water": {
      "totalUsage": 850.5,
      "totalAmount": 15309.00,
      "averagePerRoom": 17.0,
      "highestUsage": { "roomNumber": "205", "usage": 45.0 }
    },
    "electric": {
      "totalUsage": 6500.0,
      "totalAmount": 52000.00,
      "averagePerRoom": 130.0,
      "highestUsage": { "roomNumber": "301", "usage": 350.0 }
    }
  }
}
```

---

### GET `/reports/export`
Export report to Excel/PDF

**Query Parameters:**
```
?type=revenue&format=excel&startDate=2025-01-01&endDate=2025-01-31
```

**Response:** File download

---

## Dashboard

### GET `/dashboard/stats`
Get dashboard statistics

**Response 200:**
```json
{
  "success": true,
  "data": {
    "rooms": {
      "total": 50,
      "available": 5,
      "occupied": 42,
      "maintenance": 3
    },
    "tenants": {
      "total": 42,
      "active": 42,
      "expiringSoon": 3
    },
    "invoices": {
      "thisMonth": {
        "total": 215000.00,
        "paid": 180000.00,
        "pending": 35000.00,
        "overdue": 0
      },
      "pendingCount": 12
    },
    "maintenance": {
      "pending": 5,
      "inProgress": 3,
      "completedThisMonth": 15
    },
    "recentActivity": [
      {
        "type": "PAYMENT",
        "description": "สมชาย ใจดี ชำระค่าเช่า ฿4,878",
        "timestamp": "2025-02-03T14:30:00Z"
      },
      {
        "type": "MAINTENANCE",
        "description": "แจ้งซ่อมใหม่: แอร์ไม่เย็น ห้อง 101",
        "timestamp": "2025-02-03T10:00:00Z"
      }
    ]
  }
}
```

---

## Error Responses

### Standard Error Format
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": { }
}
```

### Common Error Codes
| Status | Code | Description |
|--------|------|-------------|
| 400 | `BAD_REQUEST` | Invalid input data |
| 401 | `UNAUTHORIZED` | Missing or invalid token |
| 403 | `FORBIDDEN` | No permission |
| 404 | `NOT_FOUND` | Resource not found |
| 409 | `CONFLICT` | Resource already exists |
| 422 | `VALIDATION_ERROR` | Validation failed |
| 500 | `INTERNAL_ERROR` | Server error |

### Example Errors

**Validation Error (422):**
```json
{
  "success": false,
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": {
    "email": ["Email is required", "Invalid email format"],
    "phone": ["Phone must be 10 digits"]
  }
}
```

**Conflict Error (409):**
```json
{
  "success": false,
  "error": "Room number 101 already exists",
  "code": "ROOM_EXISTS"
}
```

---

## Pagination

All list endpoints support pagination:

**Query Parameters:**
```
?page=1&limit=20
```

**Response:**
```json
{
  "success": true,
  "data": { ... },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

---

## Rate Limiting

- Authentication: 5 requests per minute
- Other endpoints: 100 requests per minute per user

**Rate Limit Headers:**
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1706784000
```

---

**Version:** 1.0.0  
**Last Updated:** 2025-02-02
