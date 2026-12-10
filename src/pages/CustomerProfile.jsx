import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Package,
  CalendarClock,
  Eye,
  Plus,
  MapPin,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function CustomerProfile() {
  const { user, isAdmin } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (isAdmin) return <Navigate to="/admin" replace />;

  const orders = user.orders || [];
  const slots = user.eyeCheckupSlots || [];
  const prescriptions = user.savedPrescriptions || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-white/10 bg-gradient-to-r from-[#16161C] to-[#111115] p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="rounded-full bg-amber-400/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            Verified Member 
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white">
            Welcome back, {user.name}
          </h1>
          <p className="text-xs text-zinc-400">
            {user.email} • {user.phone}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/book-checkup"
            className="flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-2.5 text-xs font-bold text-amber-300 hover:bg-amber-400/20"
          >
            <Plus className="h-4 w-4" />
            Book Eye Slot
          </Link>
          <Link
            to="/catalog"
            className="rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-black hover:bg-amber-300"
          >
            Order New Frame
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <CalendarClock className="h-5 w-5 text-amber-400" />
            My Eye Checkup Appointments ({slots.length})
          </h2>

          <div className="mt-4 space-y-3.5">
            {slots.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#121216] p-6 text-xs text-zinc-400">
                No eye checkup appointments booked yet.
              </div>
            ) : (
              slots.map((slot) => (
                <div
                  key={slot.slotId}
                  className="rounded-2xl border border-white/10 bg-[#121216] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-400">{slot.slotId}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      {slot.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-bold text-white">{slot.serviceType}</p>
                  <div className="mt-2 space-y-1 text-xs text-zinc-400">
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-amber-400" />
                      {slot.date} at {slot.time}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-amber-400" />
                      {slot.branch}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          <h2 className="mt-8 flex items-center gap-2 text-base font-bold text-white">
            <Eye className="h-5 w-5 text-sky-400" />
            Saved Optical Prescriptions ({prescriptions.length})
          </h2>
          <div className="mt-3 space-y-3">
            {prescriptions.map((rx) => (
              <div
                key={rx.id}
                className="rounded-2xl border border-white/10 bg-[#121216] p-4 text-xs"
              >
                <p className="font-bold text-white">{rx.label}</p>
                <div className="mt-2 grid grid-cols-2 gap-2 rounded-xl bg-black/40 p-2.5 text-zinc-300">
                  <div>
                    <span className="text-zinc-500">Right (OD):</span> SPH {rx.rightEye.sph}, CYL{' '}
                    {rx.rightEye.cyl}
                  </div>
                  <div>
                    <span className="text-zinc-500">Left (OS):</span> SPH {rx.leftEye.sph}, CYL{' '}
                    {rx.leftEye.cyl}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Package className="h-5 w-5 text-amber-400" />
            My Custom Frame & Lens Orders ({orders.length})
          </h2>

          <div className="mt-4 space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#121216] p-6 text-xs text-zinc-400">
                You haven&apos;t ordered any eyewear yet.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.orderId}
                  className="rounded-2xl border border-white/10 bg-[#121216] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <span className="text-xs font-bold text-amber-400">{order.orderId}</span>
                      <span className="ml-2 text-xs text-zinc-400">• Ordered {order.date}</span>
                    </div>
                    <span className="rounded-full bg-amber-400/15 px-3 py-1 text-[11px] font-bold text-amber-300">
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-3">
                    {order.items?.map((item, i) => (
                      <div key={i} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.frameName}
                            className="h-12 w-16 rounded-lg bg-black/50 object-contain p-1.5"
                          />
                          <div>
                            <p className="text-sm font-bold text-white">{item.frameName}</p>
                            <p className="text-xs text-zinc-400">
                              {item.variantColor} • {item.lensPackage}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-white">
                          ₹{Number(item.price).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs text-zinc-400">
                    <span>Ship to: {order.shippingAddress}</span>
                    <span className="text-sm font-bold text-white">
                      Total: ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
