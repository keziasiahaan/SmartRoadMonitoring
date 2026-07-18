import { useState, useEffect, useRef, useCallback } from "react";
import {
  MapPin, Bell, Search, Menu, X, ChevronRight, ChevronDown,
  AlertTriangle, CheckCircle, Clock, TrendingUp, Users, FileText,
  Settings, LogOut, Home, Map, Plus, Filter, Download, Eye,
  Camera, Upload, Navigation, Layers, ZoomIn, ZoomOut, Maximize,
  BarChart2, PieChart as PieChartIcon, Activity, Shield, UserCheck, Trash2,
  ArrowUpRight, ArrowDownRight, RefreshCw, MoreVertical,
  Star, Phone, Mail, Globe, Calendar, ThumbsUp, MessageSquare,
  Car, AlertCircle, Info, ChevronLeft, Check, Crosshair,
  Thermometer, Wind, Droplets, Sun, CloudRain, User,
  Edit3, Lock, HelpCircle, ExternalLink, Flag, LayoutDashboard,
  ClipboardList, BarChart as BarChartIcon, Sliders
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Page =
  | "landing" | "login" | "register"
  | "dashboard" | "map" | "create-report" | "report-detail"
  | "report-history" | "profile" | "notifications"
  | "admin-dashboard" | "report-verification" | "analytics"
  | "user-management" | "settings" | "404";

type Severity = "minor" | "medium" | "severe";
type Status = "submitted" | "verified" | "in-progress" | "completed";
type Role = "citizen" | "admin";

// Pages that require admin role
const ADMIN_PAGES: Page[] = ["admin-dashboard", "report-verification", "analytics", "user-management"];
// Default home page per role
const ROLE_HOME: Record<Role, Page> = { citizen: "dashboard", admin: "admin-dashboard" };

interface Report {
  id: string;
  title: string;
  location: string;
  district: string;
  severity: Severity;
  status: Status;
  date: string;
  reporter: string;
  description: string;
  lat: number;
  lng: number;
  images: string[];
  upvotes: number;
  comments: number;
}

// ─── Mock Data ─────────────────────────────────────────────────────────────────

const REPORTS: Report[] = [
  { id: "RPT-001", title: "Jalan Berlubang Dalam", location: "Jl. Raya Dramaga KM 7", district: "Dramaga", severity: "severe", status: "in-progress", date: "2024-07-12", reporter: "Budi Santoso", description: "Lubang besar di tengah jalan dengan kedalaman sekitar 30cm, sangat berbahaya bagi pengendara motor.", lat: -6.5578, lng: 106.7248, images: ["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=400&fit=crop&auto=format"], upvotes: 47, comments: 12 },
  { id: "RPT-002", title: "Aspal Retak Parah", location: "Jl. Sholeh Iskandar No. 45", district: "Tanah Sareal", severity: "medium", status: "verified", date: "2024-07-11", reporter: "Siti Rahayu", description: "Retakan memanjang sepanjang 50 meter pada permukaan jalan.", lat: -6.5901, lng: 106.7893, images: ["https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&h=400&fit=crop&auto=format"], upvotes: 23, comments: 5 },
  { id: "RPT-003", title: "Bahu Jalan Longsor", location: "Jl. Pajajaran No. 12", district: "Bogor Utara", severity: "severe", status: "submitted", date: "2024-07-10", reporter: "Ahmad Fauzi", description: "Bahu jalan longsor akibat hujan deras, mempersempit lebar jalan.", lat: -6.5750, lng: 106.8124, images: ["https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=600&h=400&fit=crop&auto=format"], upvotes: 61, comments: 18 },
  { id: "RPT-004", title: "Marka Jalan Pudar", location: "Jl. Raya Ciawi No. 3", district: "Ciawi", severity: "minor", status: "completed", date: "2024-07-09", reporter: "Dewi Kusuma", description: "Marka jalan sudah sangat pudar, tidak terlihat di malam hari.", lat: -6.6401, lng: 106.8567, images: ["https://images.unsplash.com/photo-1519003300449-424ad0405076?w=600&h=400&fit=crop&auto=format"], upvotes: 8, comments: 2 },
  { id: "RPT-005", title: "Drainase Tersumbat", location: "Jl. KH. Sholeh Iskandar", district: "Tanah Sareal", severity: "medium", status: "verified", date: "2024-07-08", reporter: "Rudi Hermawan", description: "Saluran drainase tersumbat sampah, menyebabkan genangan saat hujan.", lat: -6.5820, lng: 106.7950, images: ["https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=600&h=400&fit=crop&auto=format"], upvotes: 34, comments: 7 },
  { id: "RPT-006", title: "Jembatan Retak", location: "Jl. Raya Cibinong KM 4", district: "Cibinong", severity: "severe", status: "in-progress", date: "2024-07-07", reporter: "Hendra Wijaya", description: "Retak struktural pada jembatan, diperlukan penanganan segera.", lat: -6.4789, lng: 106.8614, images: ["https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=600&h=400&fit=crop&auto=format"], upvotes: 89, comments: 24 },
];

const USERS = [
  { id: "USR-001", name: "Budi Santoso", email: "budi.s@gmail.com", role: "user", reports: 8, joined: "2024-01-15", status: "active", avatar: "BS" },
  { id: "USR-002", name: "Siti Rahayu", email: "siti.r@gmail.com", role: "user", reports: 12, joined: "2024-02-20", status: "active", avatar: "SR" },
  { id: "USR-003", name: "Ahmad Fauzi", email: "ahmad.f@gmail.com", role: "user", reports: 5, joined: "2024-03-10", status: "active", avatar: "AF" },
  { id: "USR-004", name: "Dewi Kusuma", email: "dewi.k@gmail.com", role: "admin", reports: 0, joined: "2023-11-05", status: "active", avatar: "DK" },
  { id: "USR-005", name: "Rudi Hermawan", email: "rudi.h@gmail.com", role: "user", reports: 3, joined: "2024-04-01", status: "inactive", avatar: "RH" },
];

// ─── Utility helpers ─────────────────────────────────────────────────────────

const severityConfig = {
  minor: { label: "Ringan", color: "#5CB85C", bg: "bg-[#5CB85C]/10", text: "text-[#5CB85C]", border: "border-[#5CB85C]/30" },
  medium: { label: "Sedang", color: "#F28C28", bg: "bg-[#F28C28]/10", text: "text-[#F28C28]", border: "border-[#F28C28]/30" },
  severe: { label: "Parah", color: "#D9534F", bg: "bg-[#D9534F]/10", text: "text-[#D9534F]", border: "border-[#D9534F]/30" },
};

const statusConfig = {
  submitted: { label: "Diterima", icon: Clock, color: "#6B7E8F", bg: "bg-slate-100", text: "text-slate-600" },
  verified: { label: "Terverifikasi", icon: CheckCircle, color: "#1F6F78", bg: "bg-teal-50", text: "text-teal-700" },
  "in-progress": { label: "Diproses", icon: Activity, color: "#F28C28", bg: "bg-orange-50", text: "text-orange-600" },
  completed: { label: "Selesai", icon: CheckCircle, color: "#5CB85C", bg: "bg-green-50", text: "text-green-600" },
};

function Badge({ severity }: { severity: Severity }) {
  const cfg = severityConfig[severity];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cfg.color }} />
      {cfg.label}
    </span>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const cfg = statusConfig[status];
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
      <Icon size={11} />
      {cfg.label}
    </span>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

function Sidebar({ page, setPage, role, collapsed, setCollapsed, onLogout }: {
  page: Page; setPage: (p: Page) => void; role: Role;
  collapsed: boolean; setCollapsed: (v: boolean) => void;
  onLogout: () => void;
}) {
  const citizenNav = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "map", label: "Peta Interaktif", icon: Map },
    { id: "create-report", label: "Buat Laporan", icon: Plus },
    { id: "report-history", label: "Laporan Saya", icon: ClipboardList },
    { id: "notifications", label: "Notifikasi", icon: Bell },
    { id: "profile", label: "Profil Saya", icon: User },
  ];
  const adminNav = [
    { id: "admin-dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "map", label: "Peta Interaktif", icon: Map },
    { id: "report-verification", label: "Verifikasi Laporan", icon: Shield },
    { id: "analytics", label: "Analitik", icon: BarChartIcon },
    { id: "user-management", label: "Manajemen User", icon: Users },
    { id: "notifications", label: "Notifikasi", icon: Bell },
  ];

  const navItems = role === "admin" ? adminNav : citizenNav;

  return (
    <aside className={`fixed left-0 top-0 h-full z-30 flex flex-col transition-all duration-300 ${collapsed ? "w-16" : "w-60"}`}
      style={{ background: "#203646" }}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: "linear-gradient(135deg, #1F6F78, #F28C28)" }}>
          <Map size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="text-white font-bold text-sm leading-tight">Smart Road</div>
            <div className="text-white/50 text-xs">Monitoring Bogor</div>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="ml-auto text-white/40 hover:text-white transition-colors">
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Role badge */}
      {!collapsed && (
        <div className="mx-3 mt-3 mb-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-center"
          style={{ background: role === "admin" ? "rgba(242,140,40,0.15)" : "rgba(31,111,120,0.15)", color: role === "admin" ? "#F28C28" : "#1F6F78" }}>
          {role === "admin" ? "Administrator" : "Warga / Citizen"}
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
        {navItems.map(item => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button key={item.id} onClick={() => setPage(item.id as Page)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group
                ${active ? "bg-[#1F6F78] text-white" : "text-white/60 hover:bg-white/8 hover:text-white"}`}
              title={collapsed ? item.label : undefined}>
              <Icon size={18} className="flex-shrink-0" />
              {!collapsed && <span className="text-sm font-medium truncate">{item.label}</span>}
              {active && !collapsed && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/80" />}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-2 pb-4 space-y-0.5 border-t border-white/10 pt-2">
        <button onClick={() => setPage("settings")}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/60 hover:bg-white/8 hover:text-white transition-all"
          title={collapsed ? "Pengaturan" : undefined}>
          <Settings size={18} className="flex-shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Pengaturan</span>}
        </button>
        <button onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/60 hover:bg-[#D9534F]/20 hover:text-[#D9534F] transition-all"
          title={collapsed ? "Keluar" : undefined}>
          <LogOut size={18} className="flex-shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Keluar</span>}
        </button>
      </div>
    </aside>
  );
}

// ─── Top Bar ──────────────────────────────────────────────────────────────────

function TopBar({ title, subtitle, setPage, notifCount = 3 }: {
  title: string; subtitle?: string; setPage: (p: Page) => void; notifCount?: number;
}) {
  return (
    <header className="h-16 bg-white border-b border-border flex items-center px-6 gap-4 sticky top-0 z-20">
      <div className="flex-1 min-w-0">
        <h1 className="text-base font-bold text-[#203646] truncate">{title}</h1>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 ml-auto">
        <div className="relative hidden sm:flex items-center">
          <Search size={15} className="absolute left-3 text-muted-foreground" />
          <input placeholder="Cari laporan..." className="pl-9 pr-4 py-1.5 text-sm rounded-xl bg-[#F0F3F7] border-0 outline-none w-52 placeholder:text-muted-foreground focus:ring-2 focus:ring-[#1F6F78]/30" />
        </div>
        <button onClick={() => setPage("notifications")} className="relative w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-[#F0F3F7] hover:text-[#203646] transition-all">
          <Bell size={18} />
          {notifCount > 0 && <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#D9534F] text-white text-[9px] font-bold flex items-center justify-center">{notifCount}</span>}
        </button>
        <button onClick={() => setPage("profile")} className="w-8 h-8 rounded-full bg-[#1F6F78] text-white text-xs font-bold flex items-center justify-center hover:opacity-90 transition-opacity">
          DK
        </button>
      </div>
    </header>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ title, value, sub, icon: Icon, color, trend }: {
  title: string; value: string | number; sub: string;
  icon: React.ElementType; color: string; trend?: { val: string; up: boolean };
}) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-border shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: color + "18" }}>
          <Icon size={20} style={{ color }} />
        </div>
        {trend && (
          <span className={`flex items-center gap-0.5 text-xs font-semibold ${trend.up ? "text-[#5CB85C]" : "text-[#D9534F]"}`}>
            {trend.up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {trend.val}
          </span>
        )}
      </div>
      <div className="text-2xl font-extrabold text-[#203646]">{value}</div>
      <div className="text-sm font-semibold text-[#203646] mt-0.5">{title}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>
    </div>
  );
}

// ─── OpenStreetMap Component ──────────────────────────────────────────────────

function OSMMap({ height = "100%", showReports = true, interactive = true, onLocationSelect, selectedLat, selectedLng }: {
  height?: string; showReports?: boolean; interactive?: boolean;
  onLocationSelect?: (lat: number, lng: number) => void;
  selectedLat?: number; selectedLng?: number;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const selectedMarkerRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const initMap = async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");

      // Fix default marker icons
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(mapRef.current!, {
        center: [-6.5971, 106.8060],
        zoom: 11,
        zoomControl: false,
        scrollWheelZoom: interactive,
        dragging: interactive,
        touchZoom: interactive,
        doubleClickZoom: interactive,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      if (showReports) {
        REPORTS.forEach(report => {
          const color = report.severity === "severe" ? "#D9534F" : report.severity === "medium" ? "#F28C28" : "#5CB85C";
          const markerHtml = `
            <div style="
              width:32px;height:32px;border-radius:50% 50% 50% 0;
              background:${color};border:3px solid white;
              box-shadow:0 2px 8px rgba(0,0,0,0.3);
              transform:rotate(-45deg);
              display:flex;align-items:center;justify-content:center;
            ">
              <div style="transform:rotate(45deg);color:white;font-size:12px;font-weight:bold;">!</div>
            </div>`;
          const icon = L.divIcon({ html: markerHtml, className: "", iconSize: [32, 32], iconAnchor: [16, 32] });
          const marker = L.marker([report.lat, report.lng], { icon })
            .addTo(map)
            .bindPopup(`
              <div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:200px;padding:4px">
                <div style="font-weight:700;font-size:14px;color:#203646;margin-bottom:4px">${report.title}</div>
                <div style="font-size:12px;color:#6B7E8F;margin-bottom:6px">${report.location}</div>
                <div style="display:flex;gap:6px;align-items:center">
                  <span style="background:${color}18;color:${color};padding:2px 8px;border-radius:99px;font-size:11px;font-weight:600">
                    ${severityConfig[report.severity].label}
                  </span>
                  <span style="font-size:11px;color:#6B7E8F">${report.date}</span>
                </div>
              </div>
            `, { maxWidth: 260 });
          markersRef.current.push(marker);
        });
      }

      if (onLocationSelect) {
        map.on("click", (e: any) => {
          onLocationSelect(e.latlng.lat, e.latlng.lng);
        });
      }

      mapInstance.current = map;

      if (selectedLat && selectedLng) {
        const selIcon = L.divIcon({
          html: `<div style="width:24px;height:24px;background:#1F6F78;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.4)"></div>`,
          className: "", iconSize: [24, 24], iconAnchor: [12, 12]
        });
        selectedMarkerRef.current = L.marker([selectedLat, selectedLng], { icon: selIcon }).addTo(map);
      }
    };

    initMap();

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstance.current || !selectedLat || !selectedLng) return;
    const L = (window as any).L;
    if (!L) return;
    if (selectedMarkerRef.current) {
      selectedMarkerRef.current.setLatLng([selectedLat, selectedLng]);
    }
  }, [selectedLat, selectedLng]);

  return (
    <div ref={mapRef} style={{ height, width: "100%", borderRadius: "inherit" }} className="z-0" />
  );
}

// ─── Map with Controls ────────────────────────────────────────────────────────

function MapView({ setPage }: { setPage: (p: Page) => void }) {
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [showLegend, setShowLegend] = useState(true);
  const [showSidebar, setShowSidebar] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const filters = [
    { id: "all", label: "Semua", count: REPORTS.length },
    { id: "severe", label: "Parah", count: REPORTS.filter(r => r.severity === "severe").length },
    { id: "medium", label: "Sedang", count: REPORTS.filter(r => r.severity === "medium").length },
    { id: "minor", label: "Ringan", count: REPORTS.filter(r => r.severity === "minor").length },
    { id: "in-progress", label: "Diproses", count: REPORTS.filter(r => r.status === "in-progress").length },
  ];

  return (
    <div className="relative h-full w-full bg-[#e8e0d8] overflow-hidden">
      {/* Map */}
      <div className="absolute inset-0">
        <OSMMap height="100%" showReports interactive />
      </div>

      {/* Top Bar overlay */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center gap-3">
        <div className="flex-1 flex items-center bg-white rounded-2xl shadow-lg px-4 py-2.5 gap-3 max-w-md">
          <Search size={16} className="text-muted-foreground flex-shrink-0" />
          <input className="flex-1 text-sm outline-none bg-transparent placeholder:text-muted-foreground" placeholder="Cari lokasi di Kabupaten Bogor..." />
        </div>
        <button onClick={() => setShowSidebar(!showSidebar)}
          className="w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center text-[#203646] hover:bg-[#F0F3F7] transition-colors">
          <Filter size={18} />
        </button>
        <button className="w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center text-[#203646] hover:bg-[#F0F3F7] transition-colors">
          <Layers size={18} />
        </button>
      </div>

      {/* Filter chips */}
      <div className="absolute top-20 left-4 z-10 flex gap-2 flex-wrap">
        {filters.map(f => (
          <button key={f.id} onClick={() => setActiveFilter(f.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold shadow transition-all ${activeFilter === f.id
              ? "bg-[#203646] text-white"
              : "bg-white text-[#203646] hover:bg-[#F0F3F7]"
            }`}>
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      {/* Right zoom controls */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10 flex flex-col gap-2">
        <button className="w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center text-[#203646] hover:bg-[#F0F3F7] transition-colors">
          <ZoomIn size={18} />
        </button>
        <button className="w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center text-[#203646] hover:bg-[#F0F3F7] transition-colors">
          <ZoomOut size={18} />
        </button>
        <div className="w-10 h-px bg-gray-200" />
        <button className="w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center text-[#203646] hover:bg-[#F0F3F7] transition-colors">
          <Maximize size={18} />
        </button>
        <button className="w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center text-[#1F6F78] hover:bg-teal-50 transition-colors">
          <Crosshair size={18} />
        </button>
      </div>

      {/* Legend */}
      {showLegend && (
        <div className="absolute bottom-24 left-4 z-10 bg-white rounded-2xl shadow-lg p-4 min-w-44">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#203646]">Legenda</span>
            <button onClick={() => setShowLegend(false)} className="text-muted-foreground hover:text-[#203646]">
              <X size={12} />
            </button>
          </div>
          {(["minor", "medium", "severe"] as Severity[]).map(s => (
            <div key={s} className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: severityConfig[s].color }} />
              <span className="text-xs text-[#203646]">{severityConfig[s].label}</span>
            </div>
          ))}
          <div className="border-t border-border mt-2 pt-2 text-[10px] text-muted-foreground">
            {REPORTS.length} laporan aktif
          </div>
        </div>
      )}

      {/* FAB */}
      <button onClick={() => setPage("create-report")}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 px-5 py-3 rounded-2xl text-white font-semibold text-sm shadow-xl hover:opacity-90 active:scale-95 transition-all"
        style={{ background: "linear-gradient(135deg, #F28C28, #e07520)" }}>
        <Plus size={18} />
        Laporkan Kerusakan
      </button>

      {/* Filter sidebar */}
      {showSidebar && (
        <div className="absolute top-0 right-0 h-full w-72 bg-white z-20 shadow-2xl flex flex-col">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <span className="font-bold text-[#203646]">Filter Laporan</span>
            <button onClick={() => setShowSidebar(false)} className="text-muted-foreground hover:text-[#203646]">
              <X size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Tingkat Kerusakan</div>
              {(["minor", "medium", "severe"] as Severity[]).map(s => (
                <label key={s} className="flex items-center gap-3 py-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded accent-[#1F6F78]" />
                  <Badge severity={s} />
                </label>
              ))}
            </div>
            <div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Status</div>
              {(["submitted", "verified", "in-progress", "completed"] as Status[]).map(s => (
                <label key={s} className="flex items-center gap-3 py-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded accent-[#1F6F78]" />
                  <StatusBadge status={s} />
                </label>
              ))}
            </div>
            <div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Kecamatan</div>
              {["Dramaga", "Tanah Sareal", "Bogor Utara", "Ciawi", "Cibinong"].map(d => (
                <label key={d} className="flex items-center gap-3 py-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded accent-[#1F6F78]" />
                  <span className="text-sm text-[#203646]">{d}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="p-4 border-t border-border">
            <button className="w-full py-2.5 rounded-xl bg-[#1F6F78] text-white text-sm font-semibold hover:bg-[#1a5f67] transition-colors">
              Terapkan Filter
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function Dashboard({ setPage }: { setPage: (p: Page) => void }) {
  const stats = [
    { title: "Total Laporan", value: "284", sub: "Sejak Januari 2024", icon: FileText, color: "#203646", trend: { val: "12%", up: true } },
    { title: "Laporan Baru", value: "23", sub: "Bulan ini", icon: AlertTriangle, color: "#D9534F", trend: { val: "8%", up: true } },
    { title: "Sedang Diproses", value: "47", sub: "Dalam penanganan", icon: Activity, color: "#F28C28", trend: { val: "3%", up: false } },
    { title: "Selesai", value: "198", sub: "Berhasil ditangani", icon: CheckCircle, color: "#5CB85C", trend: { val: "15%", up: true } },
  ];

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      {/* Welcome */}
      <div className="rounded-2xl overflow-hidden relative" style={{ background: "linear-gradient(135deg, #203646 0%, #1F6F78 100%)" }}>
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 80% 50%, #F28C28 0%, transparent 60%)" }} />
        <div className="relative p-6 flex items-center justify-between">
          <div>
            <p className="text-white/60 text-sm font-medium">Selamat datang kembali,</p>
            <h2 className="text-2xl font-extrabold text-white mt-1">Dewi Kusuma</h2>
            <p className="text-white/70 text-sm mt-1">Kamis, 18 Juli 2024 · Kabupaten Bogor</p>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <div className="text-right">
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <CloudRain size={14} />
                <span>Hujan Ringan</span>
              </div>
              <div className="text-white text-2xl font-bold">24°C</div>
              <div className="text-white/60 text-xs">Kelembaban 78%</div>
            </div>
            <button onClick={() => setPage("create-report")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
              style={{ background: "#F28C28", color: "white" }}>
              <Plus size={16} />
              Buat Laporan
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => <StatCard key={s.title} {...s} />)}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Reports */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-border shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h3 className="font-bold text-[#203646]">Laporan Terbaru</h3>
            <button onClick={() => setPage("report-history")} className="text-xs font-semibold text-[#1F6F78] flex items-center gap-1 hover:underline">
              Lihat semua <ChevronRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-border">
            {REPORTS.slice(0, 4).map(r => (
              <button key={r.id} onClick={() => setPage("report-detail")}
                className="w-full flex items-center gap-4 px-5 py-4 hover:bg-[#F4F6F9] transition-colors text-left group">
                <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 bg-[#F0F3F7]">
                  <img src={r.images[0]} alt={r.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[#203646] truncate">{r.title}</div>
                  <div className="text-xs text-muted-foreground truncate">{r.location}</div>
                </div>
                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                  <Badge severity={r.severity} />
                  <StatusBadge status={r.status} />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Quick actions */}
          <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
            <h3 className="font-bold text-[#203646] mb-4">Aksi Cepat</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Buat Laporan", icon: Plus, color: "#1F6F78", page: "create-report" },
                { label: "Buka Peta", icon: Map, color: "#203646", page: "map" },
                { label: "Riwayat", icon: ClipboardList, color: "#F28C28", page: "report-history" },
                { label: "Notifikasi", icon: Bell, color: "#D9534F", page: "notifications" },
              ].map(a => (
                <button key={a.label} onClick={() => setPage(a.page as Page)}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl border border-border hover:border-[#1F6F78]/30 hover:bg-[#F4F6F9] transition-all group">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: a.color + "18" }}>
                    <a.icon size={18} style={{ color: a.color }} />
                  </div>
                  <span className="text-xs font-medium text-[#203646] text-center leading-tight">{a.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Severity breakdown */}
          <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
            <h3 className="font-bold text-[#203646] mb-4">Distribusi Kerusakan</h3>
            <div className="space-y-3">
              {[
                { label: "Parah", val: 31, pct: 31, color: "#D9534F" },
                { label: "Sedang", val: 45, pct: 45, color: "#F28C28" },
                { label: "Ringan", val: 24, pct: 24, color: "#5CB85C" },
              ].map(b => (
                <div key={b.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-[#203646]">{b.label}</span>
                    <span className="text-muted-foreground">{b.val}%</span>
                  </div>
                  <div className="h-2 bg-[#F0F3F7] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${b.pct}%`, background: b.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mini map preview */}
      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="font-bold text-[#203646]">Sebaran Laporan</h3>
          <button onClick={() => setPage("map")} className="text-xs font-semibold text-[#1F6F78] flex items-center gap-1 hover:underline">
            Buka peta penuh <ExternalLink size={13} />
          </button>
        </div>
        <div className="h-56 rounded-b-2xl overflow-hidden">
          <OSMMap height="100%" showReports interactive={false} />
        </div>
      </div>
    </div>
  );
}

// ─── Create Report ────────────────────────────────────────────────────────────

function CreateReport({ setPage }: { setPage: (p: Page) => void }) {
  const [severity, setSeverity] = useState<Severity>("medium");
  const [step, setStep] = useState(1);
  const [selectedLat, setSelectedLat] = useState(-6.5971);
  const [selectedLng, setSelectedLng] = useState(106.8060);
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleLocationSelect = (lat: number, lng: number) => {
    setSelectedLat(lat);
    setSelectedLng(lng);
  };

  if (submitted) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="bg-white rounded-2xl border border-border shadow-sm p-10 text-center max-w-md w-full">
          <div className="w-16 h-16 rounded-full bg-[#5CB85C]/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-[#5CB85C]" />
          </div>
          <h2 className="text-xl font-bold text-[#203646] mb-2">Laporan Berhasil Dikirim!</h2>
          <p className="text-sm text-muted-foreground mb-2">ID Laporan: <strong className="text-[#1F6F78] font-mono">RPT-007</strong></p>
          <p className="text-sm text-muted-foreground mb-6">Laporan Anda akan ditinjau oleh tim verifikasi dalam 1x24 jam. Anda akan mendapat notifikasi pembaruan status.</p>
          <div className="flex gap-3">
            <button onClick={() => setPage("report-history")} className="flex-1 py-2.5 rounded-xl border border-[#1F6F78] text-[#1F6F78] text-sm font-semibold hover:bg-[#1F6F78]/5 transition-colors">
              Lihat Riwayat
            </button>
            <button onClick={() => { setSubmitted(false); setStep(1); }} className="flex-1 py-2.5 rounded-xl bg-[#1F6F78] text-white text-sm font-semibold hover:bg-[#1a5f67] transition-colors">
              Buat Laporan Baru
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Steps */}
        <div className="flex items-center gap-2">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                ${step >= s ? "bg-[#1F6F78] text-white" : "bg-[#F0F3F7] text-muted-foreground"}`}>
                {step > s ? <Check size={14} /> : s}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${step >= s ? "text-[#203646]" : "text-muted-foreground"}`}>
                {s === 1 ? "Lokasi" : s === 2 ? "Detail" : "Konfirmasi"}
              </span>
              {s < 3 && <ChevronRight size={14} className="text-muted-foreground ml-1" />}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="p-5 border-b border-border">
                <h3 className="font-bold text-[#203646]">Pilih Lokasi Kerusakan</h3>
                <p className="text-sm text-muted-foreground mt-0.5">Klik pada peta untuk menandai lokasi kerusakan jalan</p>
              </div>
              <div className="h-72">
                <OSMMap height="100%" showReports={false} interactive onLocationSelect={handleLocationSelect} selectedLat={selectedLat} selectedLng={selectedLng} />
              </div>
              <div className="p-4 bg-[#F4F6F9] flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#1F6F78]/10 flex items-center justify-center">
                  <MapPin size={16} className="text-[#1F6F78]" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Koordinat terpilih</div>
                  <div className="text-sm font-mono font-semibold text-[#203646]">
                    {selectedLat.toFixed(6)}, {selectedLng.toFixed(6)}
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
              <label className="block text-sm font-semibold text-[#203646] mb-2">Nama Jalan / Alamat</label>
              <input className="w-full px-4 py-3 rounded-xl bg-[#F0F3F7] text-sm outline-none focus:ring-2 focus:ring-[#1F6F78]/30 transition-all" placeholder="Contoh: Jl. Raya Dramaga KM 7" />
              <label className="block text-sm font-semibold text-[#203646] mb-2 mt-4">Kecamatan</label>
              <select className="w-full px-4 py-3 rounded-xl bg-[#F0F3F7] text-sm outline-none focus:ring-2 focus:ring-[#1F6F78]/30 transition-all">
                {["Dramaga", "Tanah Sareal", "Bogor Utara", "Bogor Selatan", "Ciawi", "Cibinong", "Jonggol", "Cileungsi"].map(d => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <button onClick={() => setStep(2)} className="w-full py-3.5 rounded-xl bg-[#1F6F78] text-white font-semibold text-sm hover:bg-[#1a5f67] transition-colors">
              Lanjut ke Detail Laporan
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            {/* Severity */}
            <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
              <h3 className="font-bold text-[#203646] mb-4">Tingkat Kerusakan</h3>
              <div className="grid grid-cols-3 gap-3">
                {(["minor", "medium", "severe"] as Severity[]).map(s => (
                  <button key={s} onClick={() => setSeverity(s)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all
                      ${severity === s
                        ? `border-[${severityConfig[s].color}] bg-[${severityConfig[s].color}]/5`
                        : "border-border hover:border-[#1F6F78]/30"
                      }`}
                    style={severity === s ? { borderColor: severityConfig[s].color, background: severityConfig[s].color + "0d" } : {}}>
                    <div className="w-8 h-8 rounded-full" style={{ background: severityConfig[s].color }} />
                    <span className="text-xs font-semibold text-[#203646]">{severityConfig[s].label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
              <label className="block text-sm font-semibold text-[#203646] mb-2">Judul Laporan</label>
              <input className="w-full px-4 py-3 rounded-xl bg-[#F0F3F7] text-sm outline-none focus:ring-2 focus:ring-[#1F6F78]/30 transition-all mb-4" placeholder="Contoh: Jalan berlubang besar di depan pasar" />
              <label className="block text-sm font-semibold text-[#203646] mb-2">Deskripsi Kerusakan</label>
              <textarea rows={4} value={description} onChange={e => setDescription(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#F0F3F7] text-sm outline-none focus:ring-2 focus:ring-[#1F6F78]/30 resize-none transition-all"
                placeholder="Deskripsikan kondisi kerusakan secara detail..." />
              <div className="text-right text-xs text-muted-foreground mt-1">{description.length}/500</div>
            </div>

            {/* Images */}
            <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
              <h3 className="font-bold text-[#203646] mb-4">Foto Dokumentasi</h3>
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-[#1F6F78]/40 transition-colors cursor-pointer group">
                <Camera size={32} className="mx-auto text-muted-foreground mb-2 group-hover:text-[#1F6F78] transition-colors" />
                <p className="text-sm font-medium text-[#203646]">Klik atau seret foto ke sini</p>
                <p className="text-xs text-muted-foreground mt-1">PNG, JPG hingga 10MB · Maks. 5 foto</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl border border-border text-[#203646] text-sm font-semibold hover:bg-[#F0F3F7] transition-colors">
                Kembali
              </button>
              <button onClick={() => setStep(3)} className="flex-1 py-3 rounded-xl bg-[#1F6F78] text-white text-sm font-semibold hover:bg-[#1a5f67] transition-colors">
                Pratinjau Laporan
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-border shadow-sm p-5 space-y-4">
              <h3 className="font-bold text-[#203646]">Konfirmasi Laporan</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">Lokasi</span><p className="font-medium text-[#203646] mt-0.5">Jl. Raya Dramaga KM 7</p></div>
                <div><span className="text-muted-foreground">Kecamatan</span><p className="font-medium text-[#203646] mt-0.5">Dramaga</p></div>
                <div><span className="text-muted-foreground">Koordinat</span><p className="font-mono font-medium text-[#203646] mt-0.5 text-xs">{selectedLat.toFixed(6)}, {selectedLng.toFixed(6)}</p></div>
                <div><span className="text-muted-foreground">Tingkat Kerusakan</span><div className="mt-0.5"><Badge severity={severity} /></div></div>
              </div>
              <div className="h-40 rounded-xl overflow-hidden">
                <OSMMap height="100%" showReports={false} interactive={false} selectedLat={selectedLat} selectedLng={selectedLng} />
              </div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
              <Info size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700">Pastikan informasi yang Anda masukkan sudah benar. Laporan palsu dapat dikenakan sanksi sesuai peraturan yang berlaku.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 py-3 rounded-xl border border-border text-[#203646] text-sm font-semibold hover:bg-[#F0F3F7] transition-colors">
                Kembali
              </button>
              <button onClick={() => setSubmitted(true)}
                className="flex-1 py-3 rounded-xl text-white text-sm font-semibold hover:opacity-90 transition-all"
                style={{ background: "linear-gradient(135deg, #1F6F78, #203646)" }}>
                Kirim Laporan
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Report Detail ────────────────────────────────────────────────────────────

function ReportDetail({ setPage }: { setPage: (p: Page) => void }) {
  const report = REPORTS[2];
  const timeline = [
    { status: "submitted", date: "10 Jul 2024 09:23", label: "Laporan Diterima", note: "Laporan berhasil dikirim oleh Ahmad Fauzi" },
    { status: "verified", date: "10 Jul 2024 14:05", label: "Terverifikasi", note: "Laporan diverifikasi oleh petugas lapangan" },
    { status: "in-progress", date: "11 Jul 2024 08:30", label: "Sedang Ditangani", note: "Tim DPU Kabupaten Bogor sedang di lokasi" },
    { status: "completed", date: null, label: "Perbaikan Selesai", note: "Menunggu penyelesaian..." },
  ];

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-3xl mx-auto space-y-5">
        <button onClick={() => setPage("report-history")} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-[#203646] transition-colors">
          <ChevronLeft size={16} /> Kembali ke Riwayat
        </button>

        {/* Header */}
        <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono font-semibold text-[#1F6F78] bg-[#1F6F78]/10 px-2.5 py-1 rounded-full">{report.id}</span>
                <Badge severity={report.severity} />
                <StatusBadge status={report.status} />
              </div>
              <h2 className="text-xl font-extrabold text-[#203646]">{report.title}</h2>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-[#203646] hover:bg-[#F0F3F7] transition-all">
                <ThumbsUp size={14} />
              </button>
              <button className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-[#203646] hover:bg-[#F0F3F7] transition-all">
                <Flag size={14} />
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><MapPin size={13} />{report.location}</span>
            <span className="flex items-center gap-1.5"><Calendar size={13} />{report.date}</span>
            <span className="flex items-center gap-1.5"><User size={13} />{report.reporter}</span>
          </div>
        </div>

        {/* Photo gallery */}
        <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="p-5 border-b border-border">
            <h3 className="font-bold text-[#203646]">Dokumentasi Foto</h3>
          </div>
          <div className="p-5">
            <img src={report.images[0]} alt={report.title} className="w-full h-56 object-cover rounded-xl bg-[#F0F3F7]" />
          </div>
        </div>

        {/* Description */}
        <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
          <h3 className="font-bold text-[#203646] mb-3">Deskripsi Kerusakan</h3>
          <p className="text-sm text-[#203646] leading-relaxed">{report.description}</p>
        </div>

        {/* Map */}
        <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h3 className="font-bold text-[#203646]">Lokasi di Peta</h3>
            <div className="text-xs font-mono text-muted-foreground">{report.lat}, {report.lng}</div>
          </div>
          <div className="h-48">
            <OSMMap height="100%" showReports={false} interactive={false} selectedLat={report.lat} selectedLng={report.lng} />
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
          <h3 className="font-bold text-[#203646] mb-5">Status Penanganan</h3>
          <div className="relative">
            <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-border" />
            <div className="space-y-6">
              {timeline.map((item, i) => {
                const cfg = statusConfig[item.status as Status];
                const Icon = cfg.icon;
                const active = i <= 2;
                return (
                  <div key={item.status} className="flex gap-4 relative">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 flex-shrink-0 border-2 border-white shadow
                      ${active ? "bg-[#1F6F78]" : "bg-[#F0F3F7]"}`}>
                      <Icon size={13} className={active ? "text-white" : "text-muted-foreground"} />
                    </div>
                    <div className="flex-1 pt-1">
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-semibold ${active ? "text-[#203646]" : "text-muted-foreground"}`}>{item.label}</span>
                        {item.date && <span className="text-xs text-muted-foreground">{item.date}</span>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.note}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Engagement */}
        <div className="bg-white rounded-2xl border border-border shadow-sm p-5 flex items-center gap-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ThumbsUp size={16} /> <span>{report.upvotes} Dukungan</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MessageSquare size={16} /> <span>{report.comments} Komentar</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Report History ───────────────────────────────────────────────────────────

function ReportHistory({ setPage }: { setPage: (p: Page) => void }) {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const filtered = REPORTS.filter(r =>
    (filterStatus === "all" || r.status === filterStatus) &&
    (r.title.toLowerCase().includes(search.toLowerCase()) || r.location.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-6 overflow-y-auto h-full space-y-5">
      <div className="bg-white rounded-2xl border border-border shadow-sm p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari laporan..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#F0F3F7] text-sm outline-none focus:ring-2 focus:ring-[#1F6F78]/30" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["all", "submitted", "verified", "in-progress", "completed"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${filterStatus === s ? "bg-[#203646] text-white" : "bg-[#F0F3F7] text-[#203646] hover:bg-[#E8EDF2]"}`}>
              {s === "all" ? "Semua" : statusConfig[s as Status].label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map(r => (
          <div key={r.id} className="bg-white rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow overflow-hidden">
            <div className="flex gap-4 p-5">
              <img src={r.images[0]} alt={r.title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0 bg-[#F0F3F7]" />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className="text-sm font-bold text-[#203646] truncate">{r.title}</h4>
                  <span className="text-xs font-mono text-muted-foreground flex-shrink-0">{r.id}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-2 truncate flex items-center gap-1">
                  <MapPin size={11} />{r.location}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge severity={r.severity} />
                  <StatusBadge status={r.status} />
                  <span className="text-xs text-muted-foreground ml-auto">{r.date}</span>
                </div>
              </div>
            </div>
            <div className="border-t border-border px-5 py-3 flex gap-3">
              <button onClick={() => setPage("report-detail")} className="text-xs font-semibold text-[#1F6F78] flex items-center gap-1 hover:underline">
                <Eye size={12} /> Lihat Detail
              </button>
              <button className="text-xs font-semibold text-muted-foreground flex items-center gap-1 hover:text-[#203646]">
                <MessageSquare size={12} /> {r.comments} Komentar
              </button>
              <button className="text-xs font-semibold text-muted-foreground flex items-center gap-1 hover:text-[#1F6F78] ml-auto">
                <ThumbsUp size={12} /> {r.upvotes}
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <FileText size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm font-medium">Tidak ada laporan ditemukan</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Notifications ────────────────────────────────────────────────────────────

function Notifications() {
  const notifs = [
    { id: 1, type: "update", title: "Laporan RPT-006 diperbarui", body: "Status berubah menjadi Sedang Ditangani", time: "5 menit lalu", read: false },
    { id: 2, type: "verify", title: "Laporan RPT-005 terverifikasi", body: "Tim verifikasi telah mengkonfirmasi laporan Anda", time: "2 jam lalu", read: false },
    { id: 3, type: "complete", title: "Laporan RPT-004 selesai", body: "Perbaikan marka jalan telah selesai dilakukan", time: "1 hari lalu", read: false },
    { id: 4, type: "system", title: "Pembaruan sistem", body: "Smart Road Monitoring diperbarui ke versi 2.1.0", time: "3 hari lalu", read: true },
    { id: 5, type: "update", title: "Laporan RPT-003 diterima", body: "Laporan bahu jalan longsor sudah masuk antrian", time: "5 hari lalu", read: true },
  ];

  const iconMap: Record<string, { icon: React.ElementType; color: string }> = {
    update: { icon: Activity, color: "#F28C28" },
    verify: { icon: CheckCircle, color: "#1F6F78" },
    complete: { icon: Star, color: "#5CB85C" },
    system: { icon: Info, color: "#203646" },
  };

  return (
    <div className="p-6 overflow-y-auto h-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h3 className="font-bold text-[#203646]">Notifikasi</h3>
          <button className="text-xs font-semibold text-[#1F6F78] hover:underline">Tandai semua dibaca</button>
        </div>
        <div className="divide-y divide-border">
          {notifs.map(n => {
            const { icon: Icon, color } = iconMap[n.type];
            return (
              <div key={n.id} className={`flex gap-4 p-5 hover:bg-[#F4F6F9] transition-colors cursor-pointer ${!n.read ? "bg-[#1F6F78]/3" : ""}`}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: color + "18" }}>
                  <Icon size={18} style={{ color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[#203646] truncate">{n.title}</p>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-[#1F6F78] flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{n.body}</p>
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1"><Clock size={10} />{n.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Profile ──────────────────────────────────────────────────────────────────
// ─── Profile ──────────────────────────────────────────────────────────────────

function Profile() {
  return (
    <div className="p-6 overflow-y-auto h-full max-w-2xl mx-auto space-y-5">

      {/* Profile */}
      <div className="bg-white rounded-2xl border border-border shadow-sm p-6">

        <div className="flex items-center gap-5">

          <div className="w-20 h-20 rounded-2xl bg-[#1F6F78] flex items-center justify-center text-white text-2xl font-bold shadow-md">
            DK
          </div>

          <div className="flex-1">
            <h2 className="text-2xl font-bold text-[#203646]">
              Dewi Kusuma
            </h2>

            <p className="text-sm text-muted-foreground mt-1">
              Administrator · Bogor Regency
            </p>

            <div className="mt-3">
              <span className="px-3 py-1 rounded-full bg-[#EAF7F6] text-[#1F6F78] text-xs font-semibold">
                ✓ Verified Administrator
              </span>
            </div>
          </div>

          <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F0F3F7] text-sm font-semibold text-[#203646] hover:bg-[#E8EDF2] transition-colors">
            <Edit3 size={15} />
            Edit
          </button>

        </div>

        <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-border">

          {[
            { label: "Total Laporan", value: "0" },
            { label: "Bergabung", value: "Nov 2023" },
            { label: "Terverifikasi", value: "✓" },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-[#F8FAFC] rounded-xl p-4 text-center"
            >
              <div className="text-2xl font-bold text-[#203646]">
                {item.value}
              </div>

              <div className="text-sm text-muted-foreground mt-1">
                {item.label}
              </div>
            </div>
          ))}

        </div>

      </div>

      {/* Informasi Akun */}
      <div className="bg-white rounded-2xl border border-border shadow-sm p-6">

        <h3 className="font-bold text-lg text-[#203646] mb-5">
          Informasi Akun
        </h3>

        <div className="space-y-5">

          {[
            {
              label: "Email",
              value: "dewi.k@dpu.bogorkab.go.id",
              icon: Mail,
            },
            {
              label: "Telepon",
              value: "+62 812-3456-7890",
              icon: Phone,
            },
            {
              label: "Instansi",
              value: "Dinas Pekerjaan Umum Kabupaten Bogor",
              icon: Globe,
            },
            {
              label: "Peran",
              value: "Administrator",
              icon: Shield,
            },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-4">

              <div className="w-11 h-11 rounded-xl bg-[#F0F3F7] flex items-center justify-center">
                <item.icon
                  size={18}
                  className="text-[#1F6F78]"
                />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  {item.label}
                </p>

                <p className="text-sm font-semibold text-[#203646]">
                  {item.value}
                </p>
              </div>

            </div>
          ))}

        </div>

      </div>

      {/* Keamanan */}
      <div className="bg-white rounded-2xl border border-border shadow-sm p-6">

        <h3 className="font-bold text-lg text-[#203646] mb-5">
          Keamanan
        </h3>

        <button className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-[#F8FAFC] transition-colors text-left">

          <div className="w-11 h-11 rounded-xl bg-[#EAF7F6] flex items-center justify-center">
            <Lock
              size={18}
              className="text-[#1F6F78]"
            />
          </div>

          <div className="flex-1">
            <p className="text-sm font-semibold text-[#203646]">
              Ubah Password
            </p>

            <p className="text-xs text-muted-foreground">
              Terakhir diubah 30 hari lalu
            </p>
          </div>

          <ChevronRight
            size={18}
            className="text-muted-foreground"
          />

        </button>

      </div>

    </div>
  );
}

// ─── Admin Dashboard ──────────────────────────────────────────────────────────

function AdminDashboard({ setPage }: { setPage: (p: Page) => void }) {
  const monthData = [
    { month: "Feb", laporan: 18, selesai: 14 },
    { month: "Mar", laporan: 25, selesai: 20 },
    { month: "Apr", laporan: 22, selesai: 18 },
    { month: "Mei", laporan: 30, selesai: 24 },
    { month: "Jun", laporan: 28, selesai: 22 },
    { month: "Jul", laporan: 23, selesai: 15 },
  ];

  const pieData = [
    { name: "Parah", value: 31, color: "#D9534F" },
    { name: "Sedang", value: 45, color: "#F28C28" },
    { name: "Ringan", value: 24, color: "#5CB85C" },
  ];

  const maxBar = Math.max(...monthData.map(d => d.laporan));

  // Build donut SVG arcs
  const donutSlices = () => {
    const cx = 70; const cy = 70; const r = 50; const ir = 32;
    let angle = -90;
    return pieData.map(d => {
      const slice = (d.value / 100) * 360;
      const start = angle; angle += slice;
      const toRad = (a: number) => (a * Math.PI) / 180;
      const x1o = cx + r * Math.cos(toRad(start)); const y1o = cy + r * Math.sin(toRad(start));
      const x2o = cx + r * Math.cos(toRad(angle - 0.5)); const y2o = cy + r * Math.sin(toRad(angle - 0.5));
      const x1i = cx + ir * Math.cos(toRad(start)); const y1i = cy + ir * Math.sin(toRad(start));
      const x2i = cx + ir * Math.cos(toRad(angle - 0.5)); const y2i = cy + ir * Math.sin(toRad(angle - 0.5));
      const large = slice > 180 ? 1 : 0;
      return { d: `M${x1o},${y1o} A${r},${r} 0 ${large} 1 ${x2o},${y2o} L${x2i},${y2i} A${ir},${ir} 0 ${large} 0 ${x1i},${y1i} Z`, color: d.color, name: d.name, value: d.value };
    });
  };

  return (
    <div className="p-6 overflow-y-auto h-full space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Total Laporan", value: "284", sub: "Semua waktu", icon: FileText, color: "#203646", trend: { val: "12%", up: true } },
          { title: "Menunggu Verifikasi", value: "16", sub: "Perlu ditinjau", icon: Clock, color: "#F28C28", trend: { val: "5%", up: true } },
          { title: "Total Pengguna", value: "1,247", sub: "Terdaftar", icon: Users, color: "#1F6F78", trend: { val: "8%", up: true } },
          { title: "Tingkat Resolusi", value: "69.7%", sub: "Selesai / Total", icon: TrendingUp, color: "#5CB85C", trend: { val: "3%", up: true } },
        ].map(s => <StatCard key={s.title} {...s} />)}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Grouped bar chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-border shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-[#203646]">Laporan per Bulan</h3>
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-3 h-1.5 rounded bg-[#203646] inline-block" />Masuk</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-1.5 rounded bg-[#5CB85C] inline-block" />Selesai</span>
            </div>
          </div>
          <div className="flex items-end gap-3 h-44 px-2">
            {monthData.map(d => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex items-end gap-1 justify-center" style={{ height: 140 }}>
                  <div className="w-4 rounded-t-md bg-[#203646] transition-all" style={{ height: `${(d.laporan / maxBar) * 130}px` }} title={`Masuk: ${d.laporan}`} />
                  <div className="w-4 rounded-t-md bg-[#5CB85C] transition-all" style={{ height: `${(d.selesai / maxBar) * 130}px` }} title={`Selesai: ${d.selesai}`} />
                </div>
                <span className="text-[10px] text-muted-foreground">{d.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Donut chart */}
        <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
          <h3 className="font-bold text-[#203646] mb-4">Distribusi Tingkat</h3>
          <div className="flex flex-col items-center">
            <svg width="140" height="140" viewBox="0 0 140 140">
              {donutSlices().map(s => (
                <path key={s.name} d={s.d} fill={s.color} opacity={0.9} />
              ))}
              <text x="70" y="66" textAnchor="middle" fontSize="18" fontWeight="700" fill="#203646">284</text>
              <text x="70" y="80" textAnchor="middle" fontSize="9" fill="#6B7E8F">Total</text>
            </svg>
          </div>
          <div className="space-y-2 mt-2">
            {pieData.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                  <span className="text-muted-foreground">{d.name}</span>
                </div>
                <span className="font-semibold text-[#203646]">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Map + Recent table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h3 className="font-bold text-[#203646]">Hotspot Kerusakan</h3>
            <button onClick={() => setPage("map")} className="text-xs font-semibold text-[#1F6F78] flex items-center gap-1 hover:underline">
              Buka peta <ExternalLink size={12} />
            </button>
          </div>
          <div className="h-56">
            <OSMMap height="100%" showReports interactive={false} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-border shadow-sm">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h3 className="font-bold text-[#203646]">Laporan Perlu Tindakan</h3>
            <button onClick={() => setPage("report-verification")} className="text-xs font-semibold text-[#1F6F78] flex items-center gap-1 hover:underline">
              Lihat semua <ChevronRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-border">
            {REPORTS.filter(r => r.status === "submitted" || r.status === "verified").slice(0, 4).map(r => (
              <div key={r.id} className="flex items-center gap-3 px-5 py-3.5">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: severityConfig[r.severity].color }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#203646] truncate">{r.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{r.district}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Export */}
      <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-[#203646]">Ekspor Data</h3>
        </div>
        <div className="flex gap-3 flex-wrap">
          {[
            { label: "Ekspor CSV", color: "#5CB85C" },
            { label: "Ekspor PDF", color: "#D9534F" },
            { label: "Ekspor Excel", color: "#1F6F78" },
          ].map(btn => (
            <button key={btn.label} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-border hover:bg-[#F0F3F7] transition-colors text-[#203646]">
              <Download size={14} style={{ color: btn.color }} />
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Report Verification ──────────────────────────────────────────────────────

function ReportVerification({ setPage }: { setPage: (p: Page) => void }) {
  const [filter, setFilter] = useState("all");

  const filtered = REPORTS.filter(r => filter === "all" || r.status === filter);

  return (
    <div className="p-6 overflow-y-auto h-full space-y-5">
      <div className="bg-white rounded-2xl border border-border shadow-sm p-4 flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#F0F3F7] text-sm outline-none focus:ring-2 focus:ring-[#1F6F78]/30" placeholder="Cari laporan..." />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["all", "submitted", "verified", "in-progress"].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${filter === s ? "bg-[#203646] text-white" : "bg-[#F0F3F7] text-[#203646] hover:bg-[#E8EDF2]"}`}>
              {s === "all" ? "Semua" : statusConfig[s as Status].label}
            </button>
          ))}
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F0F3F7] text-sm font-semibold text-[#203646] hover:bg-[#E8EDF2] transition-colors">
          <Download size={14} /> Ekspor
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-[#F4F6F9]">
                {["ID", "Judul", "Lokasi", "Tingkat", "Status", "Tanggal", "Aksi"].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(r => (
                <tr key={r.id} className="hover:bg-[#F4F6F9] transition-colors">
                  <td className="px-5 py-4 text-xs font-mono font-semibold text-[#1F6F78]">{r.id}</td>
                  <td className="px-5 py-4">
                    <div className="text-sm font-semibold text-[#203646] truncate max-w-48">{r.title}</div>
                    <div className="text-xs text-muted-foreground">{r.reporter}</div>
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-foreground truncate max-w-36">{r.district}</td>
                  <td className="px-5 py-4"><Badge severity={r.severity} /></td>
                  <td className="px-5 py-4"><StatusBadge status={r.status} /></td>
                  <td className="px-5 py-4 text-xs text-muted-foreground whitespace-nowrap">{r.date}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => setPage("report-detail")} className="w-7 h-7 rounded-lg bg-[#1F6F78]/10 text-[#1F6F78] flex items-center justify-center hover:bg-[#1F6F78]/20 transition-colors" title="Lihat Detail">
                        <Eye size={13} />
                      </button>
                      <button className="w-7 h-7 rounded-lg bg-[#5CB85C]/10 text-[#5CB85C] flex items-center justify-center hover:bg-[#5CB85C]/20 transition-colors" title="Verifikasi">
                        <Check size={13} />
                      </button>
                      <button className="w-7 h-7 rounded-lg bg-[#D9534F]/10 text-[#D9534F] flex items-center justify-center hover:bg-[#D9534F]/20 transition-colors" title="Tolak">
                        <X size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Analytics ────────────────────────────────────────────────────────────────

function Analytics() {
  const trendData = [
    { week: "W1", parah: 5, sedang: 8, ringan: 3 },
    { week: "W2", parah: 7, sedang: 10, ringan: 5 },
    { week: "W3", parah: 4, sedang: 7, ringan: 6 },
    { week: "W4", parah: 9, sedang: 12, ringan: 4 },
  ];

  const districtData = [
    { name: "Dramaga", count: 42 },
    { name: "Tanah Sareal", count: 38 },
    { name: "Bogor Utara", count: 35 },
    { name: "Cibinong", count: 29 },
    { name: "Ciawi", count: 22 },
  ];

  const resolutionData = [
    { month: "Feb", days: 12 }, { month: "Mar", days: 9 }, { month: "Apr", days: 11 },
    { month: "Mei", days: 8 }, { month: "Jun", days: 7 }, { month: "Jul", days: 6 },
  ];

  const maxTrend = 14;
  const maxDistrict = Math.max(...districtData.map(d => d.count));
  const maxRes = Math.max(...resolutionData.map(d => d.days));

  // SVG polyline for line chart
  const linePoints = (data: { days: number }[], w: number, h: number) =>
    data.map((d, i) => `${(i / (data.length - 1)) * w},${h - (d.days / maxRes) * (h - 8)}`).join(" ");

  return (
    <div className="p-6 overflow-y-auto h-full space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Rata-rata Resolusi", value: "8.8 hari", icon: Clock, color: "#F28C28" },
          { label: "Tingkat Kepuasan", value: "87.4%", icon: Star, color: "#5CB85C" },
          { label: "Kecamatan Aktif", value: "40 / 40", icon: MapPin, color: "#1F6F78" },
          { label: "Responder Aktif", value: "24", icon: UserCheck, color: "#203646" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-border shadow-sm p-5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: s.color + "18" }}>
              <s.icon size={18} style={{ color: s.color }} />
            </div>
            <div className="text-xl font-extrabold text-[#203646]">{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Area / grouped bar trend */}
        <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
          <h3 className="font-bold text-[#203646] mb-1">Tren Mingguan per Tingkat</h3>
          <div className="flex gap-3 mb-4 text-xs text-muted-foreground">
            {[["#D9534F","Parah"],["#F28C28","Sedang"],["#5CB85C","Ringan"]].map(([c,l]) => (
              <span key={l} className="flex items-center gap-1"><span className="w-2 h-2 rounded-full inline-block" style={{background:c}}/>{l}</span>
            ))}
          </div>
          <div className="flex items-end gap-4 h-44">
            {trendData.map(d => (
              <div key={d.week} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex items-end gap-0.5 justify-center" style={{ height: 130 }}>
                  <div className="w-3 rounded-t bg-[#D9534F]/80" style={{ height: `${(d.parah / maxTrend) * 120}px` }} />
                  <div className="w-3 rounded-t bg-[#F28C28]/80" style={{ height: `${(d.sedang / maxTrend) * 120}px` }} />
                  <div className="w-3 rounded-t bg-[#5CB85C]/80" style={{ height: `${(d.ringan / maxTrend) * 120}px` }} />
                </div>
                <span className="text-[10px] text-muted-foreground">{d.week}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Horizontal bar — districts */}
        <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
          <h3 className="font-bold text-[#203646] mb-5">Top 5 Kecamatan</h3>
          <div className="space-y-3">
            {districtData.map(d => (
              <div key={d.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-[#203646]">{d.name}</span>
                  <span className="text-muted-foreground font-mono">{d.count}</span>
                </div>
                <div className="h-2.5 bg-[#F0F3F7] rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-[#1F6F78]" style={{ width: `${(d.count / maxDistrict) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SVG line chart — resolution time */}
        <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
          <h3 className="font-bold text-[#203646] mb-5">Rata-rata Waktu Resolusi (Hari)</h3>
          <svg viewBox="0 0 340 120" className="w-full" style={{ height: 140 }}>
            {/* Grid lines */}
            {[0,40,80,120].map(y => (
              <line key={y} x1="32" y1={y} x2="336" y2={y} stroke="#F0F3F7" strokeWidth="1" />
            ))}
            {/* Y labels */}
            {[0,4,8,12].map((v,i) => (
              <text key={v} x="28" y={120 - i*40 + 4} textAnchor="end" fontSize="9" fill="#6B7E8F">{v}</text>
            ))}
            {/* Area fill */}
            <defs>
              <linearGradient id="res-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#203646" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#203646" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon
              points={`32,120 ${resolutionData.map((d,i) => `${32 + (i/(resolutionData.length-1))*304},${120-(d.days/maxRes)*112}`).join(" ")} 336,120`}
              fill="url(#res-grad)"
            />
            {/* Line */}
            <polyline
              points={resolutionData.map((d,i) => `${32 + (i/(resolutionData.length-1))*304},${120-(d.days/maxRes)*112}`).join(" ")}
              fill="none" stroke="#203646" strokeWidth="2.5" strokeLinejoin="round"
            />
            {/* Dots + X labels */}
            {resolutionData.map((d,i) => {
              const x = 32 + (i/(resolutionData.length-1))*304;
              const y = 120-(d.days/maxRes)*112;
              return (
                <g key={d.month}>
                  <circle cx={x} cy={y} r="4" fill="#1F6F78" stroke="white" strokeWidth="2" />
                  <text x={x} y={133} textAnchor="middle" fontSize="9" fill="#6B7E8F">{d.month}</text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Status summary — plain progress bars */}
        <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
          <h3 className="font-bold text-[#203646] mb-4">Ringkasan Status</h3>
          <div className="space-y-4">
            {[
              { label: "Laporan Selesai", val: 198, total: 284, color: "#5CB85C" },
              { label: "Sedang Diproses", val: 47, total: 284, color: "#F28C28" },
              { label: "Terverifikasi", val: 23, total: 284, color: "#1F6F78" },
              { label: "Menunggu Verifikasi", val: 16, total: 284, color: "#D9534F" },
            ].map(item => (
              <div key={item.label}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-medium text-[#203646]">{item.label}</span>
                  <span className="text-muted-foreground">{item.val} / {item.total}</span>
                </div>
                <div className="h-2 bg-[#F0F3F7] rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(item.val / item.total) * 100}%`, background: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── User Management ──────────────────────────────────────────────────────────

function UserManagement() {
  const [search, setSearch] = useState("");
  const filtered = USERS.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 overflow-y-auto h-full space-y-5">
      <div className="bg-white rounded-2xl border border-border shadow-sm p-4 flex gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari pengguna..." className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#F0F3F7] text-sm outline-none focus:ring-2 focus:ring-[#1F6F78]/30" />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1F6F78] text-white text-sm font-semibold hover:bg-[#1a5f67] transition-colors">
          <Plus size={14} /> Tambah User
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-[#F4F6F9]">
                {["Pengguna", "Email", "Peran", "Laporan", "Status", "Bergabung", "Aksi"].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(u => (
                <tr key={u.id} className="hover:bg-[#F4F6F9] transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#1F6F78] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                        {u.avatar}
                      </div>
                      <span className="text-sm font-semibold text-[#203646]">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-foreground">{u.email}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${u.role === "admin" ? "bg-[#F28C28]/10 text-[#F28C28]" : "bg-[#1F6F78]/10 text-[#1F6F78]"}`}>
                      {u.role === "admin" ? "Admin" : "Pengguna"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm font-semibold text-[#203646]">{u.reports}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${u.status === "active" ? "bg-[#5CB85C]/10 text-[#5CB85C]" : "bg-muted text-muted-foreground"}`}>
                      {u.status === "active" ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-foreground whitespace-nowrap">{u.joined}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button className="w-7 h-7 rounded-lg bg-[#1F6F78]/10 text-[#1F6F78] flex items-center justify-center hover:bg-[#1F6F78]/20 transition-colors">
                        <Edit3 size={12} />
                      </button>
                      <button className="w-7 h-7 rounded-lg bg-[#D9534F]/10 text-[#D9534F] flex items-center justify-center hover:bg-[#D9534F]/20 transition-colors">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Settings ────────────────────────────────────────────────────────────────

function SettingsPage() {
  const [notifications, setNotifications] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState("id");

  const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button onClick={() => onChange(!value)} className={`relative w-11 h-6 rounded-full transition-all ${value ? "bg-[#1F6F78]" : "bg-[#E8EDF2]"}`}>
      <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${value ? "left-5.5 translate-x-0.5" : "left-0.5"}`} />
    </button>
  );

  return (
    <div className="p-6 overflow-y-auto h-full max-w-2xl mx-auto space-y-5">
      {[
        {
          title: "Notifikasi", items: [
            { label: "Push Notification", sub: "Terima notifikasi pembaruan laporan", value: notifications, onChange: setNotifications },
            { label: "Notifikasi Email", sub: "Kirim ringkasan harian via email", value: emailAlerts, onChange: setEmailAlerts },
          ]
        },
        {
          title: "Tampilan", items: [
            { label: "Mode Gelap", sub: "Aktifkan tema gelap (segera hadir)", value: darkMode, onChange: setDarkMode },
          ]
        },
      ].map(section => (
        <div key={section.title} className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h3 className="font-bold text-[#203646]">{section.title}</h3>
          </div>
          <div className="divide-y divide-border">
            {section.items.map((item: any) => (
              <div key={item.label} className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="text-sm font-semibold text-[#203646]">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.sub}</p>
                </div>
                <Toggle value={item.value} onChange={item.onChange} />
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="font-bold text-[#203646]">Bahasa & Wilayah</h3>
        </div>
        <div className="p-5">
          <label className="block text-sm font-semibold text-[#203646] mb-2">Bahasa Antarmuka</label>
          <select value={language} onChange={e => setLanguage(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-[#F0F3F7] text-sm outline-none focus:ring-2 focus:ring-[#1F6F78]/30">
            <option value="id">Bahasa Indonesia</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="font-bold text-[#203646]">Tentang Aplikasi</h3>
        </div>
        <div className="p-5 space-y-3 text-sm">
          {[
            ["Versi", "2.1.0"],
            ["Platform", "Smart Road Monitoring"],
            ["Wilayah", "Kabupaten Bogor, Jawa Barat"],
            ["Pengembang", "Dinas Pekerjaan Umum Kab. Bogor"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <span className="text-muted-foreground">{k}</span>
              <span className="font-medium text-[#203646]">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── 404 ──────────────────────────────────────────────────────────────────────

function NotFound({ setPage }: { setPage: (p: Page) => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-8" style={{ background: "#F4F6F9" }}>
      <div className="text-center max-w-md">
        <div className="relative inline-block mb-8">
          <div className="text-[120px] font-extrabold leading-none" style={{ color: "#203646", opacity: 0.08 }}>404</div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-2xl bg-[#1F6F78]/10 flex items-center justify-center">
              <Map size={40} className="text-[#1F6F78]" />
            </div>
          </div>
        </div>
        <h1 className="text-2xl font-extrabold text-[#203646] mb-2">Halaman Tidak Ditemukan</h1>
        <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
          Sepertinya Anda tersesat. Halaman yang Anda cari tidak ada atau telah dipindahkan.
        </p>
        <div className="flex gap-3 justify-center">
          <button onClick={() => setPage("dashboard")} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1F6F78] text-white text-sm font-semibold hover:bg-[#1a5f67] transition-colors">
            <Home size={16} /> Ke Dashboard
          </button>
          <button onClick={() => setPage("map")} className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border text-[#203646] text-sm font-semibold hover:bg-[#F0F3F7] transition-colors">
            <Map size={16} /> Buka Peta
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Landing Page ─────────────────────────────────────────────────────────────

function Landing({ setPage }: { setPage: (p: Page) => void }) {
  const features = [
    { icon: Map, title: "Peta Interaktif Real-time", desc: "Visualisasi seluruh kerusakan jalan di Kabupaten Bogor dalam peta OpenStreetMap yang selalu diperbarui.", color: "#1F6F78" },
    { icon: AlertTriangle, title: "Pelaporan Mudah & Cepat", desc: "Laporkan kerusakan jalan hanya dalam 3 langkah: pilih lokasi, isi detail, dan kirim.", color: "#F28C28" },
    { icon: Activity, title: "Pantau Status Penanganan", desc: "Ikuti perkembangan laporan dari diterima, diverifikasi, diproses, hingga selesai.", color: "#5CB85C" },
    { icon: BarChart2, title: "Analitik & Laporan", desc: "Dashboard analitik komprehensif untuk mendukung pengambilan keputusan berbasis data.", color: "#203646" },
  ];

  const stats = [
    { value: "284", label: "Laporan Aktif" },
    { value: "40", label: "Kecamatan" },
    { value: "69.7%", label: "Tingkat Resolusi" },
    { value: "1,247", label: "Pengguna Terdaftar" },
  ];

  return (
    <div className="min-h-screen overflow-y-auto" style={{ background: "#F4F6F9", fontFamily: "var(--font-sans)" }}>
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #203646, #1F6F78)" }}>
              <Map size={16} className="text-white" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#203646] leading-tight">Smart Road Monitoring</div>
              <div className="text-[10px] text-muted-foreground leading-tight">Kabupaten Bogor</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setPage("login")} className="px-4 py-2 rounded-xl text-sm font-semibold text-[#203646] hover:bg-[#F0F3F7] transition-colors">
              Masuk
            </button>
            <button onClick={() => setPage("register")} className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#1F6F78] hover:bg-[#1a5f67] transition-colors">
              Daftar
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #203646 0%, #1F6F78 60%, #1a8a94 100%)" }}>
        <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(ellipse at 80% 40%, rgba(242,140,40,0.2) 0%, transparent 60%), radial-gradient(ellipse at 20% 80%, rgba(31,111,120,0.3) 0%, transparent 50%)" }} />
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />
        <div className="relative max-w-6xl mx-auto px-6 py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6 border border-white/20 bg-white/10 text-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5CB85C] animate-pulse" />
            Platform Smart City Kabupaten Bogor
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight mb-5">
            Bersama Jaga Jalan<br />
            <span style={{ color: "#F28C28" }}>Kabupaten Bogor</span>
          </h1>
          <p className="text-lg text-white/70 max-w-xl mx-auto mb-8 leading-relaxed">
            Platform pelaporan dan pemantauan kerusakan jalan berbasis WebGIS. Laporkan, pantau, dan pantau perbaikan jalan secara real-time.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button onClick={() => setPage("register")}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-[#203646] text-sm hover:opacity-90 transition-all"
              style={{ background: "#F28C28", color: "white" }}>
              Mulai Laporkan
              <ArrowUpRight size={16} />
            </button>
            <button onClick={() => setPage("login")} className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white text-sm border border-white/30 hover:bg-white/10 transition-all">
              <Map size={16} /> Lihat Peta
            </button>
          </div>
        </div>

        {/* Stats bar */}
        <div className="relative max-w-6xl mx-auto px-6 pb-0">
          <div className="bg-white rounded-t-2xl border border-border border-b-0 p-6 grid grid-cols-2 md:grid-cols-4 gap-6 divide-x divide-border">
            {stats.map(s => (
              <div key={s.label} className="text-center px-4">
                <div className="text-2xl font-extrabold text-[#203646]">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Map preview */}
      <section className="bg-white border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-extrabold text-[#203646] mb-2">Peta Sebaran Kerusakan Jalan</h2>
            <p className="text-sm text-muted-foreground">Seluruh laporan kerusakan jalan di Kabupaten Bogor dalam satu tampilan</p>
          </div>
          <div className="rounded-2xl overflow-hidden border border-border shadow-lg h-96">
            <OSMMap height="100%" showReports interactive />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-extrabold text-[#203646] mb-2">Fitur Unggulan</h2>
            <p className="text-sm text-muted-foreground">Semua yang Anda butuhkan untuk memantau kondisi jalan</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(f => (
              <div key={f.title} className="bg-white rounded-2xl border border-border shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ background: f.color + "15" }}>
                  <f.icon size={22} style={{ color: f.color }} />
                </div>
                <h3 className="font-bold text-[#203646] mb-2 text-sm leading-snug">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-16">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-2xl overflow-hidden relative" style={{ background: "linear-gradient(135deg, #203646, #1F6F78)" }}>
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(ellipse at 80% 50%, #F28C28, transparent 60%)" }} />
            <div className="relative p-10 text-center">
              <h2 className="text-2xl font-extrabold text-white mb-3">Siap Berkontribusi?</h2>
              <p className="text-white/70 mb-6 text-sm">Bergabunglah dengan ribuan warga Bogor yang aktif melaporkan kerusakan jalan.</p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => setPage("register")} className="px-6 py-3 rounded-xl font-semibold text-[#203646] text-sm hover:opacity-90 transition-all" style={{ background: "#F28C28", color: "white" }}>
                  Daftar Sekarang
                </button>
                <button onClick={() => setPage("login")} className="px-6 py-3 rounded-xl font-semibold text-white text-sm border border-white/30 hover:bg-white/10 transition-all">
                  Sudah Punya Akun
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#203646] text-white/60 py-8 px-6 text-center text-xs">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-5 h-5 rounded-lg flex items-center justify-center" style={{ background: "#1F6F78" }}>
            <Map size={10} className="text-white" />
          </div>
          <span className="text-white font-semibold text-sm">Smart Road Monitoring</span>
        </div>
        <p>© 2024 Dinas Pekerjaan Umum Kabupaten Bogor · Semua hak dilindungi</p>
      </footer>
    </div>
  );
}

// ─── Auth Pages ───────────────────────────────────────────────────────────────

function AuthPage({ mode, setPage, onLogin }: {
  mode: "login" | "register";
  setPage: (p: Page) => void;
  onLogin: (role: Role) => void;
}) {
  // Login: role selector. Register: always citizen.
  const [loginRole, setLoginRole] = useState<Role>("citizen");
  const isLogin = mode === "login";

  const handleSubmit = () => {
    if (isLogin) {
      onLogin(loginRole);
    } else {
      // Register always creates a citizen account
      onLogin("citizen");
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: "#F4F6F9" }}>
      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-col justify-between w-96 p-10 relative overflow-hidden"
        style={{ background: "linear-gradient(160deg, #203646 0%, #1F6F78 100%)" }}>
        <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(ellipse at 20% 80%, rgba(242,140,40,0.15) 0%, transparent 50%)" }} />
        <div className="relative">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Map size={16} className="text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-sm">Smart Road Monitoring</div>
              <div className="text-white/50 text-xs">Kabupaten Bogor</div>
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-white leading-tight mb-3">
            {isLogin ? "Selamat datang kembali" : "Bergabung bersama kami"}
          </h2>
          <p className="text-white/60 text-sm leading-relaxed mb-6">
            Platform kolaborasi warga dan pemerintah untuk jalan yang lebih baik di Kabupaten Bogor.
          </p>
          {!isLogin && (
            <div className="bg-white/10 rounded-xl p-4 border border-white/15">
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-[#5CB85C]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User size={13} className="text-[#5CB85C]" />
                </div>
                <div>
                  <p className="text-white text-xs font-semibold mb-0.5">Akun Warga (Citizen)</p>
                  <p className="text-white/50 text-xs leading-relaxed">Pendaftaran membuat akun Warga. Untuk akses Administrator, hubungi pengelola sistem.</p>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="relative rounded-2xl overflow-hidden h-52 border border-white/10">
          <OSMMap height="100%" showReports interactive={false} />
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <button onClick={() => setPage("landing")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-[#203646] transition-colors mb-8">
            <ChevronLeft size={16} /> Kembali ke beranda
          </button>

          <h2 className="text-2xl font-extrabold text-[#203646] mb-1">
            {isLogin ? "Masuk ke Akun" : "Buat Akun Warga"}
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            {isLogin ? "Pilih peran dan masukkan kredensial Anda" : "Daftarkan diri sebagai warga pelapor"}
          </p>

          {/* Role selector — login only */}
          {isLogin && (
            <div className="mb-5">
              <label className="block text-sm font-semibold text-[#203646] mb-2">Masuk Sebagai</label>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setLoginRole("citizen")}
                  className={`flex items-center gap-2.5 p-3.5 rounded-xl border-2 text-sm font-semibold transition-all text-left
                    ${loginRole === "citizen" ? "border-[#1F6F78] bg-[#1F6F78]/5 text-[#1F6F78]" : "border-border text-muted-foreground hover:border-[#1F6F78]/30"}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${loginRole === "citizen" ? "bg-[#1F6F78]/15" : "bg-[#F0F3F7]"}`}>
                    <User size={15} className={loginRole === "citizen" ? "text-[#1F6F78]" : "text-muted-foreground"} />
                  </div>
                  <div>
                    <div className="text-xs font-bold leading-tight">Warga</div>
                    <div className="text-[10px] font-normal opacity-70 leading-tight">Citizen</div>
                  </div>
                </button>
                <button onClick={() => setLoginRole("admin")}
                  className={`flex items-center gap-2.5 p-3.5 rounded-xl border-2 text-sm font-semibold transition-all text-left
                    ${loginRole === "admin" ? "border-[#F28C28] bg-[#F28C28]/5 text-[#F28C28]" : "border-border text-muted-foreground hover:border-[#F28C28]/30"}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${loginRole === "admin" ? "bg-[#F28C28]/15" : "bg-[#F0F3F7]"}`}>
                    <Shield size={15} className={loginRole === "admin" ? "text-[#F28C28]" : "text-muted-foreground"} />
                  </div>
                  <div>
                    <div className="text-xs font-bold leading-tight">Administrator</div>
                    <div className="text-[10px] font-normal opacity-70 leading-tight">Petugas DPU</div>
                  </div>
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-[#203646] mb-1.5">Nama Lengkap</label>
                <input className="w-full px-4 py-3 rounded-xl bg-white border border-border text-sm outline-none focus:ring-2 focus:ring-[#1F6F78]/30 transition-all" placeholder="Ahmad Fauzi" />
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-[#203646] mb-1.5">Email</label>
              <input type="email" className="w-full px-4 py-3 rounded-xl bg-white border border-border text-sm outline-none focus:ring-2 focus:ring-[#1F6F78]/30 transition-all" placeholder="email@example.com" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#203646] mb-1.5">Password</label>
              <input type="password" className="w-full px-4 py-3 rounded-xl bg-white border border-border text-sm outline-none focus:ring-2 focus:ring-[#1F6F78]/30 transition-all" placeholder="••••••••" />
            </div>
            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-[#203646] mb-1.5">Konfirmasi Password</label>
                  <input type="password" className="w-full px-4 py-3 rounded-xl bg-white border border-border text-sm outline-none focus:ring-2 focus:ring-[#1F6F78]/30 transition-all" placeholder="••••••••" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#203646] mb-1.5">Nomor Telepon</label>
                  <input type="tel" className="w-full px-4 py-3 rounded-xl bg-white border border-border text-sm outline-none focus:ring-2 focus:ring-[#1F6F78]/30 transition-all" placeholder="+62 812-xxxx-xxxx" />
                </div>
              </>
            )}
          </div>

          {isLogin && (
            <div className="flex justify-end mt-2">
              <button className="text-xs font-semibold text-[#1F6F78] hover:underline">Lupa password?</button>
            </div>
          )}

          <button onClick={handleSubmit}
            className="w-full py-3.5 rounded-xl text-white font-semibold text-sm mt-5 hover:opacity-90 active:scale-[0.99] transition-all"
            style={{ background: isLogin && loginRole === "admin" ? "linear-gradient(135deg, #8B5E0A, #F28C28)" : "linear-gradient(135deg, #203646, #1F6F78)" }}>
            {isLogin ? `Masuk sebagai ${loginRole === "admin" ? "Administrator" : "Warga"}` : "Daftar sebagai Warga"}
          </button>

          {isLogin && loginRole === "admin" && (
            <div className="mt-3 flex items-start gap-2 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-xl">
              <Info size={13} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700">Akses Administrator hanya untuk petugas Dinas Pekerjaan Umum yang terdaftar.</p>
            </div>
          )}

          <p className="text-center text-sm text-muted-foreground mt-5">
            {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
            <button onClick={() => setPage(isLogin ? "register" : "login")} className="font-semibold text-[#1F6F78] hover:underline">
              {isLogin ? "Daftar sekarang" : "Masuk"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────

const PUBLIC_PAGES: Page[] = ["landing", "login", "register", "404"];

const PAGE_TITLES: Record<Page, { title: string; subtitle?: string }> = {
  landing: { title: "Landing" },
  login: { title: "Login" },
  register: { title: "Register" },
  dashboard: { title: "Dashboard", subtitle: "Ringkasan laporan kerusakan jalan" },
  map: { title: "Peta Interaktif", subtitle: "Sebaran kerusakan jalan Kabupaten Bogor" },
  "create-report": { title: "Buat Laporan Baru", subtitle: "Laporkan kerusakan jalan" },
  "report-detail": { title: "Detail Laporan", subtitle: "Informasi lengkap laporan" },
  "report-history": { title: "Laporan Saya", subtitle: "Semua laporan yang Anda buat" },
  profile: { title: "Profil Saya", subtitle: "Informasi dan pengaturan akun" },
  notifications: { title: "Notifikasi", subtitle: "Pembaruan terbaru" },
  "admin-dashboard": { title: "Admin Dashboard", subtitle: "Pantau seluruh aktivitas platform" },
  "report-verification": { title: "Verifikasi Laporan", subtitle: "Tinjau dan verifikasi laporan masuk" },
  analytics: { title: "Analitik", subtitle: "Data dan tren kerusakan jalan" },
  "user-management": { title: "Manajemen Pengguna", subtitle: "Kelola akun pengguna terdaftar" },
  settings: { title: "Pengaturan", subtitle: "Konfigurasi aplikasi" },
  "404": { title: "404" },
};

// Citizen access guard — pages citizen is allowed to visit
const CITIZEN_ALLOWED: Page[] = [
  "dashboard", "map", "create-report", "report-detail",
  "report-history", "profile", "notifications", "settings",
];

function AccessDenied({ setPage }: { setPage: (p: Page) => void }) {
  return (
    <div className="h-full flex items-center justify-center p-8">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 rounded-2xl bg-[#D9534F]/10 flex items-center justify-center mx-auto mb-4">
          <Lock size={28} className="text-[#D9534F]" />
        </div>
        <h2 className="text-xl font-extrabold text-[#203646] mb-2">Akses Ditolak</h2>
        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
          Halaman ini hanya dapat diakses oleh Administrator. Anda tidak memiliki izin untuk mengunjungi halaman ini.
        </p>
        <button onClick={() => setPage("dashboard")}
          className="px-5 py-2.5 rounded-xl bg-[#1F6F78] text-white text-sm font-semibold hover:bg-[#1a5f67] transition-colors">
          Kembali ke Dashboard
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("landing");
  const [role, setRole] = useState<Role | null>(null); // null = not logged in
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const isPublic = PUBLIC_PAGES.includes(page);
  const isMapPage = page === "map";
  const { title, subtitle } = PAGE_TITLES[page];

  // Called when login/register form submits
  const handleLogin = (r: Role) => {
    setRole(r);
    setPage(ROLE_HOME[r]);
  };

  // Logout — clear role and return to landing
  const handleLogout = () => {
    setRole(null);
    setPage("landing");
  };

  // Navigate with guard: citizen cannot reach admin pages
  const navigate = (p: Page) => {
    if (role === "citizen" && ADMIN_PAGES.includes(p)) return; // silently block
    setPage(p);
  };

  const renderPageContent = () => {
    // Route guard for protected pages
    if (!isPublic && role === "citizen" && !CITIZEN_ALLOWED.includes(page)) {
      return <AccessDenied setPage={navigate} />;
    }
    switch (page) {
      case "landing": return <Landing setPage={setPage} />;
      case "login": return <AuthPage mode="login" setPage={setPage} onLogin={handleLogin} />;
      case "register": return <AuthPage mode="register" setPage={setPage} onLogin={handleLogin} />;
      case "dashboard": return <Dashboard setPage={navigate} />;
      case "map": return <MapView setPage={navigate} />;
      case "create-report": return <CreateReport setPage={navigate} />;
      case "report-detail": return <ReportDetail setPage={navigate} />;
      case "report-history": return <ReportHistory setPage={navigate} />;
      case "profile": return <Profile />;
      case "notifications": return <Notifications />;
      case "admin-dashboard": return <AdminDashboard setPage={navigate} />;
      case "report-verification": return <ReportVerification setPage={navigate} />;
      case "analytics": return <Analytics />;
      case "user-management": return <UserManagement />;
      case "settings": return <SettingsPage />;
      case "404": return <NotFound setPage={navigate} />;
      default: return <NotFound setPage={navigate} />;
    }
  };

  if (isPublic) {
    return <div className="w-full h-full">{renderPageContent()}</div>;
  }

  const sidebarW = sidebarCollapsed ? 64 : 240;

  return (
    <div className="w-full h-full flex bg-[#F4F6F9]" style={{ fontFamily: "var(--font-sans)" }}>
      <Sidebar
        page={page}
        setPage={navigate}
        role={role ?? "citizen"}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        onLogout={handleLogout}
      />
      <div className="flex flex-col flex-1 min-w-0 transition-all duration-300" style={{ marginLeft: sidebarW }}>
        {!isMapPage && <TopBar title={title} subtitle={subtitle} setPage={navigate} />}
        <main className={`flex-1 min-h-0 overflow-hidden ${isMapPage ? "h-full" : ""}`}>
          {renderPageContent()}
        </main>
      </div>
    </div>
  );
}
