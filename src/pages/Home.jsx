import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Sparkles,
  Glasses,
  Sun,
  Monitor,
  BookOpen,
  ShieldCheck,
  Eye,
  Layers,
  Award,
} from 'lucide-react';
import Hero3DGlasses from '../components/Hero3DGlasses';
import FrameCard from '../components/FrameCard';
import { fetchFrames } from '../api/eyewearApi';

const CATEGORY_CARDS = [
  {
    name: 'Eyeglasses',
    subtitle: 'Architectural Titanium & Acetate',
    image: '/images/frames/wayfarer-black.jpg',
    icon: Glasses,
    accent: 'from-amber-500/25 to-transparent',
  },
  {
    name: 'Sunglasses',
    subtitle: 'UV400 Couture & Aviators',
    image: '/images/frames/aviator-gold.jpg',
    icon: Sun,
    accent: 'from-emerald-500/25 to-transparent',
  },
  {
    name: 'Computer Glasses',
    subtitle: '420nm Zero-Fatigue Blue-Cut',
    image: '/images/frames/rect-cyber.jpg',
    icon: Monitor,
    accent: 'from-cyan-500/25 to-transparent',
  },
  {
    name: 'Polarized Driving',
    subtitle: 'Zero-Glare Road Clarity',
    image: '/images/frames/aviator-obsidian.jpg',
    icon: ShieldCheck,
    accent: 'from-orange-500/25 to-transparent',
  },
  {
    name: 'Reading & Executive',
    subtitle: 'Ultra-Light Rimless & Beta-Ti',
    image: '/images/frames/round-titanium.jpg',
    icon: BookOpen,
    accent: 'from-indigo-500/25 to-transparent',
  },
];

export default function Home({ onOpenQuiz, recommendedShape }) {
  const [allFrames, setAllFrames] = useState([]);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    fetchFrames()
      .then((data) => setAllFrames(data))
      .catch(() => setAllFrames([]));

    const handleScroll = () => {
      const total = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(100, (window.scrollY / total) * 100));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const featuredFrames = allFrames.filter((f) => f.featured).slice(0, 6);
  const opticalCount = allFrames.filter((f) => f.typeGroup === 'Optical Frames').length || 200;
  const sunCount = allFrames.filter((f) => f.typeGroup === 'Sunglasses').length || 100;

  return (
    <div className="relative overflow-x-clip">
      {/* Top Gold Scroll Progress Bar */}
      <div className="fixed left-0 top-0 z-[60] h-[2.5px] w-full bg-transparent">
        <div
          style={{ width: `${scrollProgress}%` }}
          className="h-full bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 transition-all duration-100"
        />
      </div>

      {/* HERO SECTION WITH REAL-TIME 3D OPTICAL SPEC & QUOTATION ENGINE */}
      <section className="relative mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pt-14">
        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-amber-500/10 blur-[120px]" />
        <div className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-sky-500/10 blur-[120px]" />

        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              3D Optical Atelier 
            </div>

            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-[64px]">
              Designed to Inspire.{' '}
              <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-500 bg-clip-text text-transparent">
                Engineered to Fit.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Every detail matters when clarity is on the line. Inspect curved optical lenses, compare real-time frame and prescription quotations with zero hidden lab fees, and reserve a complimentary 20-minute optometrist consultation in Hyderabad
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/catalog"
                className="group flex items-center gap-2 rounded-full bg-amber-400 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-black shadow-xl shadow-amber-400/20 transition hover:bg-amber-300"
              >
                Explore 300+ Collection
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/book-checkup"
                className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur transition hover:border-amber-400/50 hover:bg-white/10"
              >
                <CalendarCheck className="h-4 w-4 text-amber-400" />
                Book Eye Checkup
              </Link>
            </div>

            {/* Live Catalog Metrics */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <p className="font-display text-3xl font-bold text-white">{opticalCount}+</p>
                <p className="text-xs text-zinc-400">Optical Frames</p>
              </div>
              <div>
                <p className="font-display text-3xl font-bold text-amber-400">{sunCount}+</p>
                <p className="text-xs text-zinc-400">Luxury Sunglasses</p>
              </div>
              <div>
                <p className="font-display text-3xl font-bold text-white">420nm</p>
                <p className="text-xs text-zinc-400">Digital Blue-Cut</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Hero3DGlasses />
          </div>
        </div>
      </section>

      {/* ANIMATED LUXURY SPEC MARQUEE */}
      <div className="overflow-hidden border-y border-white/10 bg-[#0D0D12] py-3.5">
        <div className="flex w-[200%] animate-marquee items-center gap-12 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.25em] text-zinc-400">
          {[...Array(2)].map((_, idx) => (
            <div key={idx} className="flex items-center gap-12">
              <span className="text-amber-400">✦ Japanese Aerospace Titanium</span>
              <span>✦ Hand-Cured Mazzucchelli Acetate</span>
              <span className="text-sky-400">✦ 1.67 Ultra-Thin Prescription Optics</span>
              <span>✦ In-Studio Digital Retinal Checkups</span>
              <span className="text-emerald-400">✦ UV400 Polarized Driving Lenses</span>
            </div>
          ))}
        </div>
      </div>

      {/* SHOP BY CATEGORY (LIVE COUNTS FROM 300-ITEM DB) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-400">
              Curated Departments
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-white sm:text-5xl">
              Explore By Category
            </h2>
          </div>
          <button
            onClick={onOpenQuiz}
            className="flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-5 py-2.5 text-xs font-bold text-amber-300 transition hover:bg-amber-400/20"
          >
            <Sparkles className="h-4 w-4" />
            Match My Face Shape
          </button>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            const count = allFrames.filter((f) => f.category === cat.name).length;
            return (
              <Link
                key={cat.name}
                to={`/catalog?category=${encodeURIComponent(cat.name)}`}
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#111116] transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/50 hover:shadow-2xl hover:shadow-amber-500/10"
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${cat.accent} via-black/30 to-transparent`} />
                  <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-bold text-amber-300 backdrop-blur">
                    {count} Models
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center gap-2 text-amber-400">
                      <Icon className="h-4 w-4" />
                      <h3 className="text-sm font-bold text-white group-hover:text-amber-300">
                        {cat.name}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">{cat.subtitle}</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-amber-400">
                    Browse Collection
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* SIGNATURE FEATURED COLLECTION */}
      <section className="border-y border-white/10 bg-[#0B0B0F] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-400">
                Atelier Spotlight
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold text-white sm:text-5xl">
                Signature Studio Editions
              </h2>
            </div>
            <Link
              to="/catalog"
              className="flex items-center gap-1.5 text-sm font-semibold text-amber-400 hover:text-amber-300"
            >
              View All {allFrames.length || 300} Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredFrames.map((frame) => (
              <FrameCard
                key={frame.id}
                frame={frame}
                recommendedShape={recommendedShape}
              />
            ))}
          </div>
        </div>
      </section>

      {/* OPTICAL LAB CRAFT & EYE CHECKUP BANNER */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#14141A] to-[#0E0E12] p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-400">
              <Layers className="h-6 w-6" />
            </div>
            <h3 className="mt-5 font-display text-2xl font-bold text-white">
              Custom Prescription Lab
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Every frame can be fitted with Zero-Power Blue-Cut, 1.67 Ultra-Thin Single Vision,
              Transitions Gen-S, or HD Polarized lenses calibrated to your exact SPH/CYL/Axis.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#14141A] to-[#0E0E12] p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-400">
              <Eye className="h-6 w-6" />
            </div>
            <h3 className="mt-5 font-display text-2xl font-bold text-white">
              Private Eye Checkup Slots
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Reserve a dedicated slot with our certified optometrists. Live slot availability
              prevents conflicts and syncs your appointment directly to your account.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#14141A] to-[#0E0E12] p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-400">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="mt-5 font-display text-2xl font-bold text-white">
              1-Year Optical Warranty
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              All 300+ frames include a sculpted studio hard case, anti-static microfiber cloth,
              and complimentary hinge & nose-pad adjustments at any flagship lounge.
            </p>
          </div>
        </div>

        {/* High-Conversion Eye Exam CTA */}
        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-[2rem] border border-amber-400/30 bg-gradient-to-r from-amber-500/15 via-[#15151C] to-[#0E0E13] p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
              Complimentary With Any Frame Order
            </span>
            <h3 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
              Ready for Your Digital Retinal & Power Checkup?
            </h3>
            <p className="mt-2 max-w-xl text-sm text-zinc-300">
              Book a 20-minute private studio exam at Jubilee Hills, Hitech City, or Banjara Hills.
            </p>
          </div>
          <Link
            to="/book-checkup"
            className="shrink-0 rounded-full bg-amber-400 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-black shadow-xl shadow-amber-400/20 transition hover:bg-amber-300"
          >
            Reserve Slot Now
          </Link>
        </div>
      </section>
    </div>
  );
}