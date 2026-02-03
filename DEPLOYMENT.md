# Dormitory Management System - Deployment Guide
# คู่มือการ Deploy ระบบจัดการหอพัก

## สิ่งที่ต้องมีก่อน Deploy

### 1. Server Requirements
- **Node.js**: เวอร์ชัน 20 ขึ้นไป
- **Database**: PostgreSQL 14 ขึ้นไป
- **Memory**:  minimum 512MB RAM
- **Storage**:  minimum 1GB

### 2. Environment Variables

สร้างไฟล์ `.env` จาก `.env.example`:

```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/dormitory_db"

# NextAuth
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="your-secret-key-here"

# UploadThing (สำหรับอัปโหลดไฟล์)
UPLOADTHING_APP_ID="your-uploadthing-app-id"
UPLOADTHING_SECRET="your-uploadthing-secret"

# App URL
NEXT_PUBLIC_APP_URL="https://your-domain.com"
```

## ขั้นตอนการ Deploy

### Step 1: Clone Repository
```bash
git clone <repository-url>
cd dormitory-management
cp .env.example .env
# แก้ไข .env ให้ถูกต้อง
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Setup Database
```bash
# สร้าง database
npx prisma db push

# หรือใช้ migration
npx prisma migrate deploy

# (Optional) Seed ข้อมูลเริ่มต้น
npx prisma db seed
```

### Step 4: Build Application
```bash
npm run build
```

### Step 5: Start Application
```bash
# Production mode
npm start

# หรือใช้ PM2
pm2 start npm --name "dormitory-app" -- start
```

## Deploy บน Vercel

1. เชื่อมต่อ GitHub Repository กับ Vercel
2. ตั้งค่า Environment Variables ใน Vercel Dashboard
3. ตั้งค่า Build Command: `prisma generate && next build`
4. Deploy!

## Deploy บน Docker

### Dockerfile
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx prisma generate
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

### docker-compose.yml
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/dormitory
      - NEXTAUTH_SECRET=your-secret
      - NEXTAUTH_URL=http://localhost:3000
    depends_on:
      - db
  
  db:
    image: postgres:15
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=dormitory
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

## การ Backup Database

### Manual Backup
```bash
pg_dump -U postgres -d dormitory_db > backup_$(date +%Y%m%d).sql
```

### Restore
```bash
psql -U postgres -d dormitory_db < backup_20240101.sql
```

## Troubleshooting

### Prisma Client Error
```bash
npx prisma generate
```

### Database Connection Error
- ตรวจสอบ `DATABASE_URL` ให้ถูกต้อง
- ตรวจสอบว่า PostgreSQL รันอยู่
- ตรวจสอบ firewall settings

### Build Error
```bash
# ล้าง cache
rm -rf .next
rm -rf node_modules
npm install
npm run build
```

## Security Checklist

- [ ] เปลี่ยน NEXTAUTH_SECRET ใน production
- [ ] ใช้ HTTPS
- [ ] ตั้งค่า CORS อย่างถูกต้อง
- [ ] สำรองข้อมูลสม่ำเสมอ
- [ ] อัปเดต dependencies อย่างสม่ำเสมอ

## Support

หากมีปัญหา ติดต่อ: support@dormitory.com
