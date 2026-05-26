# Hệ thống Quản lý Phòng khám Nha khoa — Setup Guide

## Yêu cầu
- Node.js >= 20
- pnpm >= 9 (`npm i -g pnpm`)

---

## Bước 1 — Cài dependencies

```bash
cd d:\ĐATN
pnpm install
```

## Bước 2 — Khởi tạo shadcn/ui components

```bash
cd apps/web

# Cài các shadcn components cần thiết
pnpm dlx shadcn@latest add button badge separator scroll-area tooltip dropdown-menu avatar dialog table tabs input label select card
```

## Bước 3 — Chạy development server

```bash
# Từ root workspace
pnpm dev

# Hoặc từ apps/web
cd apps/web && pnpm dev
```

Mở http://localhost:3000

---

## Cấu trúc thư mục

```
d:\ĐATN\
├── pnpm-workspace.yaml
├── package.json
└── apps/
    └── web/                         ← Next.js 15 (App Router)
        ├── app/
        │   ├── globals.css          ← Tailwind + CSS variables
        │   ├── layout.tsx           ← Root HTML + Providers
        │   └── page.tsx             ← Entry → MainLayout
        ├── components/
        │   ├── layout/
        │   │   ├── MainLayout.tsx        ← Shell h-screen, flex-col
        │   │   ├── AppHeader.tsx         ← h-10 dark header
        │   │   ├── TopRibbon.tsx         ← h-[52px] module tabs (9 modules)
        │   │   ├── SecondaryToolbar.tsx  ← h-10 context-sensitive actions
        │   │   ├── WorkspaceArea.tsx     ← Document tabs + content panels
        │   │   └── StatusBar.tsx         ← h-6 live clock + info
        │   ├── workspace/
        │   │   ├── WorkspaceRenderer.tsx ← componentKey → Component map
        │   │   └── ComingSoonView.tsx    ← Placeholder cho module chưa làm
        │   ├── modules/
        │   │   ├── dashboard/
        │   │   │   └── DashboardView.tsx  ← Stats + lịch hẹn + alerts
        │   │   └── patients/
        │   │       └── PatientListView.tsx ← Split-pane search + data grid
        │   ├── ui/
        │   │   └── dynamic-icon.tsx       ← Lucide icon by name string
        │   └── providers.tsx              ← React Query provider
        ├── store/
        │   └── workspace.store.ts         ← Zustand: tabs, activeModule
        ├── types/
        │   └── index.ts                   ← Shared TypeScript types
        ├── lib/
        │   ├── modules.config.ts          ← 9 module definitions + toolbar
        │   └── utils.ts                   ← cn() helper
        ├── components.json                ← shadcn config
        ├── tailwind.config.ts
        ├── tsconfig.json
        └── package.json
```

---

## Thêm module mới

1. Tạo component trong `components/modules/<module>/`
2. Đăng ký vào `REGISTRY` trong `WorkspaceRenderer.tsx`
3. Module đã có trong `modules.config.ts` — chỉ cần map `componentKey`

## Layout heights (tổng chrome = 188px)

| Layer | Height | Class |
|-------|--------|-------|
| AppHeader | 40px | `h-10` |
| TopRibbon | 52px | `h-[52px]` |
| SecondaryToolbar | 40px | `h-10` |
| WorkspaceTabs | 34px | `h-[34px]` |
| StatusBar | 24px | `h-6` |
| **Content** | **calc(100vh − 190px)** | `flex-1` |
