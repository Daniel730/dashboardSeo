'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart2, Bell, Search, Settings, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: BarChart2 },
  { href: '/audit', label: 'Auditoria SEO', icon: Search },
  { href: '/alerts', label: 'Alertas', icon: Bell },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-60 flex-col bg-gray-900 text-white shrink-0">
      <div className="px-5 py-5 border-b border-gray-700/60">
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-blue-400" />
          <span className="font-semibold text-base tracking-tight">SEO Dashboard</span>
        </div>
        <p className="text-xs text-gray-400 mt-0.5">Predictive Analytics</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
              pathname === href
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-gray-700/60">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
        >
          <Settings className="h-4 w-4 shrink-0" />
          Configurações
        </Link>
      </div>
    </aside>
  );
}
