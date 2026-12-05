import {
  Activity,
  ArrowUpDown,
  BarChart3,
  Bell,
  Clock,
  FlaskConical,
  LayoutDashboard,
  Map,
  Package,
  ScanLine,
  Settings,
  type LucideIcon,
} from 'lucide-react';

export interface NavItemMeta {
  path: string;
  label: string;
  title: string;
  breadcrumb: string;
  icon: LucideIcon;
  group: 'Operations' | 'Intelligence' | 'Facility' | 'System';
}

export const NAV_ITEMS: NavItemMeta[] = [
  {
    path: '/',
    label: 'Main Dashboard',
    title: 'Operations Overview',
    breadcrumb: 'Dashboard',
    icon: LayoutDashboard,
    group: 'Operations',
  },
  {
    path: '/inventory',
    label: 'Inventory Management',
    title: 'Inventory Management',
    breadcrumb: 'Inventory Management',
    icon: Package,
    group: 'Operations',
  },
  {
    path: '/ocr-scanner',
    label: 'OCR Freshness Scanner',
    title: 'OCR Freshness Scanner',
    breadcrumb: 'OCR Scanner',
    icon: ScanLine,
    group: 'Intelligence',
  },
  {
    path: '/sensors',
    label: 'Sensor Monitoring',
    title: 'Environmental Sensor Monitoring',
    breadcrumb: 'Sensor Monitoring',
    icon: Activity,
    group: 'Facility',
  },
  {
    path: '/shelf-life',
    label: 'Shelf Life Prediction',
    title: 'Predictive Shelf Life',
    breadcrumb: 'Shelf Life Prediction',
    icon: Clock,
    group: 'Intelligence',
  },
  {
    path: '/warehouse-heatmap',
    label: 'Warehouse Heat Map',
    title: 'Spatial Warehouse Heat Map',
    breadcrumb: 'Warehouse Heat Map',
    icon: Map,
    group: 'Facility',
  },
  {
    path: '/fifo',
    label: 'FIFO Recommendations',
    title: 'FIFO Dispatch Engine',
    breadcrumb: 'FIFO Recommendations',
    icon: ArrowUpDown,
    group: 'Operations',
  },
  {
    path: '/lab-inventory',
    label: 'Laboratory Inventory',
    title: 'Laboratory Inventory',
    breadcrumb: 'Laboratory Inventory',
    icon: FlaskConical,
    group: 'Facility',
  },
  {
    path: '/notifications',
    label: 'Notifications',
    title: 'Smart Notification Center',
    breadcrumb: 'Notifications',
    icon: Bell,
    group: 'System',
  },
  {
    path: '/analytics',
    label: 'Analytics',
    title: 'Enterprise Inventory Analytics',
    breadcrumb: 'Analytics',
    icon: BarChart3,
    group: 'Intelligence',
  },
  {
    path: '/settings',
    label: 'Settings',
    title: 'System & Threshold Settings',
    breadcrumb: 'Settings',
    icon: Settings,
    group: 'System',
  },
];

export function getRouteMeta(pathname: string): NavItemMeta {
  return NAV_ITEMS.find((item) => item.path === pathname) ?? NAV_ITEMS[0];
}
