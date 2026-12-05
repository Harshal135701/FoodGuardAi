import React from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShieldCheck, X } from 'lucide-react';
import { useFoodGuard } from '../../context/FoodGuardContext';
import { NAV_ITEMS } from '../../routes/routeMeta';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { unreadCount, settings } = useFoodGuard();

  const renderLinks = (isCollapsed: boolean) => (
    <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1" aria-label="Main Navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isNotifications = item.path === '/notifications';

        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            onClick={onCloseMobile}
            title={isCollapsed ? item.label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-[#262C34] text-white'
                  : 'text-[#B4BDC8] hover:bg-[#22272E] hover:text-[#F2F4F7]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#3C8D63]" />
                )}
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#55B383]' : 'text-[#8B95A5] group-hover:text-[#D0D7E0]'
                  }`}
                />
                {!isCollapsed && (
                  <span className="flex-1 truncate">{item.label}</span>
                )}
                {isNotifications && unreadCount > 0 && (
                  <span
                    className={`inline-flex items-center justify-center rounded-full bg-[#2E6F4E] text-[10px] font-semibold text-white tabular-nums ${
                      isCollapsed ? 'absolute -top-0.5 right-1 h-4 min-w-4 px-1' : 'h-5 min-w-5 px-1.5'
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#13161A]/60 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Mobile slide-over sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#2A3038] bg-[#1B1F24] text-white transition-transform duration-200 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-[#2A3038] px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#245C3E] text-white">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-white leading-tight">
                Food Guard AI
              </p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-[#8B95A5]">
                {settings.general.facilityCode}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded p-1 text-[#8B95A5] hover:bg-[#262C34] hover:text-white"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {renderLinks(false)}

        <div className="border-t border-[#2A3038] px-4 py-3 text-[11px] text-[#8B95A5]">
          <p className="font-medium text-[#D0D7E0]">Enterprise Ops v2.4</p>
          <p className="mt-0.5 truncate">{settings.general.organizationName}</p>
        </div>
      </aside>

      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 border-r border-[#2A3038] bg-[#1B1F24] text-white transition-all duration-200 ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-[#2A3038] px-3.5">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#245C3E] text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold tracking-tight text-white leading-tight">
                  Food Guard AI
                </p>
                <p className="truncate text-[10px] font-medium uppercase tracking-wider text-[#8B95A5]">
                  {settings.general.facilityCode} · Enterprise
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onToggleCollapse}
            className="rounded p-1 text-[#8B95A5] transition-colors hover:bg-[#262C34] hover:text-white"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {renderLinks(collapsed)}

        <div className="border-t border-[#2A3038] px-3.5 py-3">
          {collapsed ? (
            <div className="flex justify-center">
              <span className="h-2 w-2 rounded-full bg-[#3C8D63]" title="System Nominal" />
            </div>
          ) : (
            <div className="flex items-center justify-between text-[11px] text-[#8B95A5]">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#3C8D63]" />
                Telemetry Active
              </span>
              <span className="font-mono text-[10px]">6 Zones</span>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
