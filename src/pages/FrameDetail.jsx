import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Shield,
  ShoppingBag,
  Sparkles,
  Ruler,
  Eye,
} from 'lucide-react';
import { fetchFrameById, fetchLensPackages } from '../api/eyewearApi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function FrameDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user, isAdmin } = useAuth();

  const [frame, setFrame] = useState(null);
  const [lensPackages, setLensPackages] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedLens, setSelectedLens] = useState(null);

  const [includeRx, setIncludeRx] = useState(false);
  const [rx, setRx] = useState({
    rightEye: { sph: '-1.00', cyl: '-0.25', axis: '90' },
    leftEye: { sph: '-1.25', cyl: '-0.50', axis: '85' },
    pd: '63',
  });

  useEffect(() => {
    Promise.all([fetchFrameById(id), fetchLensPackages()]).then(([frameData, lenses]) => {
      setFrame(frameData);
      setSelectedVariant(frameData.variants[0]);
      setLensPackages(lenses);
      setSelectedLens(lenses[1] || lenses[0]);
    });
  }, [id]);

  useEffect(() => {
    if (user?.savedPrescriptions?.length > 0) {
      const saved = user.savedPrescriptions[0];
      setRx({
        rightEye: { ...saved.rightEye },
        leftEye: { ...saved.leftEye },
        pd: saved.pd || '63',
      });
    }
  }, [user]);

  if (!frame || !selectedVariant || !selectedLens) {
    return <div className="py-24 text-center text-sm text-zinc-400">Loading optical configurator...</div>;
  }

  const totalPrice = Number(frame.price) + Number(selectedLens.price);

  const handleAddToCart = () => {
    if (isAdmin) {
      alert('Admins cannot place customer orders. Please sign in with a Customer account.');
      return;
    }
    addToCart({
      frameId: frame.id,
      frameName: frame.name,
      brand: frame.brand,
      variantId: selectedVariant.variantId,
      variantColor: selectedVariant.colorName,
      image: selectedVariant.image,
      lensPackageId: selectedLens.id,
      lensPackage: selectedLens.name,
      coating: selectedLens.coating,
      prescription: includeRx ? rx : null,
      framePrice: frame.price,
      lensPrice: selectedLens.price,
      totalPrice,
    });
    navigate('/cart');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate('/catalog')}
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-amber-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Catalog
      </button>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="sticky top-24 rounded-3xl border border-white/10 bg-[#121216] p-8">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
                {frame.brand}
              </span>
              <span className="text-xs font-medium text-zinc-400">
                In Stock: {selectedVariant.stock} units
              </span>
            </div>

            <div className="my-10 flex h-64 items-center justify-center">
              <img
                src={selectedVariant.image}
                alt={frame.name}
                className="h-64 w-full rounded-2xl object-cover shadow-2xl ring-1 ring-white/10 transition-all duration-500 hover:scale-105"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-zinc-400">
                Frame Finish: <span className="text-white">{selectedVariant.colorName}</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {frame.variants.map((variant) => {
                  const active = variant.variantId === selectedVariant.variantId;
                  return (
                    <button
                      key={variant.variantId}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-amber-400 bg-amber-400/10 text-white'
                          : 'border-white/10 bg-white/5 text-zinc-400 hover:border-white/25'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-white/30"
                        style={{ backgroundColor: variant.hexCode }}
                      />
                      {variant.colorName}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-xs">
              <div className="rounded-xl bg-black/40 p-3">
                <span className="flex items-center gap-1 text-zinc-500">
                  <Ruler className="h-3.5 w-3.5 text-amber-400" />
                  Dimensions
                </span>
                <p className="mt-1 font-bold text-white">{frame.measurements} mm</p>
              </div>
              <div className="rounded-xl bg-black/40 p-3">
                <span className="text-zinc-500">Material</span>
                <p className="mt-1 font-bold text-white">{frame.material}</p>
              </div>
              <div className="rounded-xl bg-black/40 p-3">
                <span className="text-zinc-500">Best Face Fit</span>
                <p className="mt-1 font-bold text-white">
                  {frame.recommendedFaceShapes?.join(', ')}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">{frame.name}</h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">{frame.description}</p>

          <div className="mt-8">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-amber-400">
              <Sparkles className="h-4 w-4" />
              Step 1 — Choose Optical Lens Package
            </h2>
            <div className="mt-3 space-y-2.5">
              {lensPackages.map((lens) => {
                const active = selectedLens.id === lens.id;
                return (
                  <button
                    key={lens.id}
                    type="button"
                    onClick={() => setSelectedLens(lens)}
                    className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'border-amber-400 bg-amber-400/10'
                        : 'border-white/10 bg-[#121216] hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{lens.name}</span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                          {lens.tag}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">{lens.coating}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-white">
                        {lens.price === 0 ? 'Included' : `+₹${lens.price}`}
                      </span>
                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          active
                            ? 'border-amber-400 bg-amber-400 text-black'
                            : 'border-white/25'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-white/10 bg-[#121216] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-amber-400" />
                <span className="text-sm font-bold text-white">
                  Step 2 — Add Eye Power Prescription (Optional)
                </span>
              </div>
              <input
                type="checkbox"
                checked={includeRx}
                onChange={(e) => setIncludeRx(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
            </div>

            {includeRx && (
              <div className="mt-4 space-y-3 border-t border-white/10 pt-4 text-xs">
                <div className="grid grid-cols-4 gap-2 font-semibold text-zinc-400">
                  <span>Eye</span>
                  <span>SPH (Sphere)</span>
                  <span>CYL (Cylinder)</span>
                  <span>Axis (1-180)</span>
                </div>
                {['rightEye', 'leftEye'].map((eyeKey) => (
                  <div key={eyeKey} className="grid grid-cols-4 items-center gap-2">
                    <span className="font-bold text-white">
                      {eyeKey === 'rightEye' ? 'Right (OD)' : 'Left (OS)'}
                    </span>
                    {['sph', 'cyl', 'axis'].map((field) => (
                      <input
                        key={field}
                        type="text"
                        value={rx[eyeKey][field]}
                        onChange={(e) =>
                          setRx((prev) => ({
                            ...prev,
                            [eyeKey]: { ...prev[eyeKey], [field]: e.target.value },
                          }))
                        }
                        className="rounded-lg border border-white/10 bg-black/50 px-2.5 py-2 text-white focus:border-amber-400 focus:outline-none"
                      />
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-400/10 to-transparent p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-400">Configured Studio Total</p>
                <p className="font-display text-3xl font-bold text-white">
                  ₹{totalPrice.toLocaleString('en-IN')}
                </p>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={selectedVariant.stock <= 0}
                className="flex items-center gap-2 rounded-2xl bg-amber-400 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-black shadow-lg shadow-amber-400/25 transition hover:bg-amber-300 disabled:opacity-40"
              >
                <ShoppingBag className="h-4 w-4" />
                {selectedVariant.stock > 0 ? 'Add Custom Eyewear' : 'Out of Stock'}
              </button>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-zinc-400">
              <Shield className="h-3.5 w-3.5 text-emerald-400" />
              Includes hard studio case, microfiber cloth & 1-year anti-scratch coating warranty.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
