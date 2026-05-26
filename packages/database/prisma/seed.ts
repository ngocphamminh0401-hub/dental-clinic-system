import { PrismaClient, VaiTro, GioiTinh } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // ── Tài khoản ────────────────────────────────────────────────────────────
  const accounts = [
    { maTK: 'TK001', tenDangNhap: 'admin',   matKhau: 'Admin@123',  vaiTro: VaiTro.admin   },
    { maTK: 'TK002', tenDangNhap: 'bacsi01',  matKhau: 'Bacsi@123',  vaiTro: VaiTro.bacsi   },
    { maTK: 'TK003', tenDangNhap: 'letan01',  matKhau: 'Letan@123',  vaiTro: VaiTro.letan   },
    { maTK: 'TK004', tenDangNhap: 'ketoan01', matKhau: 'Ketoan@123', vaiTro: VaiTro.ketoan  },
    { maTK: 'TK005', tenDangNhap: 'kithuat01',matKhau: 'Kithuat@123',vaiTro: VaiTro.kithuat },
  ]

  for (const acc of accounts) {
    const hash = await bcrypt.hash(acc.matKhau, 12)
    await prisma.taiKhoan.upsert({
      where: { maTK: acc.maTK },
      update: {},
      create: { maTK: acc.maTK, tenDangNhap: acc.tenDangNhap, matKhau: hash, vaiTro: acc.vaiTro, trangThai: 1 },
    })
  }
  console.log('  ✓ 5 tài khoản')

  // ── Nhân viên ────────────────────────────────────────────────────────────
  const nhanViens = [
    { maNV: 'NV001', maTK: 'TK001', hoTen: 'Nguyễn Văn Admin',  chucVu: 'Quản trị viên',   soDienThoai: '0901000001', email: 'admin@nhakhoa.vn',    ngayVaoLam: new Date('2020-01-01'), luongCoBan: 15000000 },
    { maNV: 'NV002', maTK: 'TK002', hoTen: 'Trần Thị Hoa',       chucVu: 'Nha sĩ',           soDienThoai: '0901000002', email: 'hoa@nhakhoa.vn',       ngayVaoLam: new Date('2021-03-15'), luongCoBan: 20000000 },
    { maNV: 'NV003', maTK: 'TK003', hoTen: 'Lê Văn Lê',          chucVu: 'Lễ tân',           soDienThoai: '0901000003', email: 'le@nhakhoa.vn',         ngayVaoLam: new Date('2022-06-01'), luongCoBan: 8000000  },
    { maNV: 'NV004', maTK: 'TK004', hoTen: 'Phạm Thị Kế Toán',   chucVu: 'Kế toán',          soDienThoai: '0901000004', email: 'ketoan@nhakhoa.vn',     ngayVaoLam: new Date('2021-09-01'), luongCoBan: 12000000 },
    { maNV: 'NV005', maTK: 'TK005', hoTen: 'Ngô Thị Kỹ Thuật',   chucVu: 'Kỹ thuật viên',   soDienThoai: '0901000005', email: 'kithuat@nhakhoa.vn',   ngayVaoLam: new Date('2023-01-10'), luongCoBan: 10000000 },
  ]

  for (const nv of nhanViens) {
    await prisma.nhanVien.upsert({
      where: { maNV: nv.maNV },
      update: {},
      create: nv,
    })
  }
  console.log('  ✓ 5 nhân viên')

  // ── Bệnh nhân mẫu ────────────────────────────────────────────────────────
  const benhNhans = [
    { maBN: 'BN001', hoTen: 'Nguyễn Minh Tuấn',  ngaySinh: new Date('1990-05-12'), gioiTinh: GioiTinh.Nam, soDienThoai: '0912345601', diaChi: '12 Lê Lợi, Q1, TP.HCM' },
    { maBN: 'BN002', hoTen: 'Trần Thị Lan',        ngaySinh: new Date('1985-11-20'), gioiTinh: GioiTinh.Nu,  soDienThoai: '0912345602', diaChi: '34 Nguyễn Huệ, Q1, TP.HCM' },
    { maBN: 'BN003', hoTen: 'Lê Quốc Bảo',         ngaySinh: new Date('2000-03-08'), gioiTinh: GioiTinh.Nam, soDienThoai: '0912345603', diaChi: '56 Trần Hưng Đạo, Q5, TP.HCM' },
    { maBN: 'BN004', hoTen: 'Phạm Thị Mai',         ngaySinh: new Date('1975-07-15'), gioiTinh: GioiTinh.Nu,  soDienThoai: '0912345604', diaChi: '78 Điện Biên Phủ, Q3, TP.HCM' },
    { maBN: 'BN005', hoTen: 'Hoàng Văn Dũng',       ngaySinh: new Date('1995-01-30'), gioiTinh: GioiTinh.Nam, soDienThoai: '0912345605', diaChi: '90 Võ Văn Tần, Q3, TP.HCM' },
  ]

  for (const bn of benhNhans) {
    await prisma.benhNhan.upsert({
      where: { maBN: bn.maBN },
      update: {},
      create: bn,
    })
  }
  console.log('  ✓ 5 bệnh nhân')

  // ── Danh mục thủ thuật ───────────────────────────────────────────────────
  const thuThuats = [
    { maThuThuat: 'TT001', tenThuThuat: 'Nhổ răng thường',    giaDichVu: 200000,   moTa: 'Nhổ răng không phẫu thuật' },
    { maThuThuat: 'TT002', tenThuThuat: 'Nhổ răng khôn',       giaDichVu: 800000,   moTa: 'Nhổ răng số 8 có phẫu thuật' },
    { maThuThuat: 'TT003', tenThuThuat: 'Trám răng composite', giaDichVu: 350000,   moTa: 'Trám răng bằng vật liệu composite' },
    { maThuThuat: 'TT004', tenThuThuat: 'Lấy cao răng',        giaDichVu: 150000,   moTa: 'Lấy cao răng siêu âm' },
    { maThuThuat: 'TT005', tenThuThuat: 'Bọc răng sứ',         giaDichVu: 3000000,  moTa: 'Bọc răng sứ toàn phần' },
    { maThuThuat: 'TT006', tenThuThuat: 'Điều trị tủy',        giaDichVu: 1500000,  moTa: 'Điều trị tủy răng' },
    { maThuThuat: 'TT007', tenThuThuat: 'Tẩy trắng răng',      giaDichVu: 2000000,  moTa: 'Tẩy trắng răng bằng laser' },
    { maThuThuat: 'TT008', tenThuThuat: 'Cấy ghép implant',    giaDichVu: 25000000, moTa: 'Cấy ghép răng implant' },
  ]

  for (const tt of thuThuats) {
    await prisma.danhMucThuThuat.upsert({
      where: { maThuThuat: tt.maThuThuat },
      update: {},
      create: tt,
    })
  }
  console.log('  ✓ 8 danh mục thủ thuật')

  // ── Nhóm vật tư ──────────────────────────────────────────────────────────
  await prisma.danhMucVatTieu.upsert({
    where: { maNhom: 'VTN001' },
    update: {},
    create: { maNhom: 'VTN001', tenNhom: 'Vật tư tiêu hao', moTa: 'Các vật tư dùng một lần' },
  })
  await prisma.danhMucVatTieu.upsert({
    where: { maNhom: 'VTN002' },
    update: {},
    create: { maNhom: 'VTN002', tenNhom: 'Vật liệu nha khoa', moTa: 'Composite, GIC, amalgam...' },
  })
  console.log('  ✓ 2 nhóm vật tư')

  // ── Vật tư mẫu ───────────────────────────────────────────────────────────
  const vatTieus = [
    { maVT: 'VT001', maNhom: 'VTN001', tenVT: 'Bông gạc y tế',   donViTinh: 'Gói',  tonKho: 100, tonToiThieu: 20, giaNhap: 15000  },
    { maVT: 'VT002', maNhom: 'VTN001', tenVT: 'Găng tay cao su',  donViTinh: 'Hộp',  tonKho: 50,  tonToiThieu: 10, giaNhap: 80000  },
    { maVT: 'VT003', maNhom: 'VTN001', tenVT: 'Khẩu trang y tế', donViTinh: 'Hộp',  tonKho: 30,  tonToiThieu: 10, giaNhap: 45000  },
    { maVT: 'VT004', maNhom: 'VTN002', tenVT: 'Composite A2',     donViTinh: 'Tuýp', tonKho: 15,  tonToiThieu: 5,  giaNhap: 350000 },
    { maVT: 'VT005', maNhom: 'VTN001', tenVT: 'Cồn 70 độ',        donViTinh: 'Chai', tonKho: 20,  tonToiThieu: 5,  giaNhap: 25000  },
  ]

  for (const vt of vatTieus) {
    await prisma.vatTieu.upsert({
      where: { maVT: vt.maVT },
      update: {},
      create: vt,
    })
  }
  console.log('  ✓ 5 vật tư')

  // ── Cấu hình hệ thống ────────────────────────────────────────────────────
  const configs = [
    { tenCauHinh: 'CLINIC_NAME',     giaTri: 'Nha Khoa Pro',                moTa: 'Tên phòng khám' },
    { tenCauHinh: 'CLINIC_ADDRESS',  giaTri: '123 Nguyễn Văn Cừ, Q5, TP.HCM', moTa: 'Địa chỉ phòng khám' },
    { tenCauHinh: 'CLINIC_PHONE',    giaTri: '028 3825 1234',                moTa: 'Số điện thoại' },
    { tenCauHinh: 'CLINIC_EMAIL',    giaTri: 'info@nhakhoa.vn',              moTa: 'Email liên hệ' },
    { tenCauHinh: 'WORKING_HOURS',   giaTri: '07:30 - 20:00',               moTa: 'Giờ làm việc' },
  ]

  for (const cfg of configs) {
    await prisma.cauHinhHeThong.upsert({
      where: { tenCauHinh: cfg.tenCauHinh },
      update: {},
      create: cfg,
    })
  }
  console.log('  ✓ 5 cấu hình hệ thống')

  console.log('\n✅ Seed hoàn tất!')
  console.log('\nTài khoản đăng nhập:')
  console.log('  admin     / Admin@123   (Quản trị viên)')
  console.log('  bacsi01   / Bacsi@123   (Bác sĩ)')
  console.log('  letan01   / Letan@123   (Lễ tân)')
  console.log('  ketoan01  / Ketoan@123  (Kế toán)')
  console.log('  kithuat01 / Kithuat@123 (Kỹ thuật viên)')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
