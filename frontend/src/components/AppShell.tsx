"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Eye,
  Factory,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Menu,
  Plug,
  PlusCircle,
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
  section: string;
  icon: React.ElementType;
  roles: string[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Painel da Planta", section: "Visão Geral", icon: LayoutDashboard, roles: ["Administrador", "Portaria", "Laboratório", "Fornecedor"] },
  { href: "/fornecedores", label: "Fornecedores", section: "Portaria & Logística", icon: Building2, roles: ["Administrador"] },
  { href: "/frota", label: "Frota & Motoristas", section: "Portaria & Logística", icon: Truck, roles: ["Administrador", "Portaria", "Fornecedor"] },
  { href: "/agendamentos", label: "Agendar Doca", section: "Portaria & Logística", icon: CalendarClock, roles: ["Administrador", "Portaria", "Fornecedor"] },
  { href: "/janelas", label: "Fila de Janelas", section: "Portaria & Logística", icon: Eye, roles: ["Administrador", "Portaria", "Laboratório", "Fornecedor"] },
  { href: "/pesagem", label: "Balança Rodoviária", section: "Portaria & Logística", icon: Scale, roles: ["Administrador", "Portaria"] },
  { href: "/analises", label: "Laboratório (Grãos)", section: "Qualidade", icon: FlaskConical, roles: ["Administrador", "Laboratório"] },
  { href: "/quarentena", label: "Comitê Quarentena", section: "Qualidade", icon: ShieldAlert, roles: ["Administrador"] },
  { href: "/integracoes", label: "Hub ERP & Webhooks", section: "Ecossistema", icon: Plug, roles: ["Administrador"] },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const isPublicRoute = pathname === "/login" || pathname === "/autocadastro";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f6f8] dark:bg-[#090f1c]">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-500 dark:text-slate-400">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
          Carregando QualiHub...
        </div>
      </div>
    );
  }

  if (!user || isPublicRoute) {
    return <main className="min-h-screen">{children}</main>;
  }

  const allowedNav = NAV_ITEMS.filter((item) => item.roles.includes(user.perfil));
  const currentNav = allowedNav.find((item) => item.href === pathname);
  const sections = Array.from(new Set(allowedNav.map((i) => i.section)));

  const initials = user.nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  const dataHoje = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  const quickAction =
    user.perfil === "Laboratório"
      ? { href: "/analises", label: "Nova Análise" }
      : { href: "/agendamentos", label: "Agendar Carga" };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-[#f4f6f8] dark:bg-[#090f1c]">
      {/* Industrial Dark Sidebar (Desktop) */}
      <aside
        className={`hidden flex-col border-r border-slate-800/80 bg-slate-900 text-slate-200 transition-all duration-200 lg:flex ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
          <Link href="/" className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-md shadow-brand-900/40">
              <Factory className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-base font-extrabold tracking-tight text-white">QualiHub</div>
                <div className="truncate text-[10px] font-semibold uppercase tracking-widest text-brand-400">
                  Indústria 4.0
                </div>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? "Expandir menu" : "Recolher menu"}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {sections.map((sec) => (
            <div key={sec}>
              {!collapsed && (
                <div className="mb-2 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {sec}
                </div>
              )}
              <div className="space-y-1">
                {allowedNav
                  .filter((i) => i.section === sec)
                  .map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={collapsed ? item.label : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                          active
                            ? "bg-brand-600/20 text-brand-400 ring-1 ring-inset ring-brand-500/30"
                            : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        } ${collapsed ? "justify-center px-0" : ""}`}
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${active ? "text-brand-400" : "text-slate-400"}`} />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </Link>
                    );
                  })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-3 space-y-2.5">
          {!collapsed && (
            <div className="flex items-center gap-3 rounded-xl bg-slate-800/70 p-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-bold text-white">
                {initials || "QH"}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">{user.nome}</div>
                <div className="text-[11px] font-medium text-brand-400">{user.perfil}</div>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            title="Sair da Conta"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-800/60 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            {!collapsed && <span>Sair da Conta</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-slate-900 text-slate-200 shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                  <Factory className="h-4 w-4" />
                </div>
                <span className="font-extrabold text-white">QualiHub</span>
              </div>
              <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-4 overflow-y-auto p-3">
              {sections.map((sec) => (
                <div key={sec}>
                  <div className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {sec}
                  </div>
                  <div className="space-y-1">
                    {allowedNav
                      .filter((i) => i.section === sec)
                      .map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                              active ? "bg-brand-600/20 text-brand-400" : "text-slate-300"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                            {item.label}
                          </Link>
                        );
                      })}
                  </div>
                </div>
              ))}
            </nav>
            <div className="border-t border-slate-800 p-4 space-y-2">
              <ThemeToggle />
              <button
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sair
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/90 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <span>{currentNav?.label || "Painel da Planta"}</span>
              </div>
              <div className="hidden text-[11px] capitalize text-slate-500 dark:text-slate-400 sm:block">
                {dataHoje}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href={quickAction.href}
              className="hidden items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-500 sm:inline-flex"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              {quickAction.label}
            </Link>
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300 md:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              Planta Online
            </span>
            <ThemeToggle compact />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
