import { useRef, useState } from 'react';
import { ImagePlus, Link2, Star, Trash2, Upload, X } from 'lucide-react';
import { GALLERY_PRESETS } from '../../data/assets';
import { RELEASE_1_CATEGORIES } from '../../data/seedData';
import {
  Brand,
  CycleCategory,
  Product,
  ProductCondition,
  ProductGroup,
  ShopBranch,
  UsedGrade,
  VerificationStatus,
} from '../../types/cyclehub';
import { compressImageFile, formatINR, getFinalPrice } from '../shared/format';
import { SafeImage } from '../shared/SafeImage';

interface ProductFormModalProps {
  initial?: Product | null;
  brands: Brand[];
  branches: ShopBranch[];
  onClose: () => void;
  onSave: (product: Product) => void;
}

export function ProductFormModal({ initial, brands, branches, onClose, onSave }: ProductFormModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initial?.title ?? '');
  const [brand, setBrand] = useState(initial?.brand ?? brands[0]?.name ?? 'Montra');
  const [category, setCategory] = useState<CycleCategory>(initial?.category ?? 'Mountain Bikes');
  const [condition, setCondition] = useState<ProductCondition>(initial?.condition ?? 'New');
  const [usedGrade, setUsedGrade] = useState<UsedGrade>(initial?.usedGrade ?? 'Excellent');
  const [purchaseYear, setPurchaseYear] = useState(initial?.purchaseYear ?? '2025');
  const [knownDefects, setKnownDefects] = useState(initial?.knownDefects ?? '');
  const [frameSerial, setFrameSerial] = useState(initial?.frameSerial ?? '');
  const [sku, setSku] = useState(initial?.sku ?? `CH-${Math.floor(1000 + Math.random() * 8999)}`);
  const [barcode, setBarcode] = useState(initial?.barcode ?? `8904123${Math.floor(100000 + Math.random() * 899999)}`);
  const [costPrice, setCostPrice] = useState(String(initial?.costPrice ?? 16500));
  const [price, setPrice] = useState(String(initial?.price ?? 24990));
  const [discountPercent, setDiscountPercent] = useState(String(initial?.discountPercent ?? 5));
  const [branchId, setBranchId] = useState(initial?.branchId ?? branches[0]?.id ?? 'br-1');
  const [stock, setStock] = useState(String(initial ? initial.branchStock[initial.branchId] ?? 5 : 8));
  const [wheelSize, setWheelSize] = useState(initial?.specs.wheelSize ?? '29"');
  const [frameSize, setFrameSize] = useState(initial?.specs.frameSize ?? '18" (M)');
  const [gearType, setGearType] = useState(initial?.specs.gearType ?? '21-Speed Gear');
  const [frameMaterial, setFrameMaterial] = useState(initial?.specs.frameMaterial ?? '6061 Alloy');
  const [brakes, setBrakes] = useState(initial?.specs.brakes ?? 'Mechanical Disc');
  const [color, setColor] = useState(initial?.specs.color ?? 'Matte Forest');
  const [warrantyMonths, setWarrantyMonths] = useState(String(initial?.warrantyMonths ?? 24));
  const [description, setDescription] = useState(
    initial?.description ?? 'Standard non-electric product inspected by CycleHub workshop team prior to sale.'
  );
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>(initial?.verificationStatus ?? 'Approved');

  const [images, setImages] = useState<string[]>(initial?.images?.length ? initial.images : [GALLERY_PRESETS[1].src]);
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const next: string[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        next.push(await compressImageFile(file));
      }
      if (next.length > 0) setImages((prev) => [...prev, ...next]);
      else setError('Please upload valid PNG, JPG, or WebP images.');
    } catch {
      setError('Image upload failed. Please try another file.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const inferGroup = (cat: CycleCategory): ProductGroup => {
    if (cat === 'Accessories') return 'accessory';
    if (cat === 'Spare Parts') return 'spare';
    return 'bicycle';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError('Product title is required.');
    if (images.length === 0) return setError('Add at least one product image.');

    const br = branches.find((b) => b.id === branchId) ?? branches[0];
    const parsedPrice = Math.max(50, Number(price) || 0);
    const parsedCost = Math.max(20, Number(costPrice) || Math.round(parsedPrice * 0.68));
    const parsedDiscount = Math.min(80, Math.max(0, Number(discountPercent) || 0));
    const qty = Math.max(0, Number(stock) || 0);

    const nextBranchStock: Record<string, number> = initial?.branchStock ? { ...initial.branchStock } : {};
    branches.forEach((b) => {
      if (nextBranchStock[b.id] === undefined) nextBranchStock[b.id] = 0;
    });
    nextBranchStock[br.id] = qty;
    const totalStock = Object.values(nextBranchStock).reduce((s, n) => s + n, 0);

    onSave({
      id: initial?.id ?? `prod-${Date.now()}`,
      sku: sku.trim(),
      barcode: barcode.trim(),
      title: title.trim(),
      brand: brand.trim() || 'Montra',
      group: inferGroup(category),
      category,
      condition,
      usedGrade: condition === 'Used' ? usedGrade : undefined,
      purchaseYear: condition === 'Used' ? purchaseYear : undefined,
      knownDefects: condition === 'Used' ? knownDefects : undefined,
      frameSerial: frameSerial.trim() || undefined,
      costPrice: parsedCost,
      price: parsedPrice,
      discountPercent: parsedDiscount,
      stock: totalStock,
      branchStock: nextBranchStock,
      lowStockThreshold: initial?.lowStockThreshold ?? 4,
      branchId: br.id,
      branchName: br.name,
      images,
      description: description.trim(),
      warrantyMonths: Math.max(0, Number(warrantyMonths) || 0),
      returnDays: initial?.returnDays ?? 7,
      emiAvailable: parsedPrice >= 15000,
      tradeInEligible: inferGroup(category) === 'bicycle',
      storePickup: true,
      rating: initial?.rating ?? 4.8,
      reviewCount: initial?.reviewCount ?? 1,
      verificationStatus,
      featured: initial?.featured ?? true,
      createdAt: initial?.createdAt ?? new Date().toISOString().slice(0, 10),
      specs: {
        wheelSize,
        frameSize,
        gearType,
        frameMaterial,
        brakes,
        color,
        ageGroup: category === 'Baby & Toddler' ? '1–3 yrs' : category === 'Kids Cycles' ? 'Kids' : category === 'Teen Cycles' ? 'Teen' : 'Adult',
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5" onClick={onClose}>
      <div className="w-full max-w-4xl max-h-[90vh] rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] shadow-2xl flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-3.5 border-b border-[var(--ch-border)] flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-display text-lg font-bold">{initial ? 'Edit product & images' : 'Add new product with images'}</h2>
            <p className="text-[11px] text-[var(--ch-text-muted)]">Publishes instantly to Customer Web, Mobile App, Stock Ledger & Branch POS</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-[var(--ch-surface-2)] cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto frame-scroll p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Upload Studio */}
          <div className="lg:col-span-5 space-y-3.5">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); void handleFiles(e.dataTransfer.files); }}
              onClick={() => fileRef.current?.click()}
              className={`rounded-xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${dragging ? 'border-[var(--ch-accent)] bg-[var(--ch-accent-soft)]' : 'border-[var(--ch-border)] bg-[var(--ch-canvas)] hover:border-[var(--ch-accent)]'}`}
            >
              <input ref={fileRef} type="file" accept="image/*" multiple onChange={(e) => void handleFiles(e.target.files)} className="hidden" />
              <Upload className="w-6 h-6 mx-auto text-[var(--ch-accent)] mb-2" />
              <p className="text-xs font-semibold">{uploading ? 'Compressing...' : 'Drag & drop or click to upload'}</p>
              <p className="text-[10px] text-[var(--ch-text-muted)] mt-1">JPG, PNG, WebP · Multiple photos</p>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Link2 className="w-3.5 h-3.5 text-[var(--ch-text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="Paste image URL..." className="w-full h-9 pl-8 pr-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs" />
              </div>
              <button type="button" onClick={() => { if (urlInput.trim()) { setImages((p) => [...p, urlInput.trim()]); setUrlInput(''); } }} className="h-9 px-3 rounded-lg bg-[var(--ch-surface-2)] border border-[var(--ch-border)] text-xs font-semibold cursor-pointer">Add</button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {images.map((src, idx) => (
                <div key={idx} className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 group ${idx === 0 ? 'border-[var(--ch-accent)]' : 'border-[var(--ch-border)]'}`}>
                  <SafeImage src={src} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 transition-opacity">
                    {idx !== 0 && (
                      <button type="button" onClick={() => setImages((prev) => [prev[idx], ...prev.filter((_, i) => i !== idx)])} className="p-1 rounded bg-white text-slate-900 cursor-pointer"><Star className="w-3 h-3" /></button>
                    )}
                    <button type="button" onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))} className="p-1 rounded bg-rose-600 text-white cursor-pointer"><Trash2 className="w-3 h-3" /></button>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <p className="text-[10px] text-[var(--ch-text-muted)] mb-1 flex items-center gap-1"><ImagePlus className="w-3 h-3" /> Studio quick-pick</p>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {GALLERY_PRESETS.map((g) => (
                  <button key={g.id} type="button" onClick={() => setImages((prev) => (prev.includes(g.src) ? prev : [...prev, g.src]))} className="w-14 h-10 rounded overflow-hidden border border-[var(--ch-border)] shrink-0 cursor-pointer">
                    <SafeImage src={g.src} alt={g.label} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
              <p className="text-[10px] text-[var(--ch-text-muted)] mb-1.5">Storefront preview</p>
              <div className="rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-hidden">
                <div className="aspect-[16/9]"><SafeImage src={images[0]} alt={title || 'Preview'} className="w-full h-full object-cover" /></div>
                <div className="p-2.5 flex justify-between items-center text-xs">
                  <div className="min-w-0">
                    <p className="text-[10px] text-[var(--ch-text-muted)]">{brand} · {category}</p>
                    <p className="font-display font-bold truncate">{title || 'Product Title'}</p>
                  </div>
                  <span className="font-mono-num font-bold text-[var(--ch-accent)] shrink-0">{formatINR(getFinalPrice(Number(price) || 0, Number(discountPercent) || 0))}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Specs */}
          <div className="lg:col-span-7 space-y-3 text-xs">
            {error && <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-600 font-medium">{error}</div>}
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Product title *" required className="w-full h-10 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-sm font-medium" />

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Brand</label>
                <input list="ch-brand-list" value={brand} onChange={(e) => setBrand(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
                <datalist id="ch-brand-list">{brands.map((b) => <option key={b.id} value={b.name} />)}</datalist>
              </div>
              <div>
                <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value as CycleCategory)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                  {RELEASE_1_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Primary Branch</label>
                <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                  {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              <div><label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Cost Price (₹)</label><input type="number" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" /></div>
              <div><label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Selling Price (₹)</label><input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" /></div>
              <div><label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Discount %</label><input type="number" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" /></div>
              <div><label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Branch Qty</label><input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" /></div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div><label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Condition</label><select value={condition} onChange={(e) => setCondition(e.target.value as ProductCondition)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]"><option value="New">New</option><option value="Used">Used</option></select></div>
              <div><label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">SKU</label><input value={sku} onChange={(e) => setSku(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" /></div>
              <div><label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Barcode</label><input value={barcode} onChange={(e) => setBarcode(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" /></div>
            </div>

            {condition === 'Used' && (
              <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-[var(--ch-surface-2)]">
                <select value={usedGrade} onChange={(e) => setUsedGrade(e.target.value as UsedGrade)} className="h-8 px-2 rounded border border-[var(--ch-border)] bg-[var(--ch-surface)]"><option value="Excellent">Excellent</option><option value="Good">Good</option><option value="Fair">Fair</option></select>
                <input value={purchaseYear} onChange={(e) => setPurchaseYear(e.target.value)} placeholder="Year" className="h-8 px-2 rounded border border-[var(--ch-border)] bg-[var(--ch-surface)]" />
                <input value={knownDefects} onChange={(e) => setKnownDefects(e.target.value)} placeholder="Defects" className="h-8 px-2 rounded border border-[var(--ch-border)] bg-[var(--ch-surface)]" />
              </div>
            )}

            <div className="grid grid-cols-3 gap-2.5">
              <input value={wheelSize} onChange={(e) => setWheelSize(e.target.value)} placeholder="Wheel size" className="h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
              <input value={frameSize} onChange={(e) => setFrameSize(e.target.value)} placeholder="Frame size" className="h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
              <input value={gearType} onChange={(e) => setGearType(e.target.value)} placeholder="Gear type" className="h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
              <input value={frameMaterial} onChange={(e) => setFrameMaterial(e.target.value)} placeholder="Material" className="h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
              <input value={brakes} onChange={(e) => setBrakes(e.target.value)} placeholder="Brakes" className="h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
              <input value={color} onChange={(e) => setColor(e.target.value)} placeholder="Color" className="h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <input value={frameSerial} onChange={(e) => setFrameSerial(e.target.value)} placeholder="Frame Serial #" className="h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
              <input type="number" value={warrantyMonths} onChange={(e) => setWarrantyMonths(e.target.value)} placeholder="Warranty mo" className="h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] font-mono-num" />
              <select value={verificationStatus} onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)} className="h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                <option value="Approved">Approved (Live)</option>
                <option value="Pending Verification">Pending Verification</option>
              </select>
            </div>

            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full p-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />

            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--ch-border)]">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-[var(--ch-border)] font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-semibold cursor-pointer">{initial ? 'Save Changes' : 'Publish Product'}</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
