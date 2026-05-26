'use client'

import { useState } from 'react'
import { Shield, Users, FileText, BookOpen, Database } from 'lucide-react'
import { PermissionMatrix } from './PermissionMatrix'
import { AuditLogView } from './AuditLogView'
import { ServiceCatalogView } from './ServiceCatalogView'
import { BackupManagerView } from './BackupManagerView'

type Tab = 'accounts' | 'logs' | 'services' | 'backup'

interface Props {
  tab?: { params?: Record<string, unknown> }
}

export function AdminView({ tab: _tab }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('accounts')

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'accounts', label: 'Tài khoản & Phân quyền', icon: Users },
    { id: 'logs', label: 'Nhật ký hệ thống', icon: FileText },
    { id: 'services', label: 'Danh mục dịch vụ', icon: BookOpen },
    { id: 'backup', label: 'Sao lưu & Phục hồi', icon: Database },
  ]

  return (
    <div className="h-full flex flex-col">
      <div className="bg-white border-b px-4 py-2 flex items-center gap-2">
        <Shield className="h-4 w-4 text-slate-500" />
        <span className="text-sm font-semibold text-slate-700">Quản trị hệ thống</span>
      </div>

      <div className="bg-white border-b flex items-center gap-0 px-3 pt-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={[
              'flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-t border border-b-0 mr-0.5 transition-colors',
              activeTab === t.id
                ? 'bg-slate-50 border-slate-300 text-slate-800'
                : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-white hover:text-slate-700',
            ].join(' ')}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden">
        {activeTab === 'accounts' && <PermissionMatrix />}
        {activeTab === 'logs' && <AuditLogView />}
        {activeTab === 'services' && <ServiceCatalogView />}
        {activeTab === 'backup' && <BackupManagerView />}
      </div>
    </div>
  )
}
