'use client'

import { useMemo, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import timeGridPlugin from '@fullcalendar/timegrid'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import type { EventDropArg, DateSelectArg, EventClickArg, DatesSetArg } from '@fullcalendar/core'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { appointmentsApi } from '@/lib/api'
import { AppointmentDialog } from './AppointmentDialog'
import type { AppointmentItem, AppointmentFormValues, DoctorItem, TrangThaiLichHen } from '@/types/appointment'
import { useToast } from '@/components/ui/use-toast'


const STATUS_COLOR: Record<TrangThaiLichHen, { bg: string; border: string }> = {
  CHO_KHAM: { bg: '#FCD34D', border: '#F59E0B' },
  DANG_KHAM: { bg: '#60A5FA', border: '#2563EB' },
  HOAN_TAT: { bg: '#34D399', border: '#10B981' },
  VANG_MAT: { bg: '#9CA3AF', border: '#6B7280' },
}

export function AppointmentCalendarView({ tab: _tab }: { tab?: unknown } = {}) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selected, setSelected] = useState<AppointmentItem | null>(null)
  const [prefillStart, setPrefillStart] = useState<Date | null>(null)
  const [range, setRange] = useState<{ start?: string; end?: string }>({})
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['appointments', range],
    queryFn: () => appointmentsApi.list(range),
  })

  const { data: doctors = [] } = useQuery<DoctorItem[]>({
    queryKey: ['appointments', 'doctors'],
    queryFn: () => appointmentsApi.listDoctors(),
  })

  const events = useMemo(() => {
    return appointments.map((appt) => {
      const start = new Date(appt.ngayGio)
      const end = new Date(start.getTime() + appt.thoiGianDuKien * 60 * 1000)
      const colors = STATUS_COLOR[appt.trangThai]
      return {
        id: appt.maLH,
        title: `${appt.benhNhan?.hoTen ?? appt.maBN} · ${appt.nhanVien?.hoTen ?? appt.maNV}`,
        start,
        end,
        backgroundColor: colors.bg,
        borderColor: colors.border,
        extendedProps: appt,
      }
    })
  }, [appointments])

  const handleSelect = (info: DateSelectArg) => {
    setSelected(null)
    setPrefillStart(info.start)
    setDialogOpen(true)
  }

  const handleEventClick = (info: EventClickArg) => {
    setSelected(info.event.extendedProps as AppointmentItem)
    setPrefillStart(null)
    setDialogOpen(true)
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
      toast({ title: 'Khong the cap nhat', description: 'Thieu thong tin thoi gian' })
      return
    }
    try {
      await appointmentsApi.update(arg.event.id, { ngayGio: arg.event.start.toISOString() })
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      toast({ title: 'Cap nhat lich hen', description: 'Da doi gio hen thanh cong' })
    } catch (error) {
      arg.revert()
      const message = error instanceof Error ? error.message : 'Khong the cap nhat lich hen'
      toast({ title: 'Xung dot lich', description: message })
    }
  }

  const handleSubmit = async (values: AppointmentFormValues) => {
    try {
      if (selected) {
        await appointmentsApi.update(selected.maLH, values)
        toast({ title: 'Cap nhat lich hen', description: 'Da luu thong tin lich hen' })
      } else {
        await appointmentsApi.create(values)
        toast({ title: 'Tao lich hen', description: 'Da tao lich hen moi' })
      }
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the luu lich hen'
      toast({ title: 'Xung dot lich', description: message })
      throw error
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-hidden relative">
        <FullCalendar
          plugins={[timeGridPlugin, dayGridPlugin, interactionPlugin]}
          initialView="timeGridDay"
          height="100%"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'timeGridDay,timeGridWeek,dayGridMonth',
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
        />
        {isLoading && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center text-sm text-slate-500">
            Dang tai lich hen...
          </div>
        )}
      </div>

      <AppointmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        doctors={doctors}
        initial={selected}
        prefillStart={prefillStart}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
