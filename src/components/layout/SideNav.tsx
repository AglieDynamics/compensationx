import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LifeBuoy, LogOut, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/authStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import { cn } from '@/lib/cn';
import { BrandLockup } from './BrandLockup';
import { NAV_ITEMS } from './nav';

interface SideNavProps {
  /** Whether the mobile drawer is open. Ignored on lg+ where the rail is static. */
  open: boolean;
  /** Close the mobile drawer (backdrop tap, link tap, or explicit close). */
  onClose: () => void;
}

export function SideNav({ open, onClose }: SideNavProps) {
  const source = useAppStore((s) => s.source);
  const country = useAppStore((s) => s.dataset.meta.country);
  const signOut = useAuthStore((s) => s.signOut);
  const restartTour = useOnboardingStore((s) => s.restart);
  const navigate = useNavigate();

  return (
    <>
      {/* Mobile backdrop — only rendered while the drawer is open. */}
      {open && (
        <div
          onClick={onClose}
          aria-hidden
          className="fixed inset-0 z-40 bg-navy-900/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex h-screen w-[232px] shrink-0 flex-col border-r border-border bg-navy-900 text-white transition-transform duration-200 ease-out',
          'lg:static lg:z-auto lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Link to="/app" className="inline-flex" onClick={onClose}>
            <BrandLockup />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="-mr-1 flex h-8 w-8 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        <nav className="scrollbar-thin flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          {NAV_ITEMS.map((item, i) => {
            const prevGroup = i > 0 ? NAV_ITEMS[i - 1]?.group : undefined;
            const showHeader = item.group !== prevGroup;
            const Icon = item.icon;
            const itemClass = 'group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[0.82rem] font-medium transition-colors';
            return (
              <div key={item.path}>
                {showHeader && (
                  <div className="px-3 pb-1 pt-3 text-[0.62rem] font-semibold uppercase tracking-wider text-white/35">
                    {item.group}
                  </div>
                )}
                {item.external ? (
                  <a href={item.path} onClick={onClose} className={cn(itemClass, 'text-white/70 hover:bg-white/[0.06] hover:text-white')}>
                    <Icon size={16} strokeWidth={2} className="shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </a>
                ) : (
                <NavLink
                  to={item.path}
                  end={item.path === '/app'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      itemClass,
                      isActive ? 'bg-navy-500 text-white shadow-sm' : 'text-white/70 hover:bg-white/[0.06] hover:text-white',
                    )
                  }
                >
                  <Icon size={16} strokeWidth={2} className="shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
                )}
              </div>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/10 px-5 py-3 text-[0.7rem] text-white/55">
          <div className="flex items-center justify-between">
            <span>Active dataset</span>
            <span className={cn('font-semibold', source === 'uploaded' ? 'text-brand-green' : 'text-blue-400')}>
              {source === 'uploaded' ? 'Uploaded' : country}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              restartTour();
              onClose();
            }}
            className="flex w-full items-center gap-1.5 text-white/45 transition-colors hover:text-white/80"
          >
            <LifeBuoy size={13} strokeWidth={2} className="shrink-0" />
            <span>Replay tour</span>
          </button>
          <button
            type="button"
            onClick={() => {
              signOut();
              navigate('/');
            }}
            className="flex w-full items-center gap-1.5 text-white/45 transition-colors hover:text-white/80"
          >
            <LogOut size={13} strokeWidth={2} className="shrink-0" />
            <span>Sign out of demo</span>
          </button>
        </div>
      </aside>
    </>
  );
}
