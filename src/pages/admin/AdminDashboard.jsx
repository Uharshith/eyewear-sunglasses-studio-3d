import React, { useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  ShieldCheck,
  Package,
  CalendarClock,
  Glasses,
  Plus,
  Trash2,
  RefreshCw,
  Upload,
  X,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchAllUsers,
  fetchFrames,
  createFrame,
  deleteFrame,
  updateFrame,
  syncUserNestedData,
} from '../../api/eyewearApi';

const ASSET_PRESETS = [
  '/images/frames/aviator-gold.jpg',
  '/images/frames/aviator-obsidian.jpg',
  '/images/frames/wayfarer-black.jpg',
  '/images/frames/wayfarer-tortoise.jpg',
  '/images/frames/round-titanium.jpg',
  '/images/frames/cateye-rose.jpg',
  '/images/frames/rect-cyber.jpg',
];

function compressImageFile(file, maxWidth = 640, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#141418';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function formatNameFromFilename(filename) {
  return filename
    .replace(/\.[^/.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

export default function AdminDashboard() {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('bookings');

  const [customers, setCustomers] = useState([]);
  const [frames, setFrames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [invSearch, setInvSearch] = useState('');

  // Unified form mode: 'single' or 'bulk'
  const [uploadMode, setUploadMode] = useState('single');
  const [showPresets, setShowPresets] = useState(false);

  const [newFrame, setNewFrame] = useState({
    name: '',
    brand: 'LUMIÈRE ATELIER',
    category: 'Eyeglasses',
    shape: 'Aviator',
    material: 'Japanese Titanium',
    price: 3299,
    measurements: '54-17-142',
    colorName: 'Brushed 24K Gold',
    hexCode: '#EAB308',
    image: ASSET_PRESETS[0],
    imageLabel: 'Default Studio Gold Aviator',
    stock: 10,
  });

  const [batchQueue, setBatchQueue] = useState([]);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [publishNotice, setPublishNotice] = useState('');

  const singleFileRef = useRef(null);
  const multiFileRef = useRef(null);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [allUsers, allFrames] = await Promise.all([fetchAllUsers(), fetchFrames()]);
      setCustomers(allUsers.filter((u) => u.role === 'customer'));
      setFrames(allFrames);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) loadAdminData();
  }, [isAdmin]);

  if (!user || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  const allOrders = customers.flatMap((c) =>
    (c.orders || []).map((ord) => ({
      ...ord,
      customerId: c.id,
      customerName: c.name,
      customerEmail: c.email,
      customerPhone: c.phone,
    }))
  );

  const allSlots = customers.flatMap((c) =>
    (c.eyeCheckupSlots || []).map((slot) => ({
      ...slot,
      customerId: c.id,
      customerName: c.name,
      customerEmail: c.email,
      customerPhone: c.phone,
    }))
  );

  const totalRevenue = allOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  const handleUpdateOrderStatus = async (customerId, orderId, newStatus) => {
    const targetCustomer = customers.find((c) => c.id === customerId);
    if (!targetCustomer) return;
    const updatedOrders = targetCustomer.orders.map((o) =>
      o.orderId === orderId ? { ...o, status: newStatus } : o
    );
    await syncUserNestedData(customerId, { orders: updatedOrders });
    loadAdminData();
  };

  const handleUpdateSlotStatus = async (customerId, slotId, newStatus) => {
    const targetCustomer = customers.find((c) => c.id === customerId);
    if (!targetCustomer) return;
    const updatedSlots = targetCustomer.eyeCheckupSlots.map((s) =>
      s.slotId === slotId ? { ...s, status: newStatus } : s
    );
    await syncUserNestedData(customerId, { eyeCheckupSlots: updatedSlots });
    loadAdminData();
  };

  const buildFramePayload = (item, indexOffset = 0) => ({
    id: `f-${Date.now()}-${indexOffset}`,
    name: item.name,
    brand: item.brand || 'LUMIÈRE ATELIER',
    category: item.category,
    shape: item.shape,
    material: item.material || 'Japanese Titanium',
    rimType: 'Full-Rim',
    price: Number(item.price),
    measurements: item.measurements || '54-17-142',
    description: `Studio crafted ${item.material || 'Japanese Titanium'} ${item.shape.toLowerCase()} frame with custom optical lens support.`,
    recommendedFaceShapes: ['Oval', 'Square', 'Round'],
    featured: true,
    variants: [
      {
        variantId: `v-${Date.now()}-${indexOffset}`,
        colorName: item.colorName || 'Studio Edition',
        hexCode: item.hexCode || '#EAB308',
        image: item.image,
        stock: Number(item.stock),
      },
    ],
  });

  // Single image upload from local PC
  const handleSingleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFiles(true);
    try {
      const compressed = await compressImageFile(file);
      setNewFrame((prev) => ({
        ...prev,
        name: prev.name.trim() ? prev.name : formatNameFromFilename(file.name),
        image: compressed,
        imageLabel: file.name,
      }));
      setShowPresets(false);
    } catch (err) {
      alert(err.message || 'Could not load image');
    } finally {
      setUploadingFiles(false);
      e.target.value = '';
    }
  };

  // Multiple images upload from local PC
  const handleMultiFilesChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingFiles(true);
    setPublishNotice('');
    try {
      const items = await Promise.all(
        files.map(async (file, idx) => {
          const compressed = await compressImageFile(file);
          return {
            tempId: `${Date.now()}-${idx}`,
            name: formatNameFromFilename(file.name),
            brand: 'LUMIÈRE ATELIER',
            category: 'Eyeglasses',
            shape: 'Aviator',
            material: 'Japanese Titanium',
            price: 3299,
            stock: 10,
            colorName: 'Studio Edition',
            hexCode: '#EAB308',
            image: compressed,
          };
        })
      );
      setBatchQueue((prev) => [...prev, ...items]);
    } catch (err) {
      alert(err.message || 'Could not process images');
    } finally {
      setUploadingFiles(false);
      e.target.value = '';
    }
  };

  const updateBatchItem = (tempId, field, value) => {
    setBatchQueue((prev) =>
      prev.map((item) => (item.tempId === tempId ? { ...item, [field]: value } : item))
    );
  };

  const removeBatchItem = (tempId) => {
    setBatchQueue((prev) => prev.filter((item) => item.tempId !== tempId));
  };

  const handlePublishBatch = async () => {
    if (batchQueue.length === 0) return;
    let published = 0;
    for (let i = 0; i < batchQueue.length; i++) {
      const item = batchQueue[i];
      if (!item.name.trim()) continue;
      await createFrame(buildFramePayload(item, i));
      published++;
    }
    setBatchQueue([]);
    setPublishNotice(`Published ${published} eyewear models to catalog!`);
    loadAdminData();
  };

  const handleCreateFrame = async (e) => {
    e.preventDefault();
    await createFrame(buildFramePayload(newFrame, 0));
    setNewFrame((prev) => ({ ...prev, name: '' }));
    setPublishNotice('New eyewear model published to catalog!');
    loadAdminData();
  };

  const handleRestock = async (frame) => {
    const updatedVariants = frame.variants.map((v, idx) =>
      idx === 0 ? { ...v, stock: Number(v.stock) + 5 } : v
    );
    await updateFrame(frame.id, { variants: updatedVariants });
    loadAdminData();
  };

  const handleDeleteFrame = async (id) => {
    await deleteFrame(id);
    loadAdminData();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Command Center
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Studio Operations & Inventory
          </h1>
        </div>
        <button
          onClick={loadAdminData}
          className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Sync Live DB
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#121216] p-5">
          <p className="text-xs text-zinc-400">Total Studio Revenue</p>
          <p className="mt-1 font-display text-3xl font-bold text-amber-400">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#121216] p-5">
          <p className="text-xs text-zinc-400">Custom Eyewear Orders</p>
          <p className="mt-1 font-display text-3xl font-bold text-white">{allOrders.length}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#121216] p-5">
          <p className="text-xs text-zinc-400">Eye Checkup Appointments</p>
          <p className="mt-1 font-display text-3xl font-bold text-emerald-400">{allSlots.length}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#121216] p-5">
          <p className="text-xs text-zinc-400">Active Frame Models</p>
          <p className="mt-1 font-display text-3xl font-bold text-white">{frames.length}</p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-4">
        <button
          onClick={() => setActiveTab('bookings')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            activeTab === 'bookings'
              ? 'bg-amber-400 text-black'
              : 'bg-white/5 text-zinc-300 hover:bg-white/10'
          }`}
        >
          <CalendarClock className="h-4 w-4" />
          Eye Checkup Bookings ({allSlots.length})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            activeTab === 'orders'
              ? 'bg-amber-400 text-black'
              : 'bg-white/5 text-zinc-300 hover:bg-white/10'
          }`}
        >
          <Package className="h-4 w-4" />
          Customer Custom Orders ({allOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            activeTab === 'inventory'
              ? 'bg-amber-400 text-black'
              : 'bg-white/5 text-zinc-300 hover:bg-white/10'
          }`}
        >
          <Glasses className="h-4 w-4" />
          Manage Frames & Stock ({frames.length})
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-zinc-400">Syncing records...</div>
      ) : activeTab === 'bookings' ? (
        <div className="mt-6 space-y-4">
          {allSlots.length === 0 ? (
            <p className="text-sm text-zinc-400">No eye checkup appointments booked yet.</p>
          ) : (
            allSlots.map((slot) => (
              <div
                key={slot.slotId}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#121216] p-5 md:flex-row md:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-amber-400/15 px-2 py-0.5 text-xs font-bold text-amber-300">
                      {slot.slotId}
                    </span>
                    <span className="text-sm font-bold text-white">{slot.customerName}</span>
                    <span className="text-xs text-zinc-400">
                      ({slot.customerEmail} • {slot.customerPhone})
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-zinc-200">{slot.serviceType}</p>
                  <p className="mt-1 text-xs text-zinc-400">
                    📅 {slot.date} at {slot.time} • 📍 {slot.branch}
                  </p>
                  {slot.notes && (
                    <p className="mt-1 text-xs italic text-zinc-500">Note: {slot.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={slot.status}
                    onChange={(e) =>
                      handleUpdateSlotStatus(slot.customerId, slot.slotId, e.target.value)
                    }
                    className="rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed - Rx Issued">Completed - Rx Issued</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      ) : activeTab === 'orders' ? (
        <div className="mt-6 space-y-4">
          {allOrders.map((order) => (
            <div
              key={order.orderId}
              className="rounded-2xl border border-white/10 bg-[#121216] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <span className="text-xs font-bold text-amber-400">{order.orderId}</span>
                  <span className="ml-2 text-sm font-bold text-white">{order.customerName}</span>
                  <span className="ml-2 text-xs text-zinc-400">
                    ({order.customerEmail}) • {order.date}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-white">
                    ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleUpdateOrderStatus(order.customerId, order.orderId, e.target.value)
                    }
                    className="rounded-xl border border-white/15 bg-black/60 px-3 py-1.5 text-xs font-semibold text-amber-300 focus:border-amber-400 focus:outline-none"
                  >
                    <option value="Processing in Optical Lab">Processing in Optical Lab</option>
                    <option value="Lens Edging & Coating">Lens Edging & Coating</option>
                    <option value="Dispatched">Dispatched</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {order.items?.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-xl border border-white/5 bg-black/30 p-3"
                  >
                    <img
                      src={item.image}
                      alt={item.frameName}
                      className="h-12 w-16 object-contain"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-white">{item.frameName}</p>
                      <p className="text-zinc-400">
                        {item.variantColor} • {item.lensPackage}
                      </p>
                      {item.prescription && (
                        <p className="mt-0.5 text-emerald-400">
                          Rx: OD {item.prescription.rightEye.sph} / OS {item.prescription.leftEye.sph}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* SINGLE UNIFIED ADD / BULK UPLOAD CARD */}
          <div className="h-fit rounded-2xl border border-white/10 bg-[#121216] p-5 lg:col-span-5">
            {/* Header + Single / Bulk Mode Switcher */}
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
                {uploadMode === 'single' ? (
                  <>
                    <Plus className="h-4 w-4" />
                    Add Eyewear Model
                  </>
                ) : (
                  <>
                    <Layers className="h-4 w-4" />
                    Bulk Upload ({batchQueue.length})
                  </>
                )}
              </h3>

              <div className="inline-flex rounded-lg border border-white/10 bg-black/50 p-0.5">
                <button
                  type="button"
                  onClick={() => setUploadMode('single')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                    uploadMode === 'single'
                      ? 'bg-amber-400 text-black'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Single
                </button>
                <button
                  type="button"
                  onClick={() => setUploadMode('bulk')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                    uploadMode === 'bulk'
                      ? 'bg-amber-400 text-black'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Multiple
                </button>
              </div>
            </div>

            {publishNotice && (
              <div className="mt-3.5 flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-300">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {publishNotice}
                </span>
                <button onClick={() => setPublishNotice('')}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {uploadMode === 'single' ? (
              <form onSubmit={handleCreateFrame} className="mt-4 space-y-3.5">
                {/* Compact Image Picker + Live Preview */}
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 p-2.5">
                  <img
                    src={newFrame.image}
                    alt="Preview"
                    className="h-14 w-20 shrink-0 rounded-lg border border-white/10 bg-black/70 object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-white">{newFrame.imageLabel}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <input
                        ref={singleFileRef}
                        type="file"
                        accept="image/*"
                        onChange={handleSingleFileChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploadingFiles}
                        onClick={() => singleFileRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400/15 px-2.5 py-1 text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/30 transition hover:bg-amber-400 hover:text-black"
                      >
                        <Upload className="h-3 w-3" />
                        {uploadingFiles ? 'Loading...' : 'Upload Photo'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowPresets(!showPresets)}
                        className="text-[11px] font-medium text-zinc-400 underline hover:text-white"
                      >
                        {showPresets ? 'Hide Presets' : 'Use Preset'}
                      </button>
                    </div>
                  </div>
                </div>

                {showPresets && (
                  <select
                    value={ASSET_PRESETS.includes(newFrame.image) ? newFrame.image : ''}
                    onChange={(e) => {
                      if (e.target.value) {
                        setNewFrame({
                          ...newFrame,
                          image: e.target.value,
                          imageLabel: e.target.value.split('/').pop(),
                        });
                      }
                    }}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                  >
                    <option value="" disabled>
                      Select a built-in studio image...
                    </option>
                    {ASSET_PRESETS.map((path) => (
                      <option key={path} value={path}>
                        {path.split('/').pop()}
                      </option>
                    ))}
                  </select>
                )}

                <input
                  type="text"
                  required
                  placeholder="Frame Name (e.g., Solaris Titanium)"
                  value={newFrame.name}
                  onChange={(e) => setNewFrame({ ...newFrame, name: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs text-white"
                />

                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={newFrame.category}
                    onChange={(e) => setNewFrame({ ...newFrame, category: e.target.value })}
                    className="rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                  >
                    <option value="Eyeglasses">Eyeglasses</option>
                    <option value="Sunglasses">Sunglasses</option>
                    <option value="Computer Glasses">Computer Glasses</option>
                    <option value="Polarized Driving">Polarized Driving</option>
                    <option value="Reading & Executive">Reading & Executive</option>
                  </select>
                  <select
                    value={newFrame.shape}
                    onChange={(e) => setNewFrame({ ...newFrame, shape: e.target.value })}
                    className="rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                  >
                    <option value="Aviator">Aviator</option>
                    <option value="Wayfarer">Wayfarer</option>
                    <option value="Round">Round</option>
                    <option value="Cat-Eye">Cat-Eye</option>
                    <option value="Rectangular">Rectangular</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    required
                    placeholder="Price (₹)"
                    value={newFrame.price}
                    onChange={(e) => setNewFrame({ ...newFrame, price: e.target.value })}
                    className="rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Initial Stock"
                    value={newFrame.stock}
                    onChange={(e) => setNewFrame({ ...newFrame, stock: e.target.value })}
                    className="rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-amber-400 py-2.5 text-xs font-bold uppercase tracking-wider text-black hover:bg-amber-300"
                >
                  Publish Frame to Catalog
                </button>
              </form>
            ) : (
              /* BULK MULTI-PRODUCT UPLOAD VIEW */
              <div className="mt-4 space-y-3.5">
                <input
                  ref={multiFileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleMultiFilesChange}
                  className="hidden"
                />

                <button
                  type="button"
                  disabled={uploadingFiles}
                  onClick={() => multiFileRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-amber-400/40 bg-black/30 py-4 text-center transition hover:border-amber-400 hover:bg-amber-400/10"
                >
                  <Upload className="h-5 w-5 text-amber-400" />
                  <span className="text-xs font-bold text-amber-300">
                    {uploadingFiles
                      ? 'Processing Selected Photos...'
                      : 'Select Multiple Frame Images From Computer'}
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    Hold Ctrl or Shift to pick multiple files at once
                  </span>
                </button>

                {batchQueue.length > 0 && (
                  <>
                    <div className="max-h-[360px] space-y-2.5 overflow-y-auto pr-1">
                      {batchQueue.map((item) => (
                        <div
                          key={item.tempId}
                          className="space-y-2 rounded-xl border border-white/10 bg-black/40 p-2.5"
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-10 w-14 shrink-0 rounded-md border border-white/10 bg-black/70 object-contain p-0.5"
                            />
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => updateBatchItem(item.tempId, 'name', e.target.value)}
                              placeholder="Model Name"
                              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 text-xs font-semibold text-white"
                            />
                            <button
                              type="button"
                              onClick={() => removeBatchItem(item.tempId)}
                              className="p-1 text-zinc-400 hover:text-red-400"
                              title="Remove"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-4 gap-1.5">
                            <select
                              value={item.category}
                              onChange={(e) =>
                                updateBatchItem(item.tempId, 'category', e.target.value)
                              }
                              className="rounded-lg border border-white/10 bg-black/50 px-1.5 py-1 text-[11px] text-white"
                            >
                              <option value="Eyeglasses">Eyeglasses</option>
                              <option value="Sunglasses">Sunglasses</option>
                              <option value="Computer Glasses">Computer</option>
                              <option value="Polarized Driving">Polarized</option>
                              <option value="Reading & Executive">Reading</option>
                            </select>

                            <select
                              value={item.shape}
                              onChange={(e) =>
                                updateBatchItem(item.tempId, 'shape', e.target.value)
                              }
                              className="rounded-lg border border-white/10 bg-black/50 px-1.5 py-1 text-[11px] text-white"
                            >
                              <option value="Aviator">Aviator</option>
                              <option value="Wayfarer">Wayfarer</option>
                              <option value="Round">Round</option>
                              <option value="Cat-Eye">Cat-Eye</option>
                              <option value="Rectangular">Rect</option>
                            </select>

                            <input
                              type="number"
                              value={item.price}
                              onChange={(e) =>
                                updateBatchItem(item.tempId, 'price', e.target.value)
                              }
                              placeholder="₹ Price"
                              className="rounded-lg border border-white/10 bg-black/50 px-2 py-1 text-[11px] text-white"
                            />

                            <input
                              type="number"
                              value={item.stock}
                              onChange={(e) =>
                                updateBatchItem(item.tempId, 'stock', e.target.value)
                              }
                              placeholder="Stock"
                              className="rounded-lg border border-white/10 bg-black/50 px-2 py-1 text-[11px] text-white"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setBatchQueue([])}
                        className="rounded-xl border border-white/10 px-3 py-2.5 text-xs font-semibold text-zinc-400 hover:text-white"
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        onClick={handlePublishBatch}
                        className="flex-1 rounded-xl bg-amber-400 py-2.5 text-xs font-bold uppercase tracking-wider text-black hover:bg-amber-300"
                      >
                        Publish All {batchQueue.length} Models
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Existing Inventory Search & List */}
          <div className="space-y-3 lg:col-span-7">
            <input
              type="text"
              value={invSearch}
              onChange={(e) => setInvSearch(e.target.value)}
              placeholder="Search inventory by frame name or category (showing top 25 matches)..."
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
            />
            {frames
              .filter(
                (fr) =>
                  fr.name.toLowerCase().includes(invSearch.toLowerCase()) ||
                  fr.category.toLowerCase().includes(invSearch.toLowerCase())
              )
              .slice(0, 25)
              .map((frame) => {
                const stock = frame.variants.reduce((s, v) => s + Number(v.stock || 0), 0);
                return (
                  <div
                    key={frame.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#121216] p-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={frame.variants[0]?.image}
                        alt={frame.name}
                        className="h-12 w-20 rounded-lg bg-black/50 object-contain p-1.5"
                      />
                      <div>
                        <p className="text-sm font-bold text-white">{frame.name}</p>
                        <p className="text-xs text-zinc-400">
                          {frame.category} • ₹{frame.price} • Stock: {stock} units
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRestock(frame)}
                        className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        +5 Stock
                      </button>
                      <button
                        onClick={() => handleDeleteFrame(frame.id)}
                        className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:border-red-500/40 hover:text-red-400"
                        title="Delete Frame"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}