'use client'

import { create } from 'zustand'
import type { WorkspaceTab, ModuleId } from '@/types'
import { MODULES } from '@/lib/modules.config'

interface WorkspaceStore {
  // ─── State ──────────────────────────────────────────────────────────────────
  tabs: WorkspaceTab[]
  activeTabId: string | null
  activeModuleId: ModuleId
  selectionCount: number   // rows selected in active view → enables toolbar buttons

  // ─── Actions ────────────────────────────────────────────────────────────────
  openTab: (config: Omit<WorkspaceTab, 'id' | 'isDirty'>) => void
  closeTab: (id: string) => void
  activateTab: (id: string) => void
  activateModule: (id: ModuleId) => void
  markDirty: (id: string, dirty: boolean) => void
  setSelectionCount: (n: number) => void
  updateTabTitle: (id: string, title: string) => void
}

const DASHBOARD_TAB: WorkspaceTab = {
  id: 'dashboard-main',
  title: 'Bảng điều khiển',
  moduleId: 'dashboard',
  componentKey: 'dashboard',
  isDirty: false,
  closeable: false,
}

export const useWorkspaceStore = create<WorkspaceStore>((set, get) => ({
  tabs: [DASHBOARD_TAB],
  activeTabId: DASHBOARD_TAB.id,
  activeModuleId: 'dashboard',
  selectionCount: 0,

  // ── openTab ────────────────────────────────────────────────────────────────
  openTab: (config) => {
    const { tabs } = get()

    // Re-use existing tab with same componentKey + params
    const existing = tabs.find(
      t =>
        t.componentKey === config.componentKey &&
        JSON.stringify(t.params) === JSON.stringify(config.params),
    )
    if (existing) {
      set({ activeTabId: existing.id, activeModuleId: config.moduleId })
      return
    }

    const id = `${config.componentKey}-${Date.now()}`
    const newTab: WorkspaceTab = { ...config, id, isDirty: false }

    set(s => ({
      tabs: [...s.tabs, newTab],
      activeTabId: id,
      activeModuleId: config.moduleId,
      selectionCount: 0,
    }))
  },

  // ── closeTab ───────────────────────────────────────────────────────────────
  closeTab: (id) => {
    const { tabs, activeTabId } = get()
    const idx = tabs.findIndex(t => t.id === id)
    const remaining = tabs.filter(t => t.id !== id)

    let newActiveId = activeTabId
    if (activeTabId === id) {
      newActiveId =
        remaining.length > 0
          ? remaining[Math.max(0, idx - 1)].id
          : null
    }

    const activeTab = remaining.find(t => t.id === newActiveId)
    set({
      tabs: remaining,
      activeTabId: newActiveId,
      activeModuleId: activeTab?.moduleId ?? 'dashboard',
      selectionCount: 0,
    })
  },

  // ── activateTab ────────────────────────────────────────────────────────────
  activateTab: (id) => {
    const tab = get().tabs.find(t => t.id === id)
    if (tab) set({ activeTabId: id, activeModuleId: tab.moduleId, selectionCount: 0 })
  },

  // ── activateModule ─────────────────────────────────────────────────────────
  activateModule: (moduleId) => {
    const { tabs } = get()

    // Switch to existing open tab for this module
    const existing = tabs.find(t => t.moduleId === moduleId)
    if (existing) {
      set({ activeTabId: existing.id, activeModuleId: moduleId, selectionCount: 0 })
      return
    }

    // Open default tab
    const mod = MODULES.find(m => m.id === moduleId)
    if (!mod) return

    get().openTab({
      title: mod.defaultTabTitle,
      moduleId,
      componentKey: mod.defaultComponentKey,
      closeable: moduleId !== 'dashboard',
    })
  },

  // ── markDirty ──────────────────────────────────────────────────────────────
  markDirty: (id, dirty) =>
    set(s => ({
      tabs: s.tabs.map(t => (t.id === id ? { ...t, isDirty: dirty } : t)),
    })),

  // ── setSelectionCount ─────────────────────────────────────────────────────
  setSelectionCount: (n) => set({ selectionCount: n }),

  // ── updateTabTitle ────────────────────────────────────────────────────────
  updateTabTitle: (id, title) =>
    set(s => ({
      tabs: s.tabs.map(t => (t.id === id ? { ...t, title } : t)),
    })),
}))
