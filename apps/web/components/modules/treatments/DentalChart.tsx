'use client'

import { useMemo, useState } from 'react'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { DentalChartTooth, ToothStatus } from '@/types/treatment'

const STATUS_COLORS: Record<ToothStatus, string> = {
  BinhThuong: '#F8FAFC',
  Sau: '#FCA5A5',
  Tram: '#60A5FA',
  Mat: '#E5E7EB',
  BocSu: '#FDE68A',
  Khac: '#C4B5FD',
}

const STATUS_LABELS: Record<ToothStatus, string> = {
  BinhThuong: 'Binh thuong',
  Sau: 'Sau',
  Tram: 'Tram',
  Mat: 'Mat',
  BocSu: 'Boc su',
  Khac: 'Khac',
}

const TOOTH_PATHS: Record<string, { crown: string; root: string }> = {
  '11': {
    crown: 'M6 6 C6 2 18 2 18 6 L17 18 C16 20 8 20 7 18 Z',
    root: 'M11 20 L13 34 C13 36 11 38 9 36 L11 20 Z',
  },
  '21': {
    crown: 'M6 6 C6 2 18 2 18 6 L17 18 C16 20 8 20 7 18 Z',
    root: 'M11 20 L13 34 C13 36 11 38 9 36 L11 20 Z',
  },
  '31': {
    crown: 'M6 8 C7 4 17 4 18 8 L17 19 C16 21 8 21 7 19 Z',
    root: 'M11 20 L13 32 C13 35 11 36 9 34 L11 20 Z',
  },
  '41': {
    crown: 'M6 8 C7 4 17 4 18 8 L17 19 C16 21 8 21 7 19 Z',
    root: 'M11 20 L13 32 C13 35 11 36 9 34 L11 20 Z',
  },
}

const QUADS = {
  Q1: ['18', '17', '16', '15', '14', '13', '12', '11'],
  Q2: ['21', '22', '23', '24', '25', '26', '27', '28'],
  Q3: ['38', '37', '36', '35', '34', '33', '32', '31'],
  Q4: ['41', '42', '43', '44', '45', '46', '47', '48'],
}

export function DentalChart({
  teeth,
  onUpdate,
}: {
  teeth: DentalChartTooth[]
  onUpdate: (tooth: DentalChartTooth) => void
}) {
  const [activeTooth, setActiveTooth] = useState<DentalChartTooth | null>(null)
  const [draftStatus, setDraftStatus] = useState<ToothStatus>('BinhThuong')
  const [draftNote, setDraftNote] = useState('')
  const [draftGhiChu, setDraftGhiChu] = useState('')

  const teethMap = useMemo(() => new Map(teeth.map((t) => [t.viTriRang, t])), [teeth])

  const handleOpen = (code: string) => {
    const tooth = teethMap.get(code)
    if (!tooth) return
    setActiveTooth(tooth)
    setDraftStatus(tooth.tinhTrang)
    setDraftNote(tooth.moTaChiTiet ?? '')
    setDraftGhiChu(tooth.ghiChu ?? '')
  }

  const handleSave = () => {
    if (!activeTooth) return
    onUpdate({
      ...activeTooth,
      tinhTrang: draftStatus,
      moTaChiTiet: draftNote || null,
      ghiChu: draftGhiChu || null,
    })
    setActiveTooth(null)
  }

  const renderTooth = (code: string, x: number, y: number) => {
    const tooth = teethMap.get(code)
    if (!tooth) return null
    const fill = STATUS_COLORS[tooth.tinhTrang]
    const opacity = tooth.tinhTrang === 'Mat' ? 0.25 : 1
    const custom = TOOTH_PATHS[code]

    return (
      <g
        key={code}
        id={`tooth-${code}`}
        transform={`translate(${x}, ${y})`}
        onClick={() => handleOpen(code)}
        className="cursor-pointer"
      >
        {custom ? (
          <>
            <path d={custom.crown} fill={fill} stroke="#CBD5F5" strokeWidth={1} opacity={opacity} />
            <path d={custom.root} fill={fill} stroke="#CBD5F5" strokeWidth={1} opacity={opacity} />
          </>
        ) : (
          <>
            <rect x={4} y={6} width={18} height={18} rx={4} fill={fill} stroke="#CBD5F5" opacity={opacity} />
            <rect x={9} y={24} width={8} height={12} rx={3} fill={fill} stroke="#CBD5F5" opacity={opacity} />
          </>
        )}
        {tooth.tinhTrang === 'Mat' && (
          <>
            <line x1={4} y1={6} x2={22} y2={36} stroke="#EF4444" strokeWidth={2} />
            <line x1={22} y1={6} x2={4} y2={36} stroke="#EF4444" strokeWidth={2} />
          </>
        )}
        <text x={13} y={44} textAnchor="middle" fontSize={7} fill="#64748B">
          {code}
        </text>
      </g>
    )
  }

  return (
    <div className="rounded-lg border bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">So do rang (FDI)</h3>
        <div className="flex gap-2 text-[11px] text-slate-500">
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <span key={key} className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLORS[key as ToothStatus] }} />
              {label}
            </span>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 520 300" className="mt-3 w-full">
        {QUADS.Q1.map((code, idx) => renderTooth(code, 20 + idx * 32, 20))}
        {QUADS.Q2.map((code, idx) => renderTooth(code, 280 + idx * 32, 20))}
        {QUADS.Q3.map((code, idx) => renderTooth(code, 20 + idx * 32, 160))}
        {QUADS.Q4.map((code, idx) => renderTooth(code, 280 + idx * 32, 160))}
      </svg>

      <Dialog open={!!activeTooth} onOpenChange={(open) => (!open ? setActiveTooth(null) : null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Cap nhat rang {activeTooth?.viTriRang}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">Tinh trang</label>
              <Select value={draftStatus} onValueChange={(value) => setDraftStatus(value as ToothStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(STATUS_LABELS).map((key) => (
                    <SelectItem key={key} value={key}>
                      {STATUS_LABELS[key as ToothStatus]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Ghi chu / mo ta</label>
              <Textarea rows={3} value={draftNote} onChange={(e) => setDraftNote(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Ghi chu rieng</label>
              <Textarea rows={2} value={draftGhiChu} onChange={(e) => setDraftGhiChu(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActiveTooth(null)}>Dong</Button>
            <Button onClick={handleSave}>Luu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
