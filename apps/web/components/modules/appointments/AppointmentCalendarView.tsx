'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import timeGridPlugin from '@fullcalendar/timegrid'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import type { EventDropArg, DateSelectArg, EventClickArg, DatesSetArg } from '@fullcalendar/core'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Calendar, CalendarDays, Loader2, Search, TableIcon, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { appointmentsApi } from '@/lib/api'
import { useWorkspaceStore } from '@/store/workspace.store'
import { useToast } from '@/components/ui/use-toast'
import { cn } from '@/lib/utils'
import { AppointmentDialog } from './AppointmentDialog'
import { AppointmentDetailDialog } from './AppointmentDetailDialog'
import { AppointmentConfirmDialog } from './AppointmentConfirmDialog'
import { AppointmentRemindDialog } from './AppointmentRemindDialog'
import { TodayAppointmentsPanel } from './TodayAppointmentsPanel'
import type {
  AppointmentItem,
  AppointmentFormValues,
  DoctorItem,
  TrangThaiLichHen,
} from '@/types/appointment'

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_COLOR: Record<TrangThaiLichHen, { bg: string; border: string; text: string }> = {
  CHO_KHAM:  { bg: '#FEF3C7', border: '#F59E0B', text: '#92400E' },
  DANG_KHAM: { bg: '#DBEAFE', border: '#2563EB', text: '#1E3A8A' },
  HOAN_TAT:  { bg: '#D1FAE5', border: '#10B981', text: '#065F46' },
  VANG_MAT:  { bg: '#F1F5F9', border: '#94A3B8', text: '#475569' },
}

const STATUS_LABEL: Record<TrangThaiLichHen, string> = {
  CHO_KHAM:  'Chờ khám',
  DANG_KHAM: 'Đang khám',
  HOAN_TAT:  'Hoàn tất',
  VANG_MAT:  'Vắng mặt',
}

const STATUS_CHIP: Record<TrangThaiLichHen, string> = {
  CHO_KHAM:  'bg-amber-100 text-amber-700 border-amber-200',
  DANG_KHAM: 'bg-blue-100  text-blue-700  border-blue-200',
  HOAN_TAT:  'bg-green-100 text-green-700 border-green-200',
  VANG_MAT:  'bg-slate-100 text-slate-500 border-slate-200',
}

// ─── AppointmentCalendarView ──────────────────────────────────────────────────

export function AppointmentCalendarView({ tab: _tab }: { tab?: unknown } = {}) {
  // ── View mode ──────────────────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar')

  // List view date range
  const today = new Date().toISOString().split('T')[0]
  const [listFromDate, setListFromDate] = useState(today)
  const [listToDate, setListToDate] = useState(today)
  const [activeListRange, setActiveListRange] = useState<{ start: string; end: string } | null>(null)

  // selected appointment
  const [selectedAppt, setSelectedAppt] = useState<AppointmentItem | null>(null)
  const [selectedListId, setSelectedListId] = useState<string | null>(null)

  // detail dialog
  const [detailOpen, setDetailOpen] = useState(false)
  // edit dialog
  const [editOpen, setEditOpen] = useState(false)
  const [editAppt, setEditAppt] = useState<AppointmentItem | null>(null)
  // new appointment dialog
  const [newOpen, setNewOpen] = useState(false)
  const [prefillStart, setPrefillStart] = useState<Date | null>(null)
  // confirm / remind dialogs
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [remindOpen, setRemindOpen] = useState(false)

  const [range, setRange] = useState<{ start?: string; end?: string }>({})
  const [refreshFlash, setRefreshFlash] = useState(false)

  const { toast } = useToast()
  const queryClient = useQueryClient()
  const calendarRef = useRef<InstanceType<typeof FullCalendar>>(null)
  const { pendingAction, clearAction, setRefreshing, setSelectionCount, activeModuleId } = useWorkspaceStore()

  // ── Data ──────────────────────────────────────────────────────────────────
  const { data: appointments = [], isLoading, refetch } = useQuery({
    queryKey: ['appointments', range],
    queryFn: () => appointmentsApi.list(range),
  })

  const { data: doctors = [] } = useQuery<DoctorItem[]>({
    queryKey: ['appointments', 'doctors'],
    queryFn: () => appointmentsApi.listDoctors(),
  })

  // List view query (date-range based)
  const { data: listAppointments = [], isLoading: isLoadingList, refetch: refetchList } = useQuery({
    queryKey: ['appointments', 'list-view', activeListRange],
    queryFn: () => activeListRange ? appointmentsApi.list(activeListRange) : Promise.resolve([]),
    enabled: viewMode === 'list' && !!activeListRange,
    staleTime: 30_000,
  })

  // ── Toolbar action handler ────────────────────────────────────────────────
  useEffect(() => {
    if (!pendingAction || activeModuleId !== 'appointments') return
    clearAction()

    switch (pendingAction) {
      case 'add':
        setPrefillStart(new Date())
        setNewOpen(true)
        break

      case 'today':
        if (viewMode === 'calendar') {
          calendarRef.current?.getApi().today()
          calendarRef.current?.getApi().changeView('timeGridDay')
        }
        break

      case 'refresh':
        handleRefresh()
        break

      case 'confirm':
        if (selectedAppt) setConfirmOpen(true)
        break

      case 'remind':
        if (selectedAppt) setRemindOpen(true)
        break
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingAction])

  // ── Refresh ───────────────────────────────────────────────────────────────
  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    setRefreshFlash(true)
    await Promise.all([refetch(), viewMode === 'list' ? refetchList() : Promise.resolve()])
    setRefreshing(false)
    setTimeout(() => setRefreshFlash(false), 700)
  }, [refetch, refetchList, setRefreshing, viewMode])

  // ── Calendar events ───────────────────────────────────────────────────────
  const events = useMemo(() =>
    appointments.map((appt) => {
      const start = new Date(appt.ngayGio)
      const end = new Date(start.getTime() + appt.thoiGianDuKien * 60 * 1000)
      const colors = STATUS_COLOR[appt.trangThai]
      return {
        id: appt.maLH,
        title: `${appt.benhNhan?.hoTen ?? appt.maBN}`,
        start,
        end,
        backgroundColor: colors.bg,
        borderColor: colors.border,
        textColor: colors.text,
        extendedProps: appt,
      }
    }),
    [appointments],
  )

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSelect = (info: DateSelectArg) => {
    setPrefillStart(info.start)
    setNewOpen(true)
  }

  const handleEventClick = (info: EventClickArg) => {
    const appt = info.event.extendedProps as AppointmentItem
    setSelectedAppt(appt)
    setSelectionCount(1)
    setDetailOpen(true)
  }

  const handleOpenEdit = (appt: AppointmentItem) => {
    setEditAppt(appt)
    setEditOpen(true)
  }

  const handleDatesSet = (arg: DatesSetArg) => {
    setRange({
      start: arg.start.toISOString(),
      end: arg.end.toISOString(),
    })
  }

  const handleEventDrop = async (arg: EventDropArg) => {
    if (!arg.event.start) {
      arg.revert()
      toast({ title: 'Không thể cập nhật', description: 'Thiếu thông tin thời gian' })
      return
    }
    try {
      await appointmentsApi.update(arg.event.id, { ngayGio: arg.event.start.toISOString() })
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      toast({ title: 'Cập nhật lịch hẹn', description: 'Đã dời giờ hẹn thành công' })
    } catch (error) {
      arg.revert()
      const msg = error instanceof Error ? error.message : 'Không thể cập nhật lịch hẹn'
      toast({ title: 'Xung đột lịch', description: msg })
    }
  }

  const handleSubmitNew = async (values: AppointmentFormValues) => {
    try {
      await appointmentsApi.create(values)
      toast({ title: 'Đặt lịch hẹn', description: 'Đã tạo lịch hẹn mới thành công' })
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      // Navigate calendar to the created appointment's date
      if (viewMode === 'calendar' && calendarRef.current) {
        calendarRef.current.getApi().gotoDate(new Date(values.ngayGio))
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Không thể lưu lịch hẹn'
      toast({ title: 'Lỗi', description: msg })
      throw error
    }
  }

  const handleSubmitEdit = async (values: AppointmentFormValues) => {
    if (!editAppt) return
    try {
      await appointmentsApi.update(editAppt.maLH, values)
      toast({ title: 'Cập nhật lịch hẹn', description: 'Đã lưu thông tin lịch hẹn' })
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      if (viewMode === 'calendar' && calendarRef.current && values.ngayGio) {
        calendarRef.current.getApi().gotoDate(new Date(values.ngayGio))
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Không thể cập nhật lịch hẹn'
      toast({ title: 'Lỗi', description: msg })
      throw error
    }
  }

  const handleCancelAppt = async (maLH: string, lyDo: string) => {
    await appointmentsApi.update(maLH, {
      trangThai: 'VANG_MAT',
      ghiChu: `[Hủy lịch] ${lyDo}`,
    })
    queryClient.invalidateQueries({ queryKey: ['appointments'] })
    toast({ title: 'Đã hủy lịch hẹn', description: 'Lịch hẹn đã được hủy thành công' })
  }

  const handleConfirmAppt = async (maLH: string, ghiChu?: string) => {
    await appointmentsApi.confirm(maLH, ghiChu)
    queryClient.invalidateQueries({ queryKey: ['appointments'] })
    toast({ title: 'Đã xác nhận lịch hẹn', description: 'Lịch hẹn đã được xác nhận thành công' })
  }

  const handleRemindAppt = async (maLH: string) => {
    await appointmentsApi.remind(maLH)
    toast({ title: 'Đã gửi nhắc lịch', description: 'Tin nhắc lịch đã được thêm vào hàng đợi gửi' })
  }

  const handleClickTodayAppt = (appt: AppointmentItem) => {
    setSelectedAppt(appt)
    setSelectionCount(1)
    setDetailOpen(true)
  }

  const handleListSearch = useCallback(() => {
    setActiveListRange({
      start: new Date(listFromDate + 'T00:00:00').toISOString(),
      end:   new Date(listToDate   + 'T23:59:59').toISOString(),
    })
  }, [listFromDate, listToDate])

  const handleListRowClick = (appt: AppointmentItem) => {
    setSelectedListId(appt.maLH)
    setSelectedAppt(appt)
    setSelectionCount(1)
    setDetailOpen(true)
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="h-full flex overflow-hidden">

      {/* LEFT: Today's appointments panel */}
      <div className="w-64 shrink-0 flex flex-col overflow-hidden">
        <TodayAppointmentsPanel
          appointments={appointments}
          isLoading={isLoading}
          onClickAppointment={handleClickTodayAppt}
        />
      </div>

      {/* RIGHT: View area */}
      <div className={cn(
        'flex-1 flex flex-col overflow-hidden transition-opacity',
        refreshFlash && 'opacity-50',
      )}>

        {/* View mode toggle bar */}
        <div className="shrink-0 flex items-center gap-2 px-3 py-1.5 border-b border-slate-200 bg-slate-50">
          <button
            onClick={() => setViewMode('calendar')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-colors',
              viewMode === 'calendar'
                ? 'bg-purple-600 text-white'
                : 'bg-white border border-slate-200 text-slate-500 hover:text-slate-700',
            )}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            Lịch hẹn
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-colors',
              viewMode === 'list'
                ? 'bg-purple-600 text-white'
                : 'bg-white border border-slate-200 text-slate-500 hover:text-slate-700',
            )}
          >
            <TableIcon className="w-3.5 h-3.5" />
            Danh sách lịch hẹn
          </button>
        </div>

        {/* ── CALENDAR VIEW ─────────────────────────────────────────────── */}
        {viewMode === 'calendar' && (
          <div className="flex-1 overflow-hidden relative">
            <FullCalendar
              ref={calendarRef}
              plugins={[timeGridPlugin, dayGridPlugin, interactionPlugin]}
              initialView="timeGridDay"
              height="100%"
              locale="vi"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'timeGridDay,timeGridWeek,dayGridMonth',
              }}
              buttonText={{
                today: 'Hôm nay',
                day: 'Ngày',
                week: 'Tuần',
                month: 'Tháng',
              }}
              events={events}
              editable
              selectable
              selectMirror
              eventDrop={handleEventDrop}
              select={handleSelect}
              eventClick={handleEventClick}
              datesSet={handleDatesSet}
              nowIndicator
              slotDuration="00:15:00"
              slotLabelFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
              eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
              allDaySlot={false}
              dayMaxEvents
              noEventsText="Không có lịch hẹn"
              eventContent={(eventInfo) => (
                <div className="p-0.5 overflow-hidden">
                  <div className="text-[11px] font-semibold leading-tight truncate">
                    {eventInfo.timeText} · {eventInfo.event.title}
                  </div>
                  {(eventInfo.event.extendedProps as AppointmentItem).nhanVien && (
                    <div className="text-[10px] opacity-80 truncate">
                      {(eventInfo.event.extendedProps as AppointmentItem).nhanVien?.hoTen}
                    </div>
                  )}
                </div>
              )}
            />

            {isLoading && (
              <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang tải lịch hẹn...
              </div>
            )}
          </div>
        )}

        {/* ── LIST VIEW ─────────────────────────────────────────────────── */}
        {viewMode === 'list' && (
          <div className="flex-1 flex flex-col overflow-hidden">

            {/* Date filter bar */}
            <div className="shrink-0 bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-3 flex-wrap">
              <span className="text-xs text-slate-500 whitespace-nowrap">Chọn từ ngày:</span>
              <input
                type="date"
                value={listFromDate}
                onChange={e => setListFromDate(e.target.value)}
                className="h-7 px-2 text-xs border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-purple-400"
              />
              <span className="text-xs text-slate-500">đến:</span>
              <input
                type="date"
                value={listToDate}
                onChange={e => setListToDate(e.target.value)}
                className="h-7 px-2 text-xs border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-purple-400"
              />
              <Button
                size="sm"
                className="h-7 px-3 text-xs gap-1 bg-purple-600 hover:bg-purple-700"
                onClick={handleListSearch}
              >
                <Search className="w-3 h-3" />
                Tìm kiếm
              </Button>
              <span className="ml-auto text-[11px] text-slate-400 whitespace-nowrap">
                {isLoadingList
                  ? 'Đang tải...'
                  : activeListRange
                    ? `${listAppointments.length} lịch hẹn`
                    : 'Chọn khoảng ngày và nhấn Tìm kiếm'}
              </span>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto">
              {isLoadingList ? (
                <div className="flex items-center justify-center h-32 gap-2 text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Đang tải...</span>
                </div>
              ) : !activeListRange ? (
                <div className="flex flex-col items-center justify-center h-40 gap-2 text-slate-300">
                  <Calendar className="w-10 h-10" />
                  <p className="text-sm text-slate-400">Chọn khoảng ngày và nhấn Tìm kiếm để xem danh sách</p>
                </div>
              ) : listAppointments.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 gap-2 text-slate-300">
                  <Users className="w-8 h-8" />
                  <p className="text-sm text-slate-400">Không có lịch hẹn nào trong khoảng thời gian này</p>
                </div>
              ) : (
                <table className="w-full text-xs border-collapse">
                  <thead className="sticky top-0 bg-slate-100 border-b border-slate-200 z-10">
                    <tr>
                      <th className="text-center px-2 py-2.5 font-semibold text-slate-600 w-8">#</th>
                      <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-24">Ngày</th>
                      <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-16">Giờ</th>
                      <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-28">Số HS</th>
                      <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Tên bệnh nhân</th>
                      <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-28">Điện thoại</th>
                      <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-40">Địa chỉ</th>
                      <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-32">Bác sĩ</th>
                      <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-36">Nội dung</th>
                      <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-36">Ghi chú</th>
                      <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-20">Trạng thái</th>
                      <th className="text-center px-2 py-2.5 font-semibold text-slate-600 w-16">Đã đến</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listAppointments.map((appt, i) => {
                      const dt = new Date(appt.ngayGio)
                      const isSelected = selectedListId === appt.maLH
                      return (
                        <tr
                          key={appt.maLH}
                          onClick={() => handleListRowClick(appt)}
                          className={cn(
                            'border-b border-slate-100 cursor-pointer transition-colors',
                            isSelected ? 'bg-purple-50' : 'hover:bg-slate-50',
                          )}
                        >
                          <td className="px-2 py-2 text-center text-slate-400 font-mono">{i + 1}</td>
                          <td className="px-3 py-2 text-center text-slate-600 whitespace-nowrap">
                            {dt.toLocaleDateString('vi-VN')}
                          </td>
                          <td className="px-3 py-2 text-center font-mono text-slate-600">
                            {dt.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })}
                          </td>
                          <td className="px-3 py-2 font-mono text-slate-500 text-[11px]">
                            {appt.benhNhan?.maBN ?? appt.maBN}
                          </td>
                          <td className="px-3 py-2 font-medium text-slate-800">
                            {appt.benhNhan?.hoTen ?? '—'}
                          </td>
                          <td className="px-3 py-2 font-mono text-slate-600">
                            {appt.benhNhan?.soDienThoai ?? '—'}
                          </td>
                          <td className="px-3 py-2 text-slate-500 truncate max-w-[160px]">
                            {appt.benhNhan?.diaChi ?? '—'}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {appt.nhanVien?.hoTen ?? '—'}
                          </td>
                          <td className="px-3 py-2 text-slate-600 truncate max-w-[144px]">
                            {appt.loaiDichVu ?? '—'}
                          </td>
                          <td className="px-3 py-2 text-slate-500 truncate max-w-[144px]">
                            {appt.ghiChu ?? '—'}
                          </td>
                          <td className="px-3 py-2 text-center">
                            <span className={cn(
                              'inline-block px-1.5 py-0.5 rounded-full text-[10px] font-medium border whitespace-nowrap',
                              STATUS_CHIP[appt.trangThai],
                            )}>
                              {STATUS_LABEL[appt.trangThai]}
                            </span>
                          </td>
                          <td className="px-2 py-2 text-center">
                            <input
                              type="checkbox"
                              readOnly
                              checked={appt.trangThai === 'HOAN_TAT' || appt.trangThai === 'DANG_KHAM'}
                              className="w-4 h-4 accent-purple-600 cursor-default"
                            />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Detail dialog */}
      <AppointmentDetailDialog
        open={detailOpen}
        appointment={selectedAppt}
        onClose={() => setDetailOpen(false)}
        onEdit={handleOpenEdit}
        onCancel={handleCancelAppt}
        onCancelSuccess={() => setDetailOpen(false)}
        onConfirm={(appt) => { setSelectedAppt(appt); setConfirmOpen(true) }}
        onRemind={(appt) => { setSelectedAppt(appt); setRemindOpen(true) }}
      />

      {/* Confirm dialog */}
      <AppointmentConfirmDialog
        open={confirmOpen}
        appointment={selectedAppt}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmAppt}
      />

      {/* Remind dialog */}
      <AppointmentRemindDialog
        open={remindOpen}
        appointment={selectedAppt}
        onClose={() => setRemindOpen(false)}
        onSend={handleRemindAppt}
      />

      {/* Edit dialog */}
      <AppointmentDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        doctors={doctors}
        initial={editAppt}
        onSubmit={handleSubmitEdit}
      />

      {/* New appointment dialog */}
      <AppointmentDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        doctors={doctors}
        initial={null}
        prefillStart={prefillStart}
        onSubmit={handleSubmitNew}
      />
    </div>
  )
}
