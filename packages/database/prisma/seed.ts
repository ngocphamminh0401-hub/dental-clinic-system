import { PrismaClient, VaiTro, GioiTinh, TrangThaiLichHen, LoaiNhaCungCap, LyDoXuatKho } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

declare const process: {
  exit(code?: number): void
}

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
    { maNV: 'NV001', maTK: 'TK001', hoTen: 'Nguyễn Văn Admin',  chucVu: 'Quản trị viên',   soDienThoai: '0901000001', email: 'admin@nhakhoa.vn',    ngayVaoLam: new Date('2020-01-01'), luongCoBan: 15000000, maPin: '0000' },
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

  // ── Nhà cung cấp / Xưởng labo ────────────────────────────────────────────
  const nhaCungCaps = [
    { maNCC: 'NCC001', tenNCC: 'Labo Răng Sứ Việt Mỹ', loai: LoaiNhaCungCap.Labo, soDienThoai: '0281234001', email: 'lienhe@vietmylab.vn', diaChi: '12 Cách Mạng Tháng 8, Q3, TP.HCM', nguoiLienHe: 'Anh Tâm' },
    { maNCC: 'NCC002', tenNCC: 'Labo Nha Khoa Sài Gòn', loai: LoaiNhaCungCap.Labo, soDienThoai: '0281234002', email: 'cskh@saigonlab.vn', diaChi: '88 Lý Thường Kiệt, Q10, TP.HCM', nguoiLienHe: 'Chị Hương' },
    { maNCC: 'NCC003', tenNCC: 'Công ty TNHH Vật tư Nha khoa Đông Á', loai: LoaiNhaCungCap.VatTu, soDienThoai: '0281234003', email: 'sales@dongavt.vn', diaChi: '45 Nguyễn Trãi, Q5, TP.HCM', nguoiLienHe: 'Anh Phong' },
  ]

  for (const ncc of nhaCungCaps) {
    await prisma.nhaCungCap.upsert({
      where: { maNCC: ncc.maNCC },
      update: {},
      create: ncc,
    })
  }
  console.log('  ✓ 3 nhà cung cấp')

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

  // ── Lịch hẹn mẫu (relative to today) ────────────────────────────────────
  function dt(offsetDays: number, hour: number, minute = 0) {
    const d = new Date()
    d.setDate(d.getDate() + offsetDays)
    d.setHours(hour, minute, 0, 0)
    return d
  }

  const lichHens = [
    // Hôm qua — đã hoàn tất / vắng mặt
    { maLH: 'LH001', maBN: 'BN001', maNV: 'NV002', ngayGio: dt(-1, 8, 0),  thoiGianDuKien: 30, trangThai: TrangThaiLichHen.HOAN_TAT,  loaiDichVu: 'Lấy cao răng',     ghiChu: 'Đã hoàn tất' },
    { maLH: 'LH002', maBN: 'BN002', maNV: 'NV002', ngayGio: dt(-1, 9, 30), thoiGianDuKien: 45, trangThai: TrangThaiLichHen.VANG_MAT,  loaiDichVu: 'Trám răng composite', ghiChu: 'Bệnh nhân không đến' },
    // Hôm nay — các trạng thái khác nhau
    { maLH: 'LH003', maBN: 'BN003', maNV: 'NV002', ngayGio: dt(0, 8, 0),   thoiGianDuKien: 30, trangThai: TrangThaiLichHen.HOAN_TAT,  loaiDichVu: 'Nhổ răng thường',   ghiChu: null },
    { maLH: 'LH004', maBN: 'BN004', maNV: 'NV002', ngayGio: dt(0, 9, 0),   thoiGianDuKien: 60, trangThai: TrangThaiLichHen.DANG_KHAM, loaiDichVu: 'Điều trị tủy',      ghiChu: 'Cần chụp X-quang' },
    { maLH: 'LH005', maBN: 'BN005', maNV: 'NV002', ngayGio: dt(0, 10, 30), thoiGianDuKien: 45, trangThai: TrangThaiLichHen.CHO_KHAM,  loaiDichVu: 'Bọc răng sứ',       ghiChu: null },
    { maLH: 'LH006', maBN: 'BN001', maNV: 'NV002', ngayGio: dt(0, 14, 0),  thoiGianDuKien: 30, trangThai: TrangThaiLichHen.CHO_KHAM,  loaiDichVu: 'Tẩy trắng răng',    ghiChu: 'Tái khám' },
    { maLH: 'LH007', maBN: 'BN002', maNV: 'NV002', ngayGio: dt(0, 15, 30), thoiGianDuKien: 90, trangThai: TrangThaiLichHen.CHO_KHAM,  loaiDichVu: 'Cấy ghép implant',  ghiChu: 'Lần 1/3' },
    // Ngày mai — chờ khám
    { maLH: 'LH008', maBN: 'BN003', maNV: 'NV002', ngayGio: dt(1, 9, 0),   thoiGianDuKien: 30, trangThai: TrangThaiLichHen.CHO_KHAM,  loaiDichVu: 'Lấy cao răng',     ghiChu: null },
    { maLH: 'LH009', maBN: 'BN004', maNV: 'NV002', ngayGio: dt(1, 10, 0),  thoiGianDuKien: 60, trangThai: TrangThaiLichHen.CHO_KHAM,  loaiDichVu: 'Nhổ răng khôn',    ghiChu: 'Đặt trước 2 tuần' },
    { maLH: 'LH010', maBN: 'BN005', maNV: 'NV002', ngayGio: dt(1, 14, 30), thoiGianDuKien: 45, trangThai: TrangThaiLichHen.CHO_KHAM,  loaiDichVu: 'Trám răng composite', ghiChu: null },
  ]

  for (const lh of lichHens) {
    await prisma.lichHen.upsert({
      where: { maLH: lh.maLH },
      update: { trangThai: lh.trangThai, ngayGio: lh.ngayGio },
      create: lh,
    })
  }
  console.log('  ✓ 10 lịch hẹn mẫu')

  // ── Phiếu xuất kho mẫu ───────────────────────────────────────────────────
  function daysAgo(n: number) {
    const d = new Date()
    d.setDate(d.getDate() - n)
    return d
  }

  const phieuXuats = [
    { maXK: 'XK001', maNV: 'NV001', ngayXuat: daysAgo(25), lyDo: LyDoXuatKho.DieuTri },
    { maXK: 'XK002', maNV: 'NV002', ngayXuat: daysAgo(20), lyDo: LyDoXuatKho.DieuTri },
    { maXK: 'XK003', maNV: 'NV001', ngayXuat: daysAgo(15), lyDo: LyDoXuatKho.DieuTri },
    { maXK: 'XK004', maNV: 'NV005', ngayXuat: daysAgo(10), lyDo: LyDoXuatKho.HuHong  },
    { maXK: 'XK005', maNV: 'NV002', ngayXuat: daysAgo(5),  lyDo: LyDoXuatKho.DieuTri },
  ]

  for (const px of phieuXuats) {
    await prisma.phieuXuatKho.upsert({
      where: { maXK: px.maXK },
      update: {},
      create: px,
    })
  }

  // Chi tiết xuất kho — đủ 5 vật tư để hiện Top 5
  const chiTietXuats = [
    // XK001: Bông gạc (10), Găng tay (5), Khẩu trang (8)
    { maCTXK: 'CTXK001', maXK: 'XK001', maVT: 'VT001', soLuong: 10, donGia: 15000 },
    { maCTXK: 'CTXK002', maXK: 'XK001', maVT: 'VT002', soLuong: 5,  donGia: 80000 },
    { maCTXK: 'CTXK003', maXK: 'XK001', maVT: 'VT003', soLuong: 8,  donGia: 45000 },
    // XK002: Composite (3), Cồn (6), Bông gạc (15)
    { maCTXK: 'CTXK004', maXK: 'XK002', maVT: 'VT004', soLuong: 3,  donGia: 350000 },
    { maCTXK: 'CTXK005', maXK: 'XK002', maVT: 'VT005', soLuong: 6,  donGia: 25000  },
    { maCTXK: 'CTXK006', maXK: 'XK002', maVT: 'VT001', soLuong: 15, donGia: 15000  },
    // XK003: Găng tay (10), Khẩu trang (12), Composite (2)
    { maCTXK: 'CTXK007', maXK: 'XK003', maVT: 'VT002', soLuong: 10, donGia: 80000  },
    { maCTXK: 'CTXK008', maXK: 'XK003', maVT: 'VT003', soLuong: 12, donGia: 45000  },
    { maCTXK: 'CTXK009', maXK: 'XK003', maVT: 'VT004', soLuong: 2,  donGia: 350000 },
    // XK004: Cồn (4), Bông gạc (20) — hư hỏng
    { maCTXK: 'CTXK010', maXK: 'XK004', maVT: 'VT005', soLuong: 4,  donGia: 25000  },
    { maCTXK: 'CTXK011', maXK: 'XK004', maVT: 'VT001', soLuong: 20, donGia: 15000  },
    // XK005: Găng tay (8), Khẩu trang (6), Cồn (5)
    { maCTXK: 'CTXK012', maXK: 'XK005', maVT: 'VT002', soLuong: 8,  donGia: 80000  },
    { maCTXK: 'CTXK013', maXK: 'XK005', maVT: 'VT003', soLuong: 6,  donGia: 45000  },
    { maCTXK: 'CTXK014', maXK: 'XK005', maVT: 'VT005', soLuong: 5,  donGia: 25000  },
  ]

  for (const ct of chiTietXuats) {
    await prisma.chiTietXuatKho.upsert({
      where: { maCTXK: ct.maCTXK },
      update: {},
      create: ct,
    })
  }
  console.log('  ✓ 5 phiếu xuất kho + 14 chi tiết (Top 5 chart data)')

  // ── Thêm nhóm vật tư ─────────────────────────────────────────────────────
  const extraGroups = [
    { maNhom: 'VTN003', tenNhom: 'Dụng cụ khám', moTa: 'Thám trâm, mũi khoan...' },
    { maNhom: 'VTN004', tenNhom: 'Thuốc & gây tê', moTa: 'Lidocaine, thuốc gây tê...' },
    { maNhom: 'VTN005', tenNhom: 'Vật liệu phục hình', moTa: 'Sáp, thạch cao...' },
  ]
  for (const g of extraGroups) {
    await prisma.danhMucVatTieu.upsert({ where: { maNhom: g.maNhom }, update: {}, create: g })
  }
  console.log('  ✓ 3 nhóm vật tư bổ sung')

  // ── Thêm vật tư bổ sung ───────────────────────────────────────────────────
  const extraVatTieus = [
    { maVT: 'VT006', maNhom: 'VTN003', tenVT: 'Mũi khoan nha khoa',  donViTinh: 'Cái', tonKho: 40,  tonToiThieu: 10, giaNhap: 120000 },
    { maVT: 'VT007', maNhom: 'VTN003', tenVT: 'Cây thám trâm',        donViTinh: 'Cái', tonKho: 25,  tonToiThieu: 5,  giaNhap: 85000  },
    { maVT: 'VT008', maNhom: 'VTN004', tenVT: 'Thuốc tê Lidocaine',   donViTinh: 'Ống', tonKho: 60,  tonToiThieu: 15, giaNhap: 18000  },
    { maVT: 'VT009', maNhom: 'VTN004', tenVT: 'Kim tiêm nha khoa',    donViTinh: 'Cái', tonKho: 200, tonToiThieu: 50, giaNhap: 5000   },
    { maVT: 'VT010', maNhom: 'VTN005', tenVT: 'Thạch cao đúc mẫu',   donViTinh: 'Kg',  tonKho: 10,  tonToiThieu: 3,  giaNhap: 95000  },
  ]
  for (const vt of extraVatTieus) {
    await prisma.vatTieu.upsert({ where: { maVT: vt.maVT }, update: {}, create: vt })
  }
  console.log('  ✓ 5 vật tư bổ sung (VT006-VT010)')

  // ── Phiếu nhập kho theo tháng (12 tháng gần nhất) ────────────────────────
  function mAgo(n: number) {
    const d = new Date()
    d.setMonth(d.getMonth() - n)
    d.setDate(10)
    return d
  }

  // NK001-NK012: mỗi tháng 1 phiếu, trải đều 12 tháng
  const phieuNhaps = [
    { maNK: 'NK001', maNV: 'NV001', maNCC: 'NCC003', ngayNhap: mAgo(11), soHoaDon: 'HD-2507-001', tongGiaTri: 4150000  },
    { maNK: 'NK002', maNV: 'NV001', maNCC: 'NCC003', ngayNhap: mAgo(10), soHoaDon: 'HD-2508-001', tongGiaTri: 2930000  },
    { maNK: 'NK003', maNV: 'NV005', maNCC: 'NCC003', ngayNhap: mAgo(9),  soHoaDon: 'HD-2509-001', tongGiaTri: 5200000  },
    { maNK: 'NK004', maNV: 'NV001', maNCC: 'NCC003', ngayNhap: mAgo(8),  soHoaDon: 'HD-2510-001', tongGiaTri: 2175000  },
    { maNK: 'NK005', maNV: 'NV005', maNCC: 'NCC003', ngayNhap: mAgo(7),  soHoaDon: 'HD-2511-001', tongGiaTri: 4800000  },
    { maNK: 'NK006', maNV: 'NV001', maNCC: 'NCC003', ngayNhap: mAgo(6),  soHoaDon: 'HD-2512-001', tongGiaTri: 10800000 },
    { maNK: 'NK007', maNV: 'NV005', maNCC: 'NCC003', ngayNhap: mAgo(5),  soHoaDon: 'HD-2601-001', tongGiaTri: 2025000  },
    { maNK: 'NK008', maNV: 'NV001', maNCC: 'NCC003', ngayNhap: mAgo(4),  soHoaDon: 'HD-2602-001', tongGiaTri: 3135000  },
    { maNK: 'NK009', maNV: 'NV005', maNCC: 'NCC003', ngayNhap: mAgo(3),  soHoaDon: 'HD-2603-001', tongGiaTri: 8100000  },
    { maNK: 'NK010', maNV: 'NV001', maNCC: 'NCC003', ngayNhap: mAgo(2),  soHoaDon: 'HD-2604-001', tongGiaTri: 4240000  },
    { maNK: 'NK011', maNV: 'NV005', maNCC: 'NCC003', ngayNhap: mAgo(1),  soHoaDon: 'HD-2605-001', tongGiaTri: 3870000  },
    { maNK: 'NK012', maNV: 'NV001', maNCC: 'NCC003', ngayNhap: mAgo(0),  soHoaDon: 'HD-2606-001', tongGiaTri: 3400000  },
  ]
  for (const pn of phieuNhaps) {
    await prisma.phieuNhapKho.upsert({ where: { maNK: pn.maNK }, update: {}, create: pn })
  }

  // Chi tiết nhập kho
  const chiTietNhaps = [
    // NK001 (11 tháng trước)
    { maCTNK: 'CTNK001', maNK: 'NK001', maVT: 'VT001', soLuong: 50, donGia: 15000,  thanhTien: 750000  },
    { maCTNK: 'CTNK002', maNK: 'NK001', maVT: 'VT002', soLuong: 20, donGia: 80000,  thanhTien: 1600000 },
    { maCTNK: 'CTNK003', maNK: 'NK001', maVT: 'VT006', soLuong: 15, donGia: 120000, thanhTien: 1800000 },
    // NK002 (10 tháng trước)
    { maCTNK: 'CTNK004', maNK: 'NK002', maVT: 'VT003', soLuong: 30, donGia: 45000,  thanhTien: 1350000 },
    { maCTNK: 'CTNK005', maNK: 'NK002', maVT: 'VT008', soLuong: 60, donGia: 18000,  thanhTien: 1080000 },
    { maCTNK: 'CTNK006', maNK: 'NK002', maVT: 'VT009', soLuong: 100,donGia: 5000,   thanhTien: 500000  },
    // NK003 (9 tháng trước)
    { maCTNK: 'CTNK007', maNK: 'NK003', maVT: 'VT004', soLuong: 10, donGia: 350000, thanhTien: 3500000 },
    { maCTNK: 'CTNK008', maNK: 'NK003', maVT: 'VT007', soLuong: 20, donGia: 85000,  thanhTien: 1700000 },
    // NK004 (8 tháng trước)
    { maCTNK: 'CTNK009', maNK: 'NK004', maVT: 'VT001', soLuong: 80, donGia: 15000,  thanhTien: 1200000 },
    { maCTNK: 'CTNK010', maNK: 'NK004', maVT: 'VT005', soLuong: 20, donGia: 25000,  thanhTien: 500000  },
    { maCTNK: 'CTNK011', maNK: 'NK004', maVT: 'VT010', soLuong: 5,  donGia: 95000,  thanhTien: 475000  },
    // NK005 (7 tháng trước)
    { maCTNK: 'CTNK012', maNK: 'NK005', maVT: 'VT002', soLuong: 30, donGia: 80000,  thanhTien: 2400000 },
    { maCTNK: 'CTNK013', maNK: 'NK005', maVT: 'VT006', soLuong: 20, donGia: 120000, thanhTien: 2400000 },
    // NK006 (6 tháng trước — cuối năm mua nhiều)
    { maCTNK: 'CTNK014', maNK: 'NK006', maVT: 'VT001', soLuong: 100,donGia: 15000,  thanhTien: 1500000 },
    { maCTNK: 'CTNK015', maNK: 'NK006', maVT: 'VT003', soLuong: 50, donGia: 45000,  thanhTien: 2250000 },
    { maCTNK: 'CTNK016', maNK: 'NK006', maVT: 'VT004', soLuong: 15, donGia: 350000, thanhTien: 5250000 },
    { maCTNK: 'CTNK017', maNK: 'NK006', maVT: 'VT008', soLuong: 100,donGia: 18000,  thanhTien: 1800000 },
    // NK007 (5 tháng trước)
    { maCTNK: 'CTNK018', maNK: 'NK007', maVT: 'VT007', soLuong: 15, donGia: 85000,  thanhTien: 1275000 },
    { maCTNK: 'CTNK019', maNK: 'NK007', maVT: 'VT009', soLuong: 150,donGia: 5000,   thanhTien: 750000  },
    // NK008 (4 tháng trước)
    { maCTNK: 'CTNK020', maNK: 'NK008', maVT: 'VT002', soLuong: 25, donGia: 80000,  thanhTien: 2000000 },
    { maCTNK: 'CTNK021', maNK: 'NK008', maVT: 'VT005', soLuong: 15, donGia: 25000,  thanhTien: 375000  },
    { maCTNK: 'CTNK022', maNK: 'NK008', maVT: 'VT010', soLuong: 8,  donGia: 95000,  thanhTien: 760000  },
    // NK009 (3 tháng trước)
    { maCTNK: 'CTNK023', maNK: 'NK009', maVT: 'VT001', soLuong: 60, donGia: 15000,  thanhTien: 900000  },
    { maCTNK: 'CTNK024', maNK: 'NK009', maVT: 'VT004', soLuong: 12, donGia: 350000, thanhTien: 4200000 },
    { maCTNK: 'CTNK025', maNK: 'NK009', maVT: 'VT006', soLuong: 25, donGia: 120000, thanhTien: 3000000 },
    // NK010 (2 tháng trước)
    { maCTNK: 'CTNK026', maNK: 'NK010', maVT: 'VT003', soLuong: 40, donGia: 45000,  thanhTien: 1800000 },
    { maCTNK: 'CTNK027', maNK: 'NK010', maVT: 'VT008', soLuong: 80, donGia: 18000,  thanhTien: 1440000 },
    { maCTNK: 'CTNK028', maNK: 'NK010', maVT: 'VT009', soLuong: 200,donGia: 5000,   thanhTien: 1000000 },
    // NK011 (1 tháng trước)
    { maCTNK: 'CTNK029', maNK: 'NK011', maVT: 'VT002', soLuong: 20, donGia: 80000,  thanhTien: 1600000 },
    { maCTNK: 'CTNK030', maNK: 'NK011', maVT: 'VT007', soLuong: 20, donGia: 85000,  thanhTien: 1700000 },
    { maCTNK: 'CTNK031', maNK: 'NK011', maVT: 'VT010', soLuong: 6,  donGia: 95000,  thanhTien: 570000  },
    // NK012 (tháng này)
    { maCTNK: 'CTNK032', maNK: 'NK012', maVT: 'VT001', soLuong: 40, donGia: 15000,  thanhTien: 600000  },
    { maCTNK: 'CTNK033', maNK: 'NK012', maVT: 'VT004', soLuong: 8,  donGia: 350000, thanhTien: 2800000 },
  ]
  for (const ct of chiTietNhaps) {
    await prisma.chiTietNhapKho.upsert({ where: { maCTNK: ct.maCTNK }, update: {}, create: ct })
  }
  console.log('  ✓ 12 phiếu nhập kho + 33 chi tiết (12 tháng gần nhất)')

  // ── Phiếu xuất kho bổ sung — trải đều theo tháng ─────────────────────────
  const extraXuats = [
    { maXK: 'XK006', maNV: 'NV002', ngayXuat: mAgo(11), lyDo: LyDoXuatKho.DieuTri },
    { maXK: 'XK007', maNV: 'NV002', ngayXuat: mAgo(9),  lyDo: LyDoXuatKho.DieuTri },
    { maXK: 'XK008', maNV: 'NV001', ngayXuat: mAgo(7),  lyDo: LyDoXuatKho.DieuTri },
    { maXK: 'XK009', maNV: 'NV002', ngayXuat: mAgo(5),  lyDo: LyDoXuatKho.DieuTri },
    { maXK: 'XK010', maNV: 'NV001', ngayXuat: mAgo(3),  lyDo: LyDoXuatKho.DieuTri },
    { maXK: 'XK011', maNV: 'NV002', ngayXuat: mAgo(1),  lyDo: LyDoXuatKho.DieuTri },
    { maXK: 'XK012', maNV: 'NV005', ngayXuat: mAgo(0),  lyDo: LyDoXuatKho.DieuTri },
  ]
  for (const px of extraXuats) {
    await prisma.phieuXuatKho.upsert({ where: { maXK: px.maXK }, update: {}, create: px })
  }

  const extraChiTietXuats = [
    // XK006 (11 tháng trước)
    { maCTXK: 'CTXK015', maXK: 'XK006', maVT: 'VT001', soLuong: 20, donGia: 15000  },
    { maCTXK: 'CTXK016', maXK: 'XK006', maVT: 'VT002', soLuong: 8,  donGia: 80000  },
    { maCTXK: 'CTXK017', maXK: 'XK006', maVT: 'VT008', soLuong: 15, donGia: 18000  },
    // XK007 (9 tháng trước)
    { maCTXK: 'CTXK018', maXK: 'XK007', maVT: 'VT003', soLuong: 15, donGia: 45000  },
    { maCTXK: 'CTXK019', maXK: 'XK007', maVT: 'VT006', soLuong: 6,  donGia: 120000 },
    { maCTXK: 'CTXK020', maXK: 'XK007', maVT: 'VT009', soLuong: 30, donGia: 5000   },
    // XK008 (7 tháng trước)
    { maCTXK: 'CTXK021', maXK: 'XK008', maVT: 'VT001', soLuong: 25, donGia: 15000  },
    { maCTXK: 'CTXK022', maXK: 'XK008', maVT: 'VT004', soLuong: 3,  donGia: 350000 },
    { maCTXK: 'CTXK023', maXK: 'XK008', maVT: 'VT007', soLuong: 5,  donGia: 85000  },
    // XK009 (5 tháng trước)
    { maCTXK: 'CTXK024', maXK: 'XK009', maVT: 'VT002', soLuong: 12, donGia: 80000  },
    { maCTXK: 'CTXK025', maXK: 'XK009', maVT: 'VT006', soLuong: 5,  donGia: 120000 },
    { maCTXK: 'CTXK026', maXK: 'XK009', maVT: 'VT008', soLuong: 20, donGia: 18000  },
    // XK010 (3 tháng trước)
    { maCTXK: 'CTXK027', maXK: 'XK010', maVT: 'VT003', soLuong: 18, donGia: 45000  },
    { maCTXK: 'CTXK028', maXK: 'XK010', maVT: 'VT007', soLuong: 8,  donGia: 85000  },
    { maCTXK: 'CTXK029', maXK: 'XK010', maVT: 'VT001', soLuong: 30, donGia: 15000  },
    // XK011 (1 tháng trước)
    { maCTXK: 'CTXK030', maXK: 'XK011', maVT: 'VT004', soLuong: 4,  donGia: 350000 },
    { maCTXK: 'CTXK031', maXK: 'XK011', maVT: 'VT008', soLuong: 25, donGia: 18000  },
    { maCTXK: 'CTXK032', maXK: 'XK011', maVT: 'VT009', soLuong: 50, donGia: 5000   },
    // XK012 (tháng này)
    { maCTXK: 'CTXK033', maXK: 'XK012', maVT: 'VT002', soLuong: 10, donGia: 80000  },
    { maCTXK: 'CTXK034', maXK: 'XK012', maVT: 'VT001', soLuong: 15, donGia: 15000  },
    { maCTXK: 'CTXK035', maXK: 'XK012', maVT: 'VT006', soLuong: 8,  donGia: 120000 },
  ]
  for (const ct of extraChiTietXuats) {
    await prisma.chiTietXuatKho.upsert({ where: { maCTXK: ct.maCTXK }, update: {}, create: ct })
  }
  console.log('  ✓ 7 phiếu xuất kho bổ sung + 21 chi tiết (trải đều theo tháng)')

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
