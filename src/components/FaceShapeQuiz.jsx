import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Sparkles, CheckCircle2 } from 'lucide-react';

const FACE_SHAPES = [
  {
    name: 'Oval',
    desc: 'Balanced proportions with gently rounded jawline.',
    bestFor: 'Aviators, Wayfarers & Cat-Eye frames',
  },
  {
    name: 'Round',
    desc: 'Soft curves with equal width and length.',
    bestFor: 'Angular Rectangular & Wayfarer frames',
  },
  {
    name: 'Square',
    desc: 'Strong jawline and broad forehead.',
    bestFor: 'Round Titanium & Curved Aviator frames',
  },
  {
    name: 'Heart',
    desc: 'Wider brow narrowing down to a delicate chin.',
    bestFor: 'Light-rimmed Aviators & Wayfarers',
  },
  {
    name: 'Diamond',
    desc: 'High cheekbones with a narrow forehead and chin.',
    bestFor: 'Cat-Eye & Minimalist Round frames',
  },
];

export default function FaceShapeQuiz({ isOpen, onClose, onSelectShape }) {
  const [selected, setSelected] = useState('Oval');
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleApply = () => {
    onSelectShape(selected);
    onClose();
    navigate('/catalog');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-xl rounded-3xl border border-white/15 bg-[#121216] p-6 shadow-2xl sm:p-8">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-zinc-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400">
          <Sparkles className="h-4 w-4" />
          Optical Stylist Match
        </div>
        <h2 className="mt-1 font-display text-3xl font-bold text-white">
          Select Your Face Geometry
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          We will highlight frames engineered to balance your facial proportions.
        </p>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {FACE_SHAPES.map((shape) => {
            const active = selected === shape.name;
            return (
              <button
                key={shape.name}
                type="button"
                onClick={() => setSelected(shape.name)}
                className={`flex flex-col rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-amber-400 bg-amber-400/10'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{shape.name} Face</span>
                  {active && <CheckCircle2 className="h-4 w-4 text-amber-400" />}
                </div>
                <p className="mt-1 text-xs text-zinc-400">{shape.desc}</p>
                <p className="mt-2 text-[11px] font-medium text-amber-300">{shape.bestFor}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            onClick={() => {
              onSelectShape('');
              onClose();
            }}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-white/5"
          >
            Clear Filter
          </button>
          <button
            onClick={handleApply}
            className="rounded-xl bg-amber-400 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-black shadow-lg shadow-amber-400/20 hover:bg-amber-300"
          >
            Show Matching Frames
          </button>
        </div>
      </div>
    </div>
  );
}
