import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarClock, MapPin, Stethoscope, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchAllUsers } from '../api/eyewearApi';

const TIME_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '12:30 PM',
  '03:00 PM',
  '04:30 PM',
  '06:00 PM',
];

const BRANCHES = [
  'Jubilee Hills Flagship Studio',
  'Hitech City Optical Lounge',
  'Banjara Hills Couture Atelier',
];

const SERVICES = [
  'Comprehensive Digital Refraction & Retinal Scan (Free with Frame)',
  'Computer Vision & Blue-Light Strain Assessment',
  'Contact Lens Fitting & Corneal Topography',
];

export default function BookCheckup() {
  const { user, isAdmin, updateCurrentUserNested } = useAuth();
  const navigate = useNavigate();

  const [date, setDate] = useState('2026-12-15');
  const [time, setTime] = useState('11:00 AM');
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [serviceType, setServiceType] = useState(SERVICES[0]);
  const [notes, setNotes] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchAllUsers()
      .then((users) => {
        const all = users.flatMap((u) => u.eyeCheckupSlots || []);
        setBookedSlots(all);
      })
      .catch(() => {});
  }, [successMsg]);

  const isSlotTaken = (slotTime) =>
    bookedSlots.some(
      (s) =>
        s.date === date &&
        s.time === slotTime &&
        s.branch === branch &&
        s.status !== 'Cancelled'
    );

  const handleBookSlot = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (isAdmin) {
      alert('Admin accounts manage appointments. Please log in as a Customer to book a slot.');
      return;
    }
    if (isSlotTaken(time)) {
      alert('This slot was just reserved. Please pick another time.');
      return;
    }

    setSubmitting(true);
    try {
      const newSlot = {
        slotId: `SLOT-${Math.floor(100 + Math.random() * 900)}`,
        date,
        time,
        branch,
        serviceType,
        optometrist: 'Dr. Ananya Rao, M.Optom',
        notes: notes.trim() || 'Routine checkup',
        status: 'Confirmed',
      };

      const updatedSlots = [...(user.eyeCheckupSlots || []), newSlot];
      await updateCurrentUserNested({ eyeCheckupSlots: updatedSlots });
      setSuccessMsg(`Appointment ${newSlot.slotId} confirmed for ${date} at ${time}!`);
      setNotes('');
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
          <Stethoscope className="h-3.5 w-3.5" />
          Vision Lab
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
          Book Your Precision Eye Checkup
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-zinc-400">
          Book a private 20-minute vision session with our master optometrists. Your appointment details and digital prescription sync automatically to your personal studio profile.
        </p>
      </div>

      {successMsg && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-4 text-sm text-emerald-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
          <button
            onClick={() => navigate('/profile')}
            className="rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-bold text-black"
          >
            View My Appointments
          </button>
        </div>
      )}

      <form
        onSubmit={handleBookSlot}
        className="mt-8 grid gap-8 rounded-3xl border border-white/10 bg-[#121216] p-6 sm:p-8 lg:grid-cols-12"
      >
        <div className="space-y-5 lg:col-span-7">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              Select Studio Location
            </label>
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-amber-400 focus:outline-none"
            >
              {BRANCHES.map((b) => (
                <option key={b} value={b} className="bg-[#121216]">
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Diagnostic Service
            </label>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-amber-400 focus:outline-none"
            >
              {SERVICES.map((s) => (
                <option key={s} value={s} className="bg-[#121216]">
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
                <CalendarClock className="h-3.5 w-3.5 text-amber-400" />
                Preferred Date
              </label>
              <input
                type="date"
                value={date}
                min="2026-12-08"
                onChange={(e) => setDate(e.target.value)}
                required
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Symptoms / Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Night driving glare"
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-black/40 p-5 lg:col-span-5">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Clock className="h-3.5 w-3.5" />
              Available Time Slots ({date})
            </label>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {TIME_SLOTS.map((slot) => {
                const taken = isSlotTaken(slot);
                const selected = time === slot && !taken;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={taken}
                    onClick={() => setTime(slot)}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                      taken
                        ? 'cursor-not-allowed border-white/5 bg-white/[0.02] text-zinc-600 line-through'
                        : selected
                        ? 'border-amber-400 bg-amber-400 text-black'
                        : 'border-white/10 bg-white/5 text-zinc-200 hover:border-amber-400/50'
                    }`}
                  >
                    {slot} {taken ? '(Booked)' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-4">
            <p className="text-xs text-zinc-400">
              Booking as:{' '}
              <span className="font-semibold text-white">
                {user ? `${user.name} (${user.email})` : 'Guest (Sign in required)'}
              </span>
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="mt-3 w-full rounded-xl bg-amber-400 py-3 text-xs font-bold uppercase tracking-wider text-black shadow-lg shadow-amber-400/20 transition hover:bg-amber-300"
            >
              {user ? (submitting ? 'Reserving Slot...' : 'Confirm Eye Checkup Slot') : 'Sign In to Reserve Slot'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
