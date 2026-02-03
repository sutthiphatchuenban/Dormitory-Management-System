# Contributing to Dormitory Management System

ขอบคุณที่สนใจมีส่วนร่วมในโครงการนี้! เอกสารนี้อธิบายวิธีการ Contribute ให้กับระบบจัดการหอพัก

## 🌟 วิธีการมีส่วนร่วม

### 1. รายงาน Bug
- ใช้ GitHub Issues
- อธิบายปัญหาอย่างละเอียด
- แนบภาพหน้าจอ (ถ้ามี)
- ระบุขั้นตอนการ reproduce

### 2. แนะนำ Feature ใหม่
- เปิด Issue ประเภท "Feature Request"
- อธิบายว่าทำไมถึงมีประโยชน์
- ถ้ามี wireframe หรือ mockup จะดีมาก

### 3. ส่ง Pull Request
1. Fork repository
2. สร้าง branch ใหม่: `git checkout -b feature/your-feature-name`
3. Commit การเปลี่ยนแปลง: `git commit -m 'Add some feature'`
4. Push ไปยัง branch: `git push origin feature/your-feature-name`
5. เปิด Pull Request

## 📋 กฎการเขียนโค้ด

### Code Style
- ใช้ TypeScript ทั้งหมด
- ตั้งชื่อตัวแปรแบบ camelCase
- ตั้งชื่อ Component แบบ PascalCase
- ใช้ Prettier จัดรูปแบบโค้ด
- ใช้ ESLint ตรวจสอบ

### Commit Messages
```
feat: เพิ่มฟีเจอร์ใหม่
fix: แก้ไขบัค
docs: แก้ไขเอกสาร
style: จัดรูปแบบโค้ด (ไม่มีผลต่อการทำงาน)
refactor: ปรับโครงสร้างโค้ด
test: เพิ่ม/แก้ไข test
chore: งานอื่นๆ (build, dependencies)
```

ตัวอย่าง:
```
feat: เพิ่มระบบแจ้งเตือนผ่าน Line Notify
fix: แก้ไขการคำนวณค่าน้ำเมื่อเลขมิเตอร์ย้อนกลับ
docs: อัปเดต README เพิ่มวิธีติดตั้ง
```

## 🏗️ โครงสร้างโปรเจกต์

```
src/
├── app/           # Next.js App Router
├── components/    # React Components
├── hooks/         # Custom React Hooks
├── lib/           # Utilities
├── stores/        # Zustand Stores
└── types/         # TypeScript Types
```

## 🧪 การทดสอบ

ก่อนส่ง PR:
```bash
# ตรวจสอบ TypeScript
npm run type-check

# ตรวจสอบ ESLint
npm run lint

# Build ทดสอบ
npm run build
```

## 📚 เอกสารอ้างอิง

- [design.md](design.md) - ออกแบบระบบ
- [api-spec.md](api-spec.md) - API Specification
- [wireframe.md](wireframe.md) - ออกแบบหน้าจอ
- [task.md](task.md) - งานที่ต้องทำ

## 💬 ติดต่อสอบถาม

- GitHub Issues: สำหรับปัญหาทางเทคนิค
- GitHub Discussions: สำหรับถาม-ตอบทั่วไป

## 🙏 Code of Conduct

- ให้เกียรติซึ่งกันและกัน
- ยินดีรับ feedback แบบสร้างสรรค์
- โฟกัสที่สิ่งที่ดีที่สุดสำหรับชุมชน

---

**ขอบคุณที่มีส่วนร่วม! 🎉**
