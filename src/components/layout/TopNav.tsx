import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Calendar,
  ChevronDown,
  ChevronRight,
  Menu,
  Search,
  Settings,
  UserCheck,
  X,
} from 'lucide-react';
import { useFoodGuard } from '../../context/FoodGuardContext';
import { getRouteMeta, NAV_ITEMS } from '../../routes/routeMeta';
import { formatRelativeTime } from '../../utils/dateAndFormat';

interface TopNavProps {
  onOpenMobileSidebar: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ onOpenMobileSidebar }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    globalSearch,
    setGlobalSearch,
    inventory,
    labInventory,
    notifications,
    unreadCount,
    markNotificationRead,
    settings,
  } = useFoodGuard();

  const meta = getRouteMeta(location.pathname);

  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchFocused(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [formattedDate] = useState(() =>
    new Date().toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })
  );

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return { pages: [], products: [], lab: [] };
    return {
      pages: NAV_ITEMS.filter(
        (p) => p.label.toLowerCase().includes(q) || p.title.toLowerCase().includes(q)
      ).slice(0, 3),
      products: inventory
        .filter(
          (i) =>
            i.productName.toLowerCase().includes(q) ||
            i.batchId.toLowerCase().includes(q) ||
            i.storageLocation.toLowerCase().includes(q) ||
            i.category.toLowerCase().includes(q)
        )
        .slice(0, 4),
      lab: labInventory
        .filter(
          (l) =>
            l.itemName.toLowerCase().includes(q) ||
            l.code.toLowerCase().includes(q) ||
            l.batchId.toLowerCase().includes(q)
        )
        .slice(0, 2),
    };
  }, [globalSearch, inventory, labInventory]);

  const hasSearchResults =
    searchResults.pages.length > 0 ||
    searchResults.products.length > 0 ||
    searchResults.lab.length > 0;

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#E4E7EC] bg-white px-4 lg:px-6">
      {/* Left: Mobile toggle + Title + Breadcrumbs */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="rounded-md border border-[#E4E7EC] p-1.5 text-[#343B46] hover:bg-[#F7F8F9] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] text-[#5C6470]">
            <Link to="/" className="hover:text-[#181B20]">
              Food Guard AI
            </Link>
            <ChevronRight className="h-3 w-3 text-[#98A2B3]" />
            <span className="truncate font-medium text-[#245C3E]">{meta.breadcrumb}</span>
          </div>
          <h1 className="truncate text-sm font-semibold text-[#181B20] sm:text-[15px]">
            {meta.title}
          </h1>
        </div>
      </div>

      {/* Center/Right: Search + Date + Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Global Search */}
        <div ref={searchRef} className="relative hidden md:block w-64 lg:w-80">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B95A5]" />
          <input
            type="text"
            value={globalSearch}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setGlobalSearch(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Search products, batches, zones..."
            className="h-8 w-full rounded-md border border-[#E4E7EC] bg-[#F7F8F9] pl-8 pr-7 text-xs text-[#181B20] placeholder-[#8B95A5] transition-colors focus:border-[#245C3E] focus:bg-white focus:outline-none"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => setGlobalSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8B95A5] hover:text-[#181B20]"
              aria-label="Clear global search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {searchFocused && globalSearch.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-9 z-40 rounded-md border border-[#E4E7EC] bg-white py-1.5 shadow-lg">
              {!hasSearchResults ? (
                <p className="px-3 py-2 text-xs text-[#5C6470]">
                  No matching records for &ldquo;{globalSearch}&rdquo;
                </p>
              ) : (
                <>
                  {searchResults.pages.length > 0 && (
                    <div className="px-2 py-1">
                      <p className="px-1.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#8B95A5]">
                        Modules
                      </p>
                      {searchResults.pages.map((p) => (
                        <button
                          key={p.path}
                          type="button"
                          onClick={() => {
                            navigate(p.path);
                            setSearchFocused(false);
                          }}
                          className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs text-[#181B20] hover:bg-[#F4F9F6]"
                        >
                          <span>{p.label}</span>
                          <span className="text-[10px] text-[#245C3E]">Open</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.products.length > 0 && (
                    <div className="border-t border-[#F2F4F7] px-2 py-1">
                      <p className="px-1.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#8B95A5]">
                        Inventory Batches
                      </p>
                      {searchResults.products.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            navigate('/inventory');
                            setSearchFocused(false);
                          }}
                          className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs hover:bg-[#F7F8F9]"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#181B20]">
                              {item.productName}
                            </p>
                            <p className="truncate text-[11px] text-[#5C6470]">
                              {item.batchId} · {item.storageLocation}
                            </p>
                          </div>
                          <span className="ml-2 shrink-0 text-[11px] font-mono text-[#5C6470]">
                            {item.quantity} {item.unit}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.lab.length > 0 && (
                    <div className="border-t border-[#F2F4F7] px-2 py-1">
                      <p className="px-1.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#8B95A5]">
                        Laboratory Items
                      </p>
                      {searchResults.lab.map((lab) => (
                        <button
                          key={lab.id}
                          type="button"
                          onClick={() => {
                            navigate('/lab-inventory');
                            setSearchFocused(false);
                          }}
                          className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs hover:bg-[#F7F8F9]"
                        >
                          <span className="truncate text-[#181B20]">{lab.itemName}</span>
                          <span className="ml-2 shrink-0 font-mono text-[10px] text-[#5C6470]">
                            {lab.code}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Date pill */}
        <div className="hidden xl:flex items-center gap-1.5 rounded-md border border-[#E4E7EC] bg-[#F9FAFB] px-2.5 py-1.5 text-xs text-[#5C6470]">
          <Calendar className="h-3.5 w-3.5 text-[#8B95A5]" />
          <span className="tabular-nums">{formattedDate}</span>
        </div>

        {/* Notification Bell */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E7EC] bg-white text-[#343B46] transition-colors hover:bg-[#F7F8F9]"
            aria-label="Open notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#A62B2B] px-1 text-[10px] font-semibold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-10 z-40 w-80 rounded-lg border border-[#E4E7EC] bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-[#E4E7EC] px-3.5 py-2.5">
                <span className="text-xs font-semibold text-[#181B20]">
                  Operational Alerts ({unreadCount} unread)
                </span>
                <Link
                  to="/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="text-[11px] font-medium text-[#245C3E] hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="max-h-72 divide-y divide-[#F2F4F7] overflow-y-auto">
                {notifications.slice(0, 5).map((ntf) => (
                  <button
                    key={ntf.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(ntf.id, true);
                      setNotifOpen(false);
                      navigate('/notifications');
                    }}
                    className={`block w-full px-3.5 py-2.5 text-left transition-colors hover:bg-[#F9FAFB] ${
                      !ntf.read ? 'bg-[#F7FAF8]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-semibold uppercase ${
                          ntf.priority === 'Critical'
                            ? 'text-[#A62B2B]'
                            : ntf.priority === 'High'
                            ? 'text-[#9A5B13]'
                            : 'text-[#245C3E]'
                        }`}
                      >
                        {ntf.priority} · {ntf.category}
                      </span>
                      <span className="text-[10px] text-[#8B95A5]">
                        {formatRelativeTime(ntf.timestamp)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-medium text-[#181B20]">
                      {ntf.title}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Settings Shortcut */}
        <Link
          to="/settings"
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E7EC] bg-white text-[#343B46] transition-colors hover:bg-[#F7F8F9]"
          title="System Settings"
          aria-label="System Settings"
        >
          <Settings className="h-4 w-4" />
        </Link>

        {/* User Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex h-8 items-center gap-2 rounded-md border border-[#E4E7EC] bg-white px-2 text-xs font-medium text-[#181B20] transition-colors hover:bg-[#F7F8F9]"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded bg-[#1B1F24] text-[10px] font-semibold text-white">
              QA
            </span>
            <span className="hidden sm:inline">Ops Lead</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#8B95A5]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-10 z-40 w-56 rounded-lg border border-[#E4E7EC] bg-white py-1.5 shadow-lg">
              <div className="border-b border-[#F2F4F7] px-3.5 py-2">
                <p className="text-xs font-semibold text-[#181B20]">Warehouse QA Lead</p>
                <p className="truncate text-[11px] text-[#5C6470]">
                  {settings.notifications.criticalEscalationEmail}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-[#245C3E]">
                  <UserCheck className="h-3 w-3" />
                  Facility {settings.general.facilityCode}
                </span>
              </div>
              <Link
                to="/settings"
                onClick={() => setProfileOpen(false)}
                className="block px-3.5 py-2 text-xs text-[#343B46] hover:bg-[#F7F8F9]"
              >
                Threshold & Facility Settings
              </Link>
              <Link
                to="/notifications"
                onClick={() => setProfileOpen(false)}
                className="block px-3.5 py-2 text-xs text-[#343B46] hover:bg-[#F7F8F9]"
              >
                Alert Escalation Log ({unreadCount})
              </Link>
              <Link
                to="/analytics"
                onClick={() => setProfileOpen(false)}
                className="block px-3.5 py-2 text-xs text-[#343B46] hover:bg-[#F7F8F9]"
              >
                Export Compliance Report
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
