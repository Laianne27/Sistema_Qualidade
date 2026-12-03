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
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-sm font-medium text-slate-500">Carregando QualiHub...</div>
      </div>
    );
  }

  if (!user || isPublicRoute) {
    return <main className="min-h-screen bg-slate-50">{children}</main>;
  }

  const allowedNav = NAV_ITEMS.filter((item) => item.roles.includes(user.perfil));

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-white font-bold">
            QH
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-slate-900">QualiHub</div>
            <div className="text-[11px] font-medium text-slate-500">Gestão da Qualidade</div>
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
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="mb-3 rounded-lg bg-slate-50 p-3">
            <div className="truncate text-sm font-semibold text-slate-900">{user.nome}</div>
            <div className="mt-0.5 text-xs font-medium text-brand-700">{user.perfil}</div>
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
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-64 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b px-5">
              <span className="font-bold text-slate-900">QualiHub</span>
              <button onClick={() => setMobileOpen(false)} className="rounded p-1 text-slate-500">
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
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active ? "bg-brand-50 text-brand-700" : "text-slate-600"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t p-4">
              <button onClick={handleLogout} className="btn-secondary w-full text-xs">
                <LogOut className="h-3.5 w-3.5" />
                Sair
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100">
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-bold text-slate-900">QualiHub</span>
          <span className="rounded bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-700">{user.perfil}</span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
