import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles } from 'lucide-react';

export default function FrameCard({ frame, recommendedShape }) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const currentVariant = frame.variants[selectedVariantIdx] || frame.variants[0];
  const totalStock = frame.variants.reduce((sum, v) => sum + Number(v.stock || 0), 0);

  const isFaceMatch =
    recommendedShape && frame.recommendedFaceShapes?.includes(recommendedShape);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121216] transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/40 hover:shadow-2xl hover:shadow-amber-500/10">
      <div className="flex items-center justify-between px-4 pt-4">
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
          {frame.category}
        </span>
        {isFaceMatch ? (
          <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-500/40">
            <Sparkles className="h-3 w-3" />
            {recommendedShape} Face Match
          </span>
        ) : (
          <span className="text-[11px] font-medium text-zinc-500">{frame.shape}</span>
        )}
      </div>

      <Link
        to={`/frame/${frame.id}`}
        className="relative my-3 flex h-48 items-center justify-center overflow-hidden px-4"
      >
        <div className="pointer-events-none absolute inset-x-10 h-20 rounded-full bg-amber-400/5 blur-2xl transition-opacity group-hover:opacity-100" />
        <img
          src={currentVariant?.image}
          alt={frame.name}
          className="h-44 w-full rounded-xl object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between border-t border-white/5 bg-white/[0.015] p-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400/90">
            {frame.brand}
          </p>
          <Link
            to={`/frame/${frame.id}`}
            className="mt-1 block text-base font-bold text-white transition group-hover:text-amber-300"
          >
            {frame.name}
          </Link>
          <p className="mt-0.5 text-xs text-zinc-400">
            {frame.material} • {frame.measurements}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            {frame.variants.map((variant, idx) => (
              <button
                key={variant.variantId}
                type="button"
                onClick={() => setSelectedVariantIdx(idx)}
                title={variant.colorName}
                style={{ backgroundColor: variant.hexCode }}
                className={`h-5 w-5 rounded-full border transition-transform ${
                  selectedVariantIdx === idx
                    ? 'scale-125 border-white ring-2 ring-amber-400'
                    : 'border-white/30 opacity-75 hover:opacity-100'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-base font-bold text-white">
                ₹{frame.price.toLocaleString('en-IN')}
              </span>
              {totalStock <= 5 && (
                <span className="block text-[10px] font-semibold text-rose-400">
                  Only {totalStock} left
                </span>
              )}
            </div>
            <Link
              to={`/frame/${frame.id}`}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-black transition hover:bg-amber-300"
              title="Customize Lens & Order"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
