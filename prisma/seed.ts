import 'dotenv/config';

async function main() {
  const { PrismaClient, UserRole, RoomType, RoomStatus, ContractStatus, InvoiceStatus, PaymentMethod, MaintenanceCategory, Priority, MaintenanceStatus, AnnouncementCategory } = await import('@prisma/client');
  const { PrismaPg } = await import('@prisma/adapter-pg');
  const { default: pg } = await import('pg');

  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);

  // @ts-ignore
  const prisma = new PrismaClient({ adapter });

  console.log('🌱 Starting seed...');

  // Clear existing data
  await prisma.announcement.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.maintenanceRequest.deleteMany();
  await prisma.tenant.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();
  await prisma.dormitoryConfig.deleteMany();

  // Create Dormitory Config (Singleton)
  const config = await prisma.dormitoryConfig.create({
    data: {
      name: 'หอพักสุขสบาย',
      address: '123 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110',
      phone: '02-123-4567',
      email: 'contact@suksabai.com',
      waterRate: 18.00,
      electricRate: 8.00,
      bankName: 'ธนาคารกสิกรไทย',
      accountNumber: '123-4-56789-0',
      accountName: 'หอพักสุขสบาย',
    },
  });
  console.log('✅ Dormitory config created:', config.name);

  // Helper to hash password
  const { hash } = await import('bcryptjs');
  const defaultPassword = await hash('password123', 12);

  // Create Admin User
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@dormitory.com',
      password: defaultPassword,
      firstName: 'ผู้ดูแล',
      lastName: 'ระบบ',
      phone: '081-234-5678',
      role: UserRole.ADMIN,
    },
  });
  console.log('✅ Admin user created:', adminUser.email);

  // Create Staff Users
  const staffUsers = await prisma.user.createMany({
    data: [
      {
        email: 'staff1@dormitory.com',
        password: defaultPassword,
        firstName: 'สมชาย',
        lastName: 'ใจดี',
        phone: '082-345-6789',
        role: UserRole.STAFF,
      },
      {
        email: 'staff2@dormitory.com',
        password: defaultPassword,
        firstName: 'สมหญิง',
        lastName: 'รักงาน',
        phone: '083-456-7890',
        role: UserRole.STAFF,
      },
    ],
  });
  console.log('✅ Staff users created:', staffUsers.count);

  // Create Staff records
  const staff1 = await prisma.user.findUnique({ where: { email: 'staff1@dormitory.com' } });
  const staff2 = await prisma.user.findUnique({ where: { email: 'staff2@dormitory.com' } });

  if (staff1) {
    await prisma.staff.create({
      data: {
        userId: staff1.id,
        position: 'พนักงานต้อนรับ',
        department: 'ฝ่ายบริการลูกค้า',
      },
    });
  }

  if (staff2) {
    await prisma.staff.create({
      data: {
        userId: staff2.id,
        position: 'ช่างซ่อมบำรุง',
        department: 'ฝ่ายซ่อมบำรุง',
      },
    });
  }
  console.log('✅ Staff records created');

  // Create Rooms
  const rooms = await prisma.room.createMany({
    data: [
      { roomNumber: '101', floor: 1, type: RoomType.STANDARD, basePrice: 3500, status: RoomStatus.OCCUPIED, amenities: ['AC', 'WiFi'], size: 20 },
      { roomNumber: '102', floor: 1, type: RoomType.STANDARD, basePrice: 3500, status: RoomStatus.AVAILABLE, amenities: ['AC', 'WiFi'], size: 20 },
      { roomNumber: '103', floor: 1, type: RoomType.DELUXE, basePrice: 4500, status: RoomStatus.OCCUPIED, amenities: ['AC', 'TV', 'Fridge', 'WiFi'], size: 25 },
      { roomNumber: '201', floor: 2, type: RoomType.STANDARD, basePrice: 3500, status: RoomStatus.AVAILABLE, amenities: ['AC', 'WiFi'], size: 20 },
      { roomNumber: '202', floor: 2, type: RoomType.DELUXE, basePrice: 4500, status: RoomStatus.OCCUPIED, amenities: ['AC', 'TV', 'Fridge', 'WiFi'], size: 25 },
      { roomNumber: '203', floor: 2, type: RoomType.SUITE, basePrice: 6000, status: RoomStatus.RESERVED, amenities: ['AC', 'TV', 'Fridge', 'WiFi', 'Sofa'], size: 35 },
      { roomNumber: '301', floor: 3, type: RoomType.STANDARD, basePrice: 3500, status: RoomStatus.MAINTENANCE, amenities: ['AC', 'WiFi'], size: 20 },
      { roomNumber: '302', floor: 3, type: RoomType.DELUXE, basePrice: 4500, status: RoomStatus.AVAILABLE, amenities: ['AC', 'TV', 'Fridge', 'WiFi'], size: 25 },
    ],
  });
  console.log('✅ Rooms created:', rooms.count);

  // Create Tenant Users
  const tenantUsers = await prisma.user.createMany({
    data: [
      {
        email: 'tenant1@example.com',
        password: defaultPassword,
        firstName: 'ประเสริฐ',
        lastName: 'มีทรัพย์',
        phone: '084-567-8901',
        role: UserRole.TENANT,
      },
      {
        email: 'tenant2@example.com',
        password: defaultPassword,
        firstName: 'มานี',
        lastName: 'มานะ',
        phone: '085-678-9012',
        role: UserRole.TENANT,
      },
      {
        email: 'tenant3@example.com',
        password: defaultPassword,
        firstName: 'สมศรี',
        lastName: 'สวยงาม',
        phone: '086-789-0123',
        role: UserRole.TENANT,
      },
    ],
  });
  console.log('✅ Tenant users created:', tenantUsers.count);

  // Get created users and rooms for relationships
  const tenantUser1 = await prisma.user.findUnique({ where: { email: 'tenant1@example.com' } });
  const tenantUser2 = await prisma.user.findUnique({ where: { email: 'tenant2@example.com' } });
  const tenantUser3 = await prisma.user.findUnique({ where: { email: 'tenant3@example.com' } });
  const room101 = await prisma.room.findUnique({ where: { roomNumber: '101' } });
  const room103 = await prisma.room.findUnique({ where: { roomNumber: '103' } });
  const room202 = await prisma.room.findUnique({ where: { roomNumber: '202' } });

  // Create Tenants with Contracts
  if (tenantUser1 && room101) {
    const tenant1 = await prisma.tenant.create({
      data: {
        userId: tenantUser1.id,
        roomId: room101.id,
        idCardNumber: '1234567890123',
        emergencyContact: 'คุณแม่',
        emergencyPhone: '087-890-1234',
      },
    });

    await prisma.contract.create({
      data: {
        tenantId: tenant1.id,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31'),
        depositAmount: 7000,
        status: ContractStatus.ACTIVE,
      },
    });
  }

  if (tenantUser2 && room103) {
    const tenant2 = await prisma.tenant.create({
      data: {
        userId: tenantUser2.id,
        roomId: room103.id,
        idCardNumber: '2345678901234',
        emergencyContact: 'คุณพ่อ',
        emergencyPhone: '088-901-2345',
      },
    });

    await prisma.contract.create({
      data: {
        tenantId: tenant2.id,
        startDate: new Date('2024-03-01'),
        endDate: new Date('2025-02-28'),
        depositAmount: 9000,
        status: ContractStatus.ACTIVE,
      },
    });
  }

  if (tenantUser3 && room202) {
    const tenant3 = await prisma.tenant.create({
      data: {
        userId: tenantUser3.id,
        roomId: room202.id,
        idCardNumber: '3456789012345',
        emergencyContact: 'เพื่อน',
        emergencyPhone: '089-012-3456',
      },
    });

    await prisma.contract.create({
      data: {
        tenantId: tenant3.id,
        startDate: new Date('2024-06-01'),
        endDate: new Date('2025-05-31'),
        depositAmount: 9000,
        status: ContractStatus.ACTIVE,
      },
    });
  }
  console.log('✅ Tenants and contracts created');

  // Create Invoices
  const tenant1Record = await prisma.tenant.findFirst({ where: { user: { email: 'tenant1@example.com' } } });
  const tenant2Record = await prisma.tenant.findFirst({ where: { user: { email: 'tenant2@example.com' } } });

  if (tenant1Record) {
    await prisma.invoice.create({
      data: {
        invoiceNumber: 'INV-202401-001',
        month: 1,
        year: 2024,
        roomPrice: 3500,
        waterPrevious: 100,
        waterCurrent: 110,
        waterUsage: 10,
        waterAmount: 180,
        electricPrevious: 500,
        electricCurrent: 650,
        electricUsage: 150,
        electricAmount: 1200,
        additionalFees: 0,
        discount: 0,
        totalAmount: 4880,
        status: InvoiceStatus.PAID,
        paidAt: new Date('2024-01-05'),
        paidAmount: 4880,
        paymentMethod: PaymentMethod.BANK_TRANSFER,
        tenantId: tenant1Record.id,
        dueDate: new Date('2024-01-10'),
        verifiedBy: adminUser.id,
        verifiedAt: new Date('2024-01-06'),
      },
    });

    await prisma.invoice.create({
      data: {
        invoiceNumber: 'INV-202402-001',
        month: 2,
        year: 2024,
        roomPrice: 3500,
        waterPrevious: 110,
        waterCurrent: 120,
        waterUsage: 10,
        waterAmount: 180,
        electricPrevious: 650,
        electricCurrent: 780,
        electricUsage: 130,
        electricAmount: 1040,
        additionalFees: 0,
        discount: 0,
        totalAmount: 4720,
        status: InvoiceStatus.PENDING,
        tenantId: tenant1Record.id,
        dueDate: new Date('2024-02-10'),
      },
    });
  }

  if (tenant2Record) {
    await prisma.invoice.create({
      data: {
        invoiceNumber: 'INV-202403-001',
        month: 3,
        year: 2024,
        roomPrice: 4500,
        waterPrevious: 50,
        waterCurrent: 65,
        waterUsage: 15,
        waterAmount: 270,
        electricPrevious: 200,
        electricCurrent: 380,
        electricUsage: 180,
        electricAmount: 1440,
        additionalFees: 0,
        discount: 0,
        totalAmount: 6210,
        status: InvoiceStatus.PENDING_VERIFICATION,
        paidAt: new Date('2024-03-08'),
        paidAmount: 6210,
        paymentMethod: PaymentMethod.BANK_TRANSFER,
        slipImageUrl: '/uploads/slips/slip-001.jpg',
        tenantId: tenant2Record.id,
        dueDate: new Date('2024-03-10'),
      },
    });
  }
  console.log('✅ Invoices created');

  // Create Maintenance Requests
  if (room101) {
    await prisma.maintenanceRequest.create({
      data: {
        title: 'ก๊อกน้ำรั่ว',
        description: 'ก๊อกน้ำในห้องน้ำรั่ว ต้องการช่างมาซ่อม',
        category: MaintenanceCategory.PLUMBING,
        priority: Priority.MEDIUM,
        status: MaintenanceStatus.COMPLETED,
        roomId: room101.id,
        requestedBy: tenant1Record?.id || '',
        assignedTo: staff2?.id,
        completedAt: new Date('2024-01-15'),
        cost: 500,
        rating: 5,
        feedback: 'ช่างมาซ่อมเร็วมาก ทำงานดีค่ะ',
      },
    });
  }

  if (room103) {
    await prisma.maintenanceRequest.create({
      data: {
        title: 'แอร์ไม่เย็น',
        description: 'แอร์ในห้องทำงานแต่ไม่เย็น คิดว่าน้ำยาหมด',
        category: MaintenanceCategory.APPLIANCE,
        priority: Priority.HIGH,
        status: MaintenanceStatus.IN_PROGRESS,
        roomId: room103.id,
        requestedBy: tenant2Record?.id || '',
        assignedTo: staff2?.id,
      },
    });
  }

  const room301 = await prisma.room.findUnique({ where: { roomNumber: '301' } });
  if (room301) {
    await prisma.maintenanceRequest.create({
      data: {
        title: 'ทาสีผนังใหม่',
        description: 'ผนังห้องมีรอยแตก ต้องการซ่อมแซมและทาสีใหม่',
        category: MaintenanceCategory.STRUCTURAL,
        priority: Priority.LOW,
        status: MaintenanceStatus.PENDING,
        roomId: room301.id,
        requestedBy: adminUser.id,
      },
    });
  }
  console.log('✅ Maintenance requests created');

  // Create Announcements
  await prisma.announcement.createMany({
    data: [
      {
        title: 'ประกาศ: งดจ่ายน้ำประปา',
        content: 'ขอแจ้งให้ทราบว่าวันที่ 15 กุมภาพันธ์ 2567 จะมีการซ่อมบำรุงท่อประปาหลัก ทำให้ไม่มีน้ำใช้ตั้งแต่เวลา 09:00-17:00 น.',
        category: AnnouncementCategory.MAINTENANCE,
        priority: Priority.HIGH,
        isPinned: true,
        createdBy: adminUser.id,
        expiresAt: new Date('2024-02-20'),
      },
      {
        title: 'แจ้งเตือนการชำระค่าเช่า',
        content: 'กรุณาชำระค่าเช่าประจำเดือนกุมภาพันธ์ ภายในวันที่ 10 กุมภาพันธ์ 2567',
        category: AnnouncementCategory.PAYMENT,
        priority: Priority.MEDIUM,
        isPinned: false,
        createdBy: adminUser.id,
        expiresAt: new Date('2024-02-15'),
      },
      {
        title: 'ตรุษจีน 2567',
        content: 'สุขสันต์วันตรุษจีน ขอให้ทุกท่านมีความสุข ร่ำรวย ตลอดปี',
        category: AnnouncementCategory.EVENT,
        priority: Priority.LOW,
        isPinned: false,
        createdBy: adminUser.id,
        expiresAt: new Date('2024-02-15'),
      },
    ],
  });
  console.log('✅ Announcements created');

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Test Accounts:');
  console.log('  Admin: admin@dormitory.com');
  console.log('  Staff: staff1@dormitory.com, staff2@dormitory.com');
  console.log('  Tenant: tenant1@example.com, tenant2@example.com, tenant3@example.com');
  console.log('  (Password: ใช้ "password" หรือตามที่กำหนดใน auth system)');

  await prisma.$disconnect();
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
