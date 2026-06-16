'use client'

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  KeyboardEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Search, Plus, Loader2, PackagePlus } from 'lucide-react'
import { inventoryApi } from '@/lib/api'
import type { SupplyItem } from '@/types/inventory'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const genMaVT = () =>
  'VT' + Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0')

// ─── AddSupplyDialog ──────────────────────────────────────────────────────────

interface AddSupplyDialogProps {
  prefillTen: string
  onClose: () => void
  onCreated: (supply: SupplyItem) => void
}

function AddSupplyDialog({ prefillTen, onClose, onCreated }: AddSupplyDialogProps) {
  const qc = useQueryClient()
  const [maVT, setMaVT] = useState(genMaVT)
  const [tenVT, setTenVT] = useState(prefillTen)
  const [donViTinh, setDonViTinh] = useState('')
  const [tonToiThieu, setTonToiThieu] = useState('0')
  const [giaNhap, setGiaNhap] = useState('0')

  const mutation = useMutation({
    mutationFn: () =>
      inventoryApi.createSupply({
        maVT: maVT.trim().toUpperCase(),
        tenVT: tenVT.trim(),
        donViTinh: donViTinh.trim(),
        tonToiThieu: parseInt(tonToiThieu) || 0,
        giaNhap: parseFloat(giaNhap) || 0,
      }),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: ['inventory-supplies-all'] })
      qc.invalidateQueries({ queryKey: ['inventory-supplies'] })
      onCreated(created)
    },
  })

  const canSave = maVT.trim() && tenVT.trim() && donViTinh.trim()

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/30"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl shadow-xl w-[420px] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <PackagePlus className="h-4 w-4 text-orange-600" />
          <h3 className="text-sm font-semibold text-slate-800">Thêm vật tư vào danh mục</h3>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">
              Mã VT <span className="text-red-400">*</span>
            </Label>
            <div className="flex gap-1">
              <Input
                value={maVT}
                onChange={(e) => setMaVT(e.target.value.toUpperCase())}
                className="h-8 text-xs font-mono"
                placeholder="VT..."
              />
              <button
                type="button"
                title="Tạo mã ngẫu nhiên"
                onClick={() => setMaVT(genMaVT())}
                className="h-8 px-2 rounded border border-slate-200 text-slate-400 hover:text-orange-600 hover:border-orange-300 text-xs"
              >
                ↻
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">
              Đơn vị tính <span className="text-red-400">*</span>
            </Label>
            <Input
              value={donViTinh}
              onChange={(e) => setDonViTinh(e.target.value)}
              className="h-8 text-xs"
              placeholder="cái, hộp, ml..."
              list="dvt-list"
            />
            <datalist id="dvt-list">
              {['cái', 'hộp', 'chai', 'lọ', 'cuộn', 'ml', 'cc', 'bộ', 'gói', 'tuýp'].map((u) => (
                <option key={u} value={u} />
              ))}
            </datalist>
          </div>

          <div className="col-span-2 space-y-1">
            <Label className="text-xs">
              Tên vật tư <span className="text-red-400">*</span>
            </Label>
            <Input
              value={tenVT}
              onChange={(e) => setTenVT(e.target.value)}
              className="h-8 text-xs"
              placeholder="Tên đầy đủ của vật tư..."
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Tồn kho tối thiểu</Label>
            <Input
              type="number"
              min={0}
              value={tonToiThieu}
              onChange={(e) => setTonToiThieu(e.target.value)}
              className="h-8 text-xs"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Giá nhập (₫)</Label>
            <Input
              type="number"
              min={0}
              step={1000}
              value={giaNhap}
              onChange={(e) => setGiaNhap(e.target.value)}
              className="h-8 text-xs"
            />
          </div>
        </div>

        {mutation.isError && (
          <p className="text-xs text-red-600">{(mutation.error as Error).message}</p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" size="sm" className="text-xs" onClick={onClose}>
            Hủy
          </Button>
          <Button
            size="sm"
            className="text-xs bg-orange-600 hover:bg-orange-700"
            disabled={!canSave || mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
            ) : (
              <Plus className="h-3.5 w-3.5 mr-1" />
            )}
            Thêm vào danh mục
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

// ─── Dropdown portal ──────────────────────────────────────────────────────────

interface DropdownProps {
  items: SupplyItem[]
  search: string
  rect: DOMRect | null
  onSelect: (s: SupplyItem) => void
  onAddNew: () => void
  loading: boolean
}

function Dropdown({ items, search, rect, onSelect, onAddNew, loading }: DropdownProps) {
  if (!rect) return null

  return createPortal(
    <div
      className="fixed z-[150] bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden"
      style={{
        top: rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width, 280),
        maxHeight: 240,
      }}
    >
      {loading ? (
        <div className="flex items-center gap-2 px-3 py-2 text-xs text-slate-400">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Đang tải...
        </div>
      ) : (
        <div className="overflow-y-auto max-h-[200px]">
          {items.length === 0 ? (
            <div className="px-3 py-2 text-xs text-slate-400">
              {search ? `Không tìm thấy "${search}"` : 'Nhập tên hoặc mã để tìm kiếm'}
            </div>
          ) : (
            items.map((s) => (
              <button
                key={s.maVT}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  onSelect(s)
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-orange-50 border-b border-slate-50 last:border-0"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-800 truncate">{s.tenVT}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{s.maVT} · {s.donViTinh}</p>
                </div>
                <span className={cn(
                  'text-[10px] font-medium shrink-0',
                  s.tonKho <= 0 ? 'text-red-500' : s.isLowStock ? 'text-amber-500' : 'text-emerald-600',
                )}>
                  Tồn: {s.tonKho}
                </span>
              </button>
            ))
          )}
        </div>
      )}

      {search && (
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault()
            onAddNew()
          }}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-orange-600 font-medium hover:bg-orange-50 border-t border-slate-100"
        >
          <PackagePlus className="h-3.5 w-3.5" />
          Thêm "{search}" vào danh mục mới
        </button>
      )}
    </div>,
    document.body,
  )
}

// ─── SupplyComboCell (public API) ─────────────────────────────────────────────

export interface SelectedSupply {
  maVT: string
  tenVT: string
  donViTinh: string
  giaNhap: number
}

interface Props {
  tenVT: string
  placeholder?: string
  cellRef?: (el: HTMLInputElement | null) => void
  onSelect: (s: SelectedSupply) => void
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void
}

export function SupplyComboCell({ tenVT, placeholder = 'Tìm tên hàng...', cellRef, onSelect, onKeyDown }: Props) {
  const [search, setSearch] = useState(tenVT)
  const [open, setOpen] = useState(false)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  // Sync when parent resets the form
  useEffect(() => {
    setSearch(tenVT)
  }, [tenVT])

  const { data: supplyList, isLoading } = useQuery({
    queryKey: ['inventory-supplies-all'],
    queryFn: () => inventoryApi.listSupplies({ limit: 500 }),
    staleTime: 5 * 60_000,
  })

  const filtered = (supplyList?.items ?? []).filter((s) => {
    const q = search.toLowerCase()
    return s.tenVT.toLowerCase().includes(q) || s.maVT.toLowerCase().includes(q)
  }).slice(0, 12)

  const updateRect = useCallback(() => {
    if (inputRef.current) setRect(inputRef.current.getBoundingClientRect())
  }, [])

  const handleFocus = () => {
    updateRect()
    setOpen(true)
  }

  const handleBlur = () => {
    // Delay so onMouseDown of dropdown items fires first
    setTimeout(() => setOpen(false), 150)
  }

  const handleSelect = (s: SupplyItem) => {
    setSearch(s.tenVT)
    setOpen(false)
    onSelect({ maVT: s.maVT, tenVT: s.tenVT, donViTinh: s.donViTinh, giaNhap: Number(s.giaNhap) })
  }

  const handleAddNew = () => {
    setOpen(false)
    setShowAdd(true)
  }

  const setRef = (el: HTMLInputElement | null) => {
    inputRef.current = el
    cellRef?.(el)
  }

  return (
    <>
      <div className="relative">
        <Search className="h-3 w-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
        <input
          ref={setRef}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            updateRect()
          }}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className={cn(
            'w-full h-7 pl-6 pr-2 rounded border text-xs bg-white',
            'border-slate-200 focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-300',
            'placeholder:text-slate-300',
          )}
        />
      </div>

      {open && (
        <Dropdown
          items={filtered}
          search={search}
          rect={rect}
          onSelect={handleSelect}
          onAddNew={handleAddNew}
          loading={isLoading}
        />
      )}

      {showAdd && (
        <AddSupplyDialog
          prefillTen={search}
          onClose={() => setShowAdd(false)}
          onCreated={(created) => {
            setShowAdd(false)
            setSearch(created.tenVT)
            onSelect({ maVT: created.maVT, tenVT: created.tenVT, donViTinh: created.donViTinh, giaNhap: Number(created.giaNhap) })
          }}
        />
      )}
    </>
  )
}
