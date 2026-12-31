import { jsPDF } from 'jspdf';
import { Order, PurchaseRecord, ShopBranch } from '../../types/cyclehub';
import { APP_BRAND } from './AppBrandLogo';
import { FUTURE_FUSION } from './FutureFusionBrand';

interface ReportPayload {
  branchLabel: string;
  orders: Order[];
  purchases: PurchaseRecord[];
  branches: ShopBranch[];
}

async function loadImageDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function downloadBusinessReportPdf({ branchLabel, orders, purchases, branches }: ReportPayload) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const fmt = (n: number) => `Rs. ${Math.round(n).toLocaleString('en-IN')}`;
  const [appLogoDataUrl, partnerLogoDataUrl] = await Promise.all([
    loadImageDataUrl(APP_BRAND.logoSrc),
    loadImageDataUrl(FUTURE_FUSION.logoSrc),
  ]);

  const totalSales = orders.reduce((s, o) => s + o.total, 0);
  const onlineSales = orders.filter((o) => o.channel !== 'POS').reduce((s, o) => s + o.total, 0);
  const offlineSales = orders.filter((o) => o.channel === 'POS').reduce((s, o) => s + o.total, 0);
  const totalPurchases = purchases.reduce((s, p) => s + p.totalCost, 0);
  const totalCogs = orders.reduce(
    (s, o) => s + o.items.reduce((is, item) => is + item.costPrice * item.qty, 0),
    0
  );
  const grossProfit = Math.max(0, totalSales - totalCogs);

  // Header Band with CYCLE App Logo
  doc.setFillColor(15, 95, 60);
  doc.rect(0, 0, pageWidth, 104, 'F');
  if (appLogoDataUrl) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(40, 14, 76, 76, 10, 10, 'F');
    doc.addImage(appLogoDataUrl, 'JPEG', 44, 18, 68, 68);
  }
  const titleX = appLogoDataUrl ? 132 : 40;
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(`${APP_BRAND.name} — Sales & Purchase Report`, titleX, 49);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`${APP_BRAND.tagline}   |   Scope: ${branchLabel}   |   Generated: ${new Date().toLocaleString('en-IN')}`, titleX, 70);

  // KPI Summary Strip
  doc.setTextColor(20, 28, 23);
  let y = 128;
  const kpis = [
    ['Total Sales', fmt(totalSales)],
    ['Total Purchases', fmt(totalPurchases)],
    ['Online Sales', fmt(onlineSales)],
    ['Offline POS Sales', fmt(offlineSales)],
    ['Est. Gross Profit', fmt(grossProfit)],
  ];
  const cardW = (pageWidth - 80 - 32) / 5;
  kpis.forEach(([label, val], i) => {
    const x = 40 + i * (cardW + 8);
    doc.setFillColor(244, 246, 244);
    doc.roundedRect(x, y, cardW, 50, 6, 6, 'F');
    doc.setFontSize(8);
    doc.setTextColor(82, 96, 86);
    doc.text(label, x + 8, y + 18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(20, 28, 23);
    doc.text(val, x + 8, y + 36);
    doc.setFont('helvetica', 'normal');
  });

  // Branch Performance Table
  y = 188;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Branch Performance Summary', 40, y);
  y += 14;
  doc.setFillColor(235, 239, 236);
  doc.rect(40, y, pageWidth - 80, 22, 'F');
  doc.setFontSize(9);
  doc.text('Branch', 48, y + 14);
  doc.text('Online', 250, y + 14);
  doc.text('Offline POS', 330, y + 14);
  doc.text('Purchases', 420, y + 14);
  doc.text('Total Sales', 500, y + 14);
  y += 22;

  doc.setFont('helvetica', 'normal');
  branches.forEach((b) => {
    const brOrders = orders.filter((o) => o.branchId === b.id);
    const brOn = brOrders.filter((o) => o.channel !== 'POS').reduce((s, o) => s + o.total, 0);
    const brOff = brOrders.filter((o) => o.channel === 'POS').reduce((s, o) => s + o.total, 0);
    const brPur = purchases.filter((p) => p.branchId === b.id).reduce((s, p) => s + p.totalCost, 0);
    doc.text(`${b.name} (${b.city})`, 48, y + 14);
    doc.text(fmt(brOn), 250, y + 14);
    doc.text(fmt(brOff), 330, y + 14);
    doc.text(fmt(brPur), 420, y + 14);
    doc.text(fmt(brOn + brOff), 500, y + 14);
    doc.setDrawColor(225, 230, 226);
    doc.line(40, y + 20, pageWidth - 40, y + 20);
    y += 21;
  });

  // Purchases Ledger
  y += 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Recent Supplier Purchases (Procurements)', 40, y);
  y += 14;
  doc.setFillColor(235, 239, 236);
  doc.rect(40, y, pageWidth - 80, 22, 'F');
  doc.setFontSize(8.5);
  doc.text('Invoice', 48, y + 14);
  doc.text('Supplier', 120, y + 14);
  doc.text('Product', 255, y + 14);
  doc.text('Qty', 425, y + 14);
  doc.text('Status', 455, y + 14);
  doc.text('Total', 505, y + 14);
  y += 22;

  doc.setFont('helvetica', 'normal');
  purchases.slice(0, 10).forEach((p) => {
    if (y > 740) {
      doc.addPage();
      y = 50;
    }
    doc.text(p.invoiceNumber, 48, y + 14);
    doc.text(p.supplierName.slice(0, 24), 120, y + 14);
    doc.text(p.productTitle.slice(0, 28), 255, y + 14);
    doc.text(String(p.qty), 425, y + 14);
    doc.text(p.paymentStatus.slice(0, 8), 455, y + 14);
    doc.text(fmt(p.totalCost), 505, y + 14);
    doc.setDrawColor(225, 230, 226);
    doc.line(40, y + 20, pageWidth - 40, y + 20);
    y += 21;
  });

  // Sales Ledger
  y += 24;
  if (y > 660) {
    doc.addPage();
    y = 50;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Sales Orders (Online & Offline POS)', 40, y);
  y += 14;
  doc.setFillColor(235, 239, 236);
  doc.rect(40, y, pageWidth - 80, 22, 'F');
  doc.setFontSize(8.5);
  doc.text('Order ID', 48, y + 14);
  doc.text('Customer', 115, y + 14);
  doc.text('Branch', 225, y + 14);
  doc.text('Channel', 345, y + 14);
  doc.text('Status', 415, y + 14);
  doc.text('Total', 500, y + 14);
  y += 22;

  doc.setFont('helvetica', 'normal');
  orders.slice(0, 14).forEach((o) => {
    if (y > 740) {
      doc.addPage();
      y = 50;
    }
    doc.text(o.id, 48, y + 14);
    doc.text(o.customerName.slice(0, 18), 115, y + 14);
    doc.text(o.branchName.slice(0, 20), 225, y + 14);
    doc.text(o.channel, 345, y + 14);
    doc.text(o.status, 415, y + 14);
    doc.text(fmt(o.total), 500, y + 14);
    doc.setDrawColor(225, 230, 226);
    doc.line(40, y + 20, pageWidth - 40, y + 20);
    y += 21;
  });

  // Branded Footer with Clickable Links on last page
  doc.setDrawColor(210, 218, 212);
  doc.line(40, 785, pageWidth - 40, 785);
  if (partnerLogoDataUrl) {
    doc.addImage(partnerLogoDataUrl, 'JPEG', 40, 792, 68, 22);
  }
  const textX = partnerLogoDataUrl ? 118 : 40;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text(`Powered by ${FUTURE_FUSION.name}`, textX, 802);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(29, 78, 216);
  doc.textWithLink(FUTURE_FUSION.phone, textX, 814, { url: FUTURE_FUSION.phoneHref });
  doc.setTextColor(120, 128, 122);
  doc.text('  |  ', textX + 68, 814);
  doc.setTextColor(29, 78, 216);
  doc.textWithLink(FUTURE_FUSION.email, textX + 82, 814, { url: FUTURE_FUSION.emailHref });
  doc.setTextColor(120, 128, 122);
  doc.text('  |  ', textX + 225, 814);
  doc.setTextColor(29, 78, 216);
  doc.textWithLink(FUTURE_FUSION.website, textX + 239, 814, { url: FUTURE_FUSION.websiteHref });

  doc.save(`CYCLE_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
}
