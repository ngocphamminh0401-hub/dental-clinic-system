'use client'

import { useState } from 'react'
import {
  User, Phone, Mail, MapPin, Briefcase, Heart,
  AlertCircle, Pill, Stethoscope, Pencil, Save, X,
  CalendarDays, UserCheck,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import type { Patient, TienSuBenh } from '@/types/patient'

interface PatientProfileTabProps {
  patient: Patient
  onAllergyCheck: (tenThuocs: string[]) => void
  isCheckingAllergy: boolean
}

// ─── Demo danh sách thuốc để test kiểm tra dị ứng ────────────────────────────

const DEMO_DRUGS = [
  'Penicillin', 'Amoxicillin', 'Ibuprofen', 'Paracetamol',
  'Cephalexin', 'Clindamycin', 'Metronidazole', 'Cetirizine',
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('vi-VN')
}

function getAge(ngaySinh: string | null): string {
  if (!ngaySinh) return '—'
  const age = new Date().getFullYear() - new Date(ngaySinh).getFullYear()
  return `${age} tuổi`
}

const GENDER_MAP: Record<string, string> = { Nam: 'Nam', Nu: 'Nữ', Khac: 'Khác' }

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({ title, icon: Icon, children, className }: {
  title: string
  icon: React.ElementType
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('mb-5', className)}>
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-4 h-4 text-slate-500" />
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">{title}</h3>
      </div>
      {children}
    </div>
  )
}

// ─── Info row ─────────────────────────────────────────────────────────────────

function InfoRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex gap-2 py-1.5 border-b border-slate-50 last:border-0">
      <span className="w-32 shrink-0 text-xs text-slate-400">{label}</span>
      <span className="text-xs text-slate-700 font-medium">{value || '—'}</span>
    </div>
  )
}

// ─── TienSuBenh Card ──────────────────────────────────────────────────────────

function MedicalHistoryCard({ record }: { record: TienSuBenh }) {
  const allergies = (record.diUng ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700">
          {record.loaiBenh || 'Bệnh lý'}
        </span>
        <span className="text-[10px] text-slate-400 shrink-0">
          {formatDate(record.ngayGhi)}
        </span>
      </div>

      {record.moTa && (
        <p className="text-xs text-slate-600 leading-relaxed">{record.moTa}</p>
      )}

      {/* Allergy tags – highlight đỏ */}
      {allergies.length > 0 && (
        <div className="space-y-1">
          <div className="flex items-center gap-1 text-[10px] font-semibold text-red-600">
            <AlertCircle className="w-3 h-3" />
            Dị ứng:
          </div>
          <div className="flex flex-wrap gap-1">
            {allergies.map((a) => (
              <Badge
                key={a}
                variant="destructive"
                className="text-[10px] h-5 px-2 font-semibold"
              >
                {a}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {record.dangDieuTri && record.dangDieuTri !== 'Không' && (
        <div className="text-[10px] text-slate-500">
          <span className="font-medium text-slate-600">Đang điều trị: </span>
          {record.dangDieuTri}
        </div>
      )}

      {record.thuocDangDung && (
        <div className="text-[10px] text-slate-500">
          <span className="font-medium text-slate-600">Thuốc đang dùng: </span>
          {record.thuocDangDung}
        </div>
      )}
    </div>
  )
}

// ─── PatientProfileTab ────────────────────────────────────────────────────────

export function PatientProfileTab({
  patient,
  onAllergyCheck,
  isCheckingAllergy,
}: PatientProfileTabProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [selectedDrugs, setSelectedDrugs] = useState<string[]>([])

  function toggleDrug(drug: string) {
    setSelectedDrugs((prev) =>
      prev.includes(drug) ? prev.filter((d) => d !== drug) : [...prev, drug],
    )
  }

  function handleCheckAllergy() {
    if (selectedDrugs.length > 0) {
      onAllergyCheck(selectedDrugs)
    }
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-1">

        {/* ── Edit/Save header ──────────────────────────────────────────────── */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-700">Thông tin bệnh nhân</h2>
          {isEditing ? (
            <div className="flex gap-2">
              <Button size="sm" className="h-7 text-xs gap-1">
                <Save className="w-3 h-3" />
                Lưu
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs gap-1"
                onClick={() => setIsEditing(false)}
              >
                <X className="w-3 h-3" />
                Hủy
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1"
              onClick={() => setIsEditing(true)}
            >
              <Pencil className="w-3 h-3" />
              Chỉnh sửa
            </Button>
          )}
        </div>

        {/* ── Thông tin cơ bản ──────────────────────────────────────────────── */}
        <Section title="Thông tin cá nhân" icon={User}>
          {isEditing ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label className="text-[11px] text-slate-500">Họ và tên</Label>
                <Input className="h-8 text-xs mt-1" defaultValue={patient.hoTen} />
              </div>
              <div>
                <Label className="text-[11px] text-slate-500">Ngày sinh</Label>
                <Input className="h-8 text-xs mt-1" type="date"
                  defaultValue={patient.ngaySinh?.split('T')[0]} />
              </div>
              <div>
                <Label className="text-[11px] text-slate-500">Giới tính</Label>
                <Input className="h-8 text-xs mt-1" defaultValue={GENDER_MAP[patient.gioiTinh]} />
              </div>
              <div>
                <Label className="text-[11px] text-slate-500">Số điện thoại</Label>
                <Input className="h-8 text-xs mt-1 font-mono"
                  defaultValue={patient.soDienThoai ?? ''} />
              </div>
              <div>
                <Label className="text-[11px] text-slate-500">Email</Label>
                <Input className="h-8 text-xs mt-1" defaultValue={patient.email ?? ''} />
              </div>
              <div className="col-span-2">
                <Label className="text-[11px] text-slate-500">Địa chỉ</Label>
                <Input className="h-8 text-xs mt-1" defaultValue={patient.diaChi ?? ''} />
              </div>
            </div>
          ) : (
            <div className="rounded-lg bg-slate-50 px-3 py-1">
              <InfoRow label="Ngày sinh" value={`${formatDate(patient.ngaySinh)} (${getAge(patient.ngaySinh)})`} />
              <InfoRow label="Giới tính" value={GENDER_MAP[patient.gioiTinh]} />
              <InfoRow label="Điện thoại" value={patient.soDienThoai} />
              <InfoRow label="Email" value={patient.email} />
              <InfoRow label="Địa chỉ" value={patient.diaChi} />
              <InfoRow label="Nghề nghiệp" value={patient.ngheNghiep} />
              {patient.nguonKhachHang && (
                <InfoRow label="Nguồn KH" value={patient.nguonKhachHang} />
              )}
            </div>
          )}
        </Section>

        {/* ── Liên hệ khẩn cấp ──────────────────────────────────────────────── */}
        <Section title="Liên hệ khẩn cấp" icon={Heart}>
          <div className="rounded-lg bg-slate-50 px-3 py-1">
            <InfoRow label="Người liên hệ" value={patient.nguoiLienHe} />
            <InfoRow label="Điện thoại" value={patient.sdtNguoiLienHe} />
          </div>
        </Section>

        {/* ── Ngày tạo hồ sơ ────────────────────────────────────────────────── */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-4">
          <CalendarDays className="w-3 h-3" />
          <span>Hồ sơ tạo ngày {formatDate(patient.ngayTao)}</span>
          {patient.ngayCapNhat && (
            <span>· Cập nhật {formatDate(patient.ngayCapNhat)}</span>
          )}
        </div>

        {/* ── Tiền sử bệnh ──────────────────────────────────────────────────── */}
        <Section title="Tiền sử bệnh & Dị ứng" icon={Stethoscope}>
          {patient.tienSuBenhs.length === 0 ? (
            <p className="text-xs text-slate-400 italic px-1">
              Chưa có ghi nhận tiền sử bệnh.
            </p>
          ) : (
            <div className="space-y-2">
              {patient.tienSuBenhs.map((record) => (
                <MedicalHistoryCard key={record.maTS} record={record} />
              ))}
            </div>
          )}
        </Section>

        {/* ── Kiểm tra dị ứng thuốc ─────────────────────────────────────────── */}
        <Section title="Kiểm tra dị ứng thuốc" icon={Pill}>
          <div className="rounded-lg border border-dashed border-slate-300 p-3 bg-slate-50">
            <p className="text-xs text-slate-500 mb-2">
              Chọn thuốc chuẩn bị kê để kiểm tra nguy cơ dị ứng:
            </p>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {DEMO_DRUGS.map((drug) => {
                const isSelected = selectedDrugs.includes(drug)
                return (
                  <button
                    key={drug}
                    onClick={() => toggleDrug(drug)}
                    className={cn(
                      'px-2.5 py-1 rounded-full text-xs font-medium border transition-colors',
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-blue-400',
                    )}
                  >
                    {drug}
                  </button>
                )
              })}
            </div>
            <Button
              size="sm"
              className="h-8 text-xs gap-1.5 w-full"
              onClick={handleCheckAllergy}
              disabled={selectedDrugs.length === 0 || isCheckingAllergy}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              {isCheckingAllergy
                ? 'Đang kiểm tra...'
                : `Kiểm tra ${selectedDrugs.length > 0 ? `(${selectedDrugs.length} thuốc)` : ''}`}
            </Button>
          </div>
        </Section>

      </div>
    </ScrollArea>
  )
}
