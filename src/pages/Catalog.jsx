import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchFrames } from '../api/eyewearApi';
import FrameCard from '../components/FrameCard';

const CATEGORIES = [
  'All',
  'Eyeglasses',
  'Computer Glasses',
  'Reading & Executive',
  'Sunglasses',
  'Polarized Driving',
];
const SHAPES = ['All', 'Aviator', 'Wayfarer', 'Round', 'Cat-Eye', 'Rectangular', 'Hexagonal', 'Clubmaster', 'Rimless'];
const PAGE_SIZE = 12;

export default function Catalog({ recommendedShape, onClearRecommendedShape, onOpenQuiz }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [frames, setFrames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [shape, setShape] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [maxPrice, setMaxPrice] = useState(6000);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setCategory(paramCat);
      setPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    fetchFrames()
      .then((data) => {
        setFrames(data);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredFrames = useMemo(() => {
    const filtered = frames.filter((f) => {
      const q = search.toLowerCase();
      const matchesSearch =
        f.name.toLowerCase().includes(q) ||
        f.brand.toLowerCase().includes(q) ||
        f.material.toLowerCase().includes(q) ||
        f.shape.toLowerCase().includes(q);
      const matchesCategory = category === 'All' || f.category === category;
      const matchesShape = shape === 'All' || f.shape === shape;
      const matchesPrice = Number(f.price) <= maxPrice;
      const matchesFace =
        !recommendedShape || f.recommendedFaceShapes?.includes(recommendedShape);

      return matchesSearch && matchesCategory && matchesShape && matchesPrice && matchesFace;
    });

    if (sortBy === 'price-asc') return [...filtered].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...filtered].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...filtered].sort((a, b) => (b.rating || 4.8) - (a.rating || 4.8));
    return filtered;
  }, [frames, search, category, shape, maxPrice, recommendedShape, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredFrames.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedFrames = filteredFrames.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleCategoryClick = (cat) => {
    setCategory(cat);
    setPage(1);
    if (cat === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: cat });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
            Focal Studio
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
            Eyewear Frames & Luxury Sunglasses
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {recommendedShape ? (
            <div className="flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Matched for {recommendedShape} Face
              <button onClick={onClearRecommendedShape} className="hover:text-white">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenQuiz}
              className="flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-400/20"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Filter by Face Shape
            </button>
          )}
        </div>
      </div>

      {/* Category Pills */}
      <div className="mt-5 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryClick(cat)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              category === cat
                ? 'bg-amber-400 text-black shadow-md shadow-amber-400/20'
                : 'border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search + Shape + Sort + Price Bar */}
      <div className="mt-4 grid gap-4 rounded-2xl border border-white/10 bg-[#121216] p-4 lg:grid-cols-12">
        <div className="relative lg:col-span-4">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search 300+ models (titanium, aviator, rimless)..."
            className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2 lg:col-span-3">
          <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
          <select
            value={shape}
            onChange={(e) => {
              setShape(e.target.value);
              setPage(1);
            }}
            className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none"
          >
            {SHAPES.map((s) => (
              <option key={s} value={s} className="bg-[#121216]">
                {s === 'All' ? 'All Frame Shapes' : s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2 lg:col-span-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none"
          >
            <option value="featured" className="bg-[#121216]">Sort: Featured</option>
            <option value="price-asc" className="bg-[#121216]">Price: Low to High</option>
            <option value="price-desc" className="bg-[#121216]">Price: High to Low</option>
            <option value="rating" className="bg-[#121216]">Top Rated</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/40 px-3 py-2 lg:col-span-3">
          <span className="text-[11px] font-semibold text-zinc-400">Max ₹{maxPrice}</span>
          <input
            type="range"
            min="2200"
            max="6000"
            step="200"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(Number(e.target.value));
              setPage(1);
            }}
            className="w-28 accent-amber-400"
          />
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="py-20 text-center text-sm text-zinc-400">
          Loading 300+ studio frames from database...
        </div>
      ) : error ? (
        <div className="mt-8 rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm text-red-300">
          {error}. Make sure <code className="font-mono">npm run server</code> is running on port 5000.
        </div>
      ) : paginatedFrames.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#121216] p-12 text-center">
          <p className="text-base font-semibold text-white">No frames match your active filters.</p>
          <button
            onClick={() => {
              setSearch('');
              handleCategoryClick('All');
              setShape('All');
              setMaxPrice(6000);
              onClearRecommendedShape();
            }}
            className="mt-4 rounded-xl bg-amber-400 px-5 py-2 text-xs font-bold text-black"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedFrames.map((frame) => (
              <FrameCard
                key={frame.id}
                frame={frame}
                recommendedShape={recommendedShape}
              />
            ))}
          </div>

          {/* Pagination Controls */}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <p className="text-xs text-zinc-400">
              Showing <span className="font-bold text-white">{(safePage - 1) * PAGE_SIZE + 1}</span>–
              <span className="font-bold text-white">
                {Math.min(safePage * PAGE_SIZE, filteredFrames.length)}
              </span>{' '}
              of <span className="font-bold text-amber-400">{filteredFrames.length}</span> results
            </p>
            <div className="flex items-center gap-2">
              <button
                disabled={safePage <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-amber-400/50 disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <span className="rounded-xl bg-amber-400/15 px-4 py-2 text-xs font-bold text-amber-300">
                Page {safePage} / {totalPages}
              </span>
              <button
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-amber-400/50 disabled:opacity-35"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
