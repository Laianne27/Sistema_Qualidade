"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CalendarClock,
  Eye,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Menu,
  Plug,
  Scale,
  ShieldAlert,
  Truck,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/contexts/ThemeContext";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  roles: string[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Início & BI", icon: LayoutDashboard, roles: ["Administrador", "Portaria", "Laboratório", "Fornecedor"] },
  { href: "/fornecedores", label: "Fornecedores", icon: Building2, roles: ["Administrador"] },
  { href: "/frota", label: "Motoristas e Veículos", icon: Truck, roles: ["Administrador", "Portaria", "Fornecedor"] },
  { href: "/agendamentos", label: "Agendar Entrega", icon: CalendarClock, roles: ["Administrador", "Portaria", "Fornecedor"] },
  { href: "/janelas", label: "Painel de Janelas", icon: Eye, roles: ["Administrador", "Portaria", "Laboratório", "Fornecedor"] },
  { href: "/analises", label: "Análise de Qualidade", icon: FlaskConical, roles: ["Administrador", "Laboratório"] },
  { href: "/pesagem", label: "Pesagem (Balança)", icon: Scale, roles: ["Administrador", "Portaria"] },
  { href: "/quarentena", label: "Gestão de Quarentena", icon: ShieldAlert, roles: ["Administrador"] },
  { href: "/integracoes", label: "Hub de Integrações", icon: Plug, roles: ["Administrador"] },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isPublicRoute = pathname === "/login" || pathname === "/autocadastro";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-500 dark:text-slate-400">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
          Carregando QualiHub...
        </div>
      </div>
    );
  }

  if (!user || isPublicRoute) {
    return <main className="min-h-screen bg-slate-50 dark:bg-slate-950">{children}</main>;
  }

  const allowedNav = NAV_ITEMS.filter((item) => item.roles.includes(user.perfil));
  const currentNav = allowedNav.find((item) => item.href === pathname);
  const initials = user.nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-slate-200/90 px-5 dark:border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-700 to-brand-500 text-sm font-extrabold text-white shadow-sm">
            QH
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-slate-900 dark:text-white">QualiHub</div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Gestão da Qualidade</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {allowedNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-brand-50 text-brand-700 shadow-sm dark:bg-brand-600/20 dark:text-brand-400"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200/90 p-4 space-y-3 dark:border-slate-800">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white dark:bg-brand-600">
              {initials || "QH"}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{user.nome}</div>
              <div className="text-xs font-medium text-brand-700 dark:text-brand-400">{user.perfil}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-secondary w-full text-xs">
            <LogOut className="h-3.5 w-3.5" />
            Sair da Conta
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-64 flex-col bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
              <span className="font-bold text-slate-900 dark:text-white">QualiHub</span>
              <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {allowedNav.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-brand-50 text-brand-700 dark:bg-brand-600/20 dark:text-brand-400"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-slate-200 p-4 space-y-2 dark:border-slate-800">
              <ThemeToggle />
              <button onClick={handleLogout} className="btn-secondary w-full text-xs">
                <LogOut className="h-3.5 w-3.5" />
                Sair
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar Desktop & Mobile */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/90 bg-white/85 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
              <span className="hidden text-slate-400 dark:text-slate-500 sm:inline">QualiHub /</span>
              <span>{currentNav?.label || "Painel"}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Online
            </span>
            <ThemeToggle compact />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
