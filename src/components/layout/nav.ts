import {
  Activity,
  Calculator,
  ClipboardList,
  Coins,
  DollarSign,
  Database,
  FileText,
  Gauge,
  GitCompare,
  GraduationCap,
  Hourglass,
  Layers,
  Network,
  LayoutDashboard,
  LayoutGrid,
  LineChart,
  type LucideIcon,
  PencilRuler,
  Ruler,
  SlidersHorizontal,
  Table2,
  Tags,
  Target,
  TrendingUp,
  Users,
  Waypoints,
} from 'lucide-react';

export type NavGroup = 'Overview' | 'Operate' | 'Benchmarking' | 'Capital Allocation' | 'Incentive Design';

export interface NavItem {
  path: string;
  label: string;
  short: string;
  icon: LucideIcon;
  group: NavGroup;
  /** Served outside this app (full page load), e.g. the proxied Benchmark Module. */
  external?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  // --- Overview (v3 cockpit) — platform home; the public landing lives at '/'. ---
  { path: '/app', label: 'Control Tower', short: 'Cockpit', icon: Gauge, group: 'Overview' },

  // --- Operate (v3) ---
  { path: '/pricing', label: 'Job Pricing', short: 'Pricing', icon: Tags, group: 'Operate' },
  { path: '/structure', label: 'Ranges Designer', short: 'Structure', icon: Ruler, group: 'Operate' },
  { path: '/employees', label: 'Employees & Architecture', short: 'Employees', icon: Users, group: 'Operate' },
  { path: '/architecture', label: 'CPS Job Architecture', short: 'CPS Jobs', icon: Network, group: 'Operate' },

  // --- Benchmarking (v1) ---
  { path: '/market', label: 'CryptoPayScale Market', short: 'CPS Market', icon: DollarSign, group: 'Benchmarking' },
  { path: '/jobbenchmark/', label: 'Job Benchmark', short: 'Job Benchmark', icon: Target, group: 'Benchmarking', external: true },
  { path: '/dashboard', label: 'Summary Dashboard', short: 'Dashboard', icon: LayoutDashboard, group: 'Benchmarking' },
  { path: '/worksheet', label: 'Benchmark Worksheet', short: 'Worksheet', icon: Table2, group: 'Benchmarking' },
  { path: '/summary', label: 'Executive Summary', short: 'Summary', icon: LineChart, group: 'Benchmarking' },
  { path: '/budget', label: 'Budget Simulator', short: 'Budget', icon: Calculator, group: 'Benchmarking' },
  { path: '/career', label: 'Additional Career Issues', short: 'Career', icon: GraduationCap, group: 'Benchmarking' },
  { path: '/data', label: 'Data Ingestion', short: 'Data', icon: Database, group: 'Benchmarking' },
  { path: '/pulse', label: 'Pulse Survey', short: 'Pulse', icon: Waypoints, group: 'Benchmarking' },

  // --- Capital Allocation (v2) ---
  { path: '/capital/inputs', label: 'Inputs & Assumptions', short: 'Inputs', icon: SlidersHorizontal, group: 'Capital Allocation' },
  { path: '/capital/convexity', label: 'Human Capital Convexity', short: 'Convexity', icon: TrendingUp, group: 'Capital Allocation' },
  { path: '/capital/value-density', label: 'Workforce Value Density', short: 'Value Density', icon: LayoutGrid, group: 'Capital Allocation' },
  { path: '/capital/frontier', label: 'Pay-Productivity Frontier', short: 'Frontier', icon: Activity, group: 'Capital Allocation' },
  { path: '/capital/cost-of-inaction', label: 'Cost of Inaction', short: 'Cost of Inaction', icon: Hourglass, group: 'Capital Allocation' },
  { path: '/capital/total-cost', label: 'Total Workforce Cost', short: 'Total Cost', icon: Coins, group: 'Capital Allocation' },
  { path: '/capital/brief', label: 'Capital Allocation Brief', short: 'Brief', icon: ClipboardList, group: 'Capital Allocation' },

  // --- Incentive Design (Synthetic Equity module) ---
  { path: '/incentives/library', label: 'Plan Library', short: 'Plans', icon: Layers, group: 'Incentive Design' },
  { path: '/incentives/designer', label: 'Plan Designer', short: 'Designer', icon: PencilRuler, group: 'Incentive Design' },
  { path: '/incentives/compare', label: 'Plan Comparison', short: 'Compare', icon: GitCompare, group: 'Incentive Design' },
  { path: '/incentives/brief', label: 'Incentive Plan Brief', short: 'Brief', icon: FileText, group: 'Incentive Design' },
];
