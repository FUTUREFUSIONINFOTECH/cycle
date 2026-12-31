import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { useCycleHub } from '../../context/CycleHubContext';
import { formatINR } from '../shared/format';
import { downloadBusinessReportPdf } from '../shared/pdfReport';

export function AdminReportsTab() {
  const { branches, orders, purchases, products, staff, services, showToast } = useCycleHub();
  const [branchFilter, setBranchFilter] = useState<string>('All');

  const filteredOrders = useMemo(
    () => (branchFilter === 'All' ? orders : orders.filter((o) => o.branchId === branchFilter)),
    [orders, branchFilter]
  );
  const filteredPurchases = useMemo(
    () => (branchFilter === 'All' ? purchases : purchases.filter((p) => p.branchId === branchFilter)),
    [purchases, branchFilter]
  );

  const totalSales = filteredOrders.reduce((s, o) => s + o.total, 0);
  const onlineSales = filteredOrders.filter((o) => o.channel !== 'POS').reduce((s, o) => s + o.total, 0);
  const offlineSales = filteredOrders.filter((o) => o.channel === 'POS').reduce((s, o) => s + o.total, 0);
  const totalPurchases = filteredPurchases.reduce((s, p) => s + p.totalCost, 0);
  const totalCogs = filteredOrders.reduce((s, o) => s + o.items.reduce((is, item) => is + item.costPrice * item.qty, 0), 0);
  const grossProfit = Math.max(0, totalSales - totalCogs);

  const branchData = branches.map((br) => ({
    name: br.name.split(' ')[0],
    Sales: orders.filter((o) => o.branchId === br.id).reduce((s, o) => s + o.total, 0),
    Purchases: purchases.filter((p) => p.branchId === br.id).reduce((s, p) => s + p.totalCost, 0),
  }));

  const branchSummaryRows = branches
    .filter((b) => branchFilter === 'All' || b.id === branchFilter)
    .map((br) => {
      const brStaff = staff.filter((st) => st.branchId === br.id);
      const mechanicsCount = brStaff.filter((st) => st.role === 'Mechanic').length;
      const stockUnits = products.reduce((s, p) => s + (p.branchStock[br.id] ?? 0), 0);
      const brOnline = orders.filter((o) => o.branchId === br.id && o.channel !== 'POS').reduce((s, o) => s + o.total, 0);
      const brPos = orders.filter((o) => o.branchId === br.id && o.channel === 'POS').reduce((s, o) => s + o.total, 0);
      const brPurchases = purchases.filter((p) => p.branchId === br.id).reduce((s, p) => s + p.totalCost, 0);
      const brServices = services.filter((sv) => sv.branchId === br.id).length;
      return {
        branch: br,
        staffCount: brStaff.length,
        mechanicsCount,
        stockUnits,
        onlineSales: brOnline,
        posSales: brPos,
        purchases: brPurchases,
        servicesCount: brServices,
        totalSales: brOnline + brPos,
      };
    });

  const channelData = [
    { name: 'Online (Web + App)', value: onlineSales || 1, color: '#0f5f3c' },
    { name: 'Offline Branch POS', value: offlineSales || 1, color: '#1d4ed8' },
  ];

  const categoryData = ['Baby & Toddler', 'Kids Cycles', 'Mountain Bikes', 'Road Bikes', 'City & Commuter', 'Accessories', 'Spare Parts'].map((cat) => ({
    name: cat.split(' ')[0],
    Units: products.filter((p) => p.category === cat).reduce((s, p) => s + p.stock, 0),
  }));

  const handleDownloadPdf = async () => {
    const label = branchFilter === 'All' ? 'All 5 CYCLE Branches' : branches.find((b) => b.id === branchFilter)?.name ?? 'Branch';
    await downloadBusinessReportPdf({
      branchLabel: label,
      orders: filteredOrders,
      purchases: filteredPurchases,
      branches: branchFilter === 'All' ? branches : branches.filter((b) => b.id === branchFilter),
    });
    showToast('PDF report downloaded');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold">Graphical Sales, Staff & Purchase Reports</h2>
          <p className="text-xs text-[var(--ch-text-muted)]">Analyze branch staff allocation, procurement costs, online vs offline POS revenue, and export PDF.</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)} className="h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] text-xs font-medium">
            <option value="All">All Branches</option>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="h-9 px-4 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] hover:bg-[var(--ch-accent-hover)] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF Report</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          ['Total Sales', formatINR(totalSales), `${filteredOrders.length} orders`],
          ['Total Purchases', formatINR(totalPurchases), `${filteredPurchases.length} invoices`],
          ['Online Orders', formatINR(onlineSales), 'Website + Mobile'],
          ['Offline POS', formatINR(offlineSales), 'Branch billing'],
          ['Est. Gross Profit', formatINR(grossProfit), 'Revenue minus COGS'],
        ].map(([label, val, sub]) => (
          <div key={label} className="p-3.5 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)]">
            <p className="text-[10px] text-[var(--ch-text-muted)]">{label}</p>
            <p className="font-display text-lg font-bold tabular-nums mt-0.5">{val}</p>
            <p className="text-[10px] text-[var(--ch-accent)]">{sub}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)]">
          <p className="font-display text-xs font-bold mb-3">Branch Sales vs Purchases (₹)</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,128,122,0.18)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(val) => formatINR(Number(val))} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Sales" fill="#0f5f3c" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Purchases" fill="#c2410c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)]">
          <p className="font-display text-xs font-bold mb-3">Online vs Offline POS Share</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={channelData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                  {channelData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(val) => formatINR(Number(val))} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Branch-wise Staff Count & Performance Table */}
      <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--ch-border)] flex items-center justify-between">
          <div>
            <p className="font-display text-xs font-bold">Branch-wise Staff & Performance Summary</p>
            <p className="text-[10px] text-[var(--ch-text-muted)]">Staff strength, mechanics, service load, inventory, and revenue split per branch</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead className="bg-[var(--ch-surface-2)] border-b border-[var(--ch-border)] text-[var(--ch-text-muted)]">
              <tr>
                <th className="text-left px-4 py-2.5">Branch</th>
                <th className="text-center px-2 py-2.5">Staff</th>
                <th className="text-center px-2 py-2.5">Mechanics</th>
                <th className="text-center px-2 py-2.5">Services</th>
                <th className="text-right px-2 py-2.5">Stock Units</th>
                <th className="text-right px-2 py-2.5">Online</th>
                <th className="text-right px-2 py-2.5">POS</th>
                <th className="text-right px-2 py-2.5">Purchases</th>
                <th className="text-right px-4 py-2.5">Total Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ch-border)]">
              {branchSummaryRows.map((row) => (
                <tr key={row.branch.id}>
                  <td className="px-4 py-2.5">
                    <p className="font-semibold text-[var(--ch-text)]">{row.branch.name}</p>
                    <p className="text-[10px] text-[var(--ch-text-muted)]">{row.branch.city} · Mgr: {row.branch.managerName}</p>
                  </td>
                  <td className="px-2 py-2.5 text-center font-mono-num font-bold">{row.staffCount}</td>
                  <td className="px-2 py-2.5 text-center font-mono-num">{row.mechanicsCount}</td>
                  <td className="px-2 py-2.5 text-center font-mono-num">{row.servicesCount}</td>
                  <td className="px-2 py-2.5 text-right font-mono-num">{row.stockUnits}</td>
                  <td className="px-2 py-2.5 text-right font-mono-num text-[var(--ch-text-muted)]">{formatINR(row.onlineSales)}</td>
                  <td className="px-2 py-2.5 text-right font-mono-num text-[var(--ch-text-muted)]">{formatINR(row.posSales)}</td>
                  <td className="px-2 py-2.5 text-right font-mono-num text-[var(--ch-text-muted)]">{formatINR(row.purchases)}</td>
                  <td className="px-4 py-2.5 text-right font-mono-num font-bold text-[var(--ch-accent)]">{formatINR(row.totalSales)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Category Distribution Chart */}
      <div className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)]">
        <p className="font-display text-xs font-bold mb-3">Inventory Units by Category (All Branches)</p>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,128,122,0.18)" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="Units" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Side-by-side Purchase & Sales Audit Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[var(--ch-border)] font-display text-xs font-bold">Purchase History (From Suppliers)</div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px]">
              <thead className="bg-[var(--ch-surface-2)] text-[var(--ch-text-muted)]">
                <tr>
                  <th className="text-left px-3 py-2">Supplier</th>
                  <th className="text-left px-2 py-2">Product</th>
                  <th className="text-right px-2 py-2">Qty</th>
                  <th className="text-right px-3 py-2">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ch-border)]">
                {filteredPurchases.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2 font-medium truncate max-w-[120px]">{p.supplierName}</td>
                    <td className="px-2 py-2 text-[var(--ch-text-muted)] truncate max-w-[120px]">{p.productTitle}</td>
                    <td className="px-2 py-2 text-right font-mono-num">{p.qty}</td>
                    <td className="px-3 py-2 text-right font-mono-num font-bold">{formatINR(p.totalCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[var(--ch-border)] font-display text-xs font-bold">Sales History (Online & Offline POS)</div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px]">
              <thead className="bg-[var(--ch-surface-2)] text-[var(--ch-text-muted)]">
                <tr>
                  <th className="text-left px-3 py-2">Order</th>
                  <th className="text-left px-2 py-2">Channel</th>
                  <th className="text-left px-2 py-2">Branch</th>
                  <th className="text-right px-3 py-2">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ch-border)]">
                {filteredOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-3 py-2 font-mono-num font-bold">{o.id}</td>
                    <td className="px-2 py-2 text-[var(--ch-text-muted)]">{o.channel}</td>
                    <td className="px-2 py-2 text-[var(--ch-text-muted)] truncate max-w-[100px]">{o.branchName}</td>
                    <td className="px-3 py-2 text-right font-mono-num font-bold">{formatINR(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
