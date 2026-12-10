import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { fetchFrameById, updateFrame } from '../api/eyewearApi';

export default function CartCheckout() {
  const { cart, removeFromCart, clearCart, cartTotal } = useCart();
  const { user, updateCurrentUserNested } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState('Kukatpally, Near JNTU, Hyderabad, Telangana');
  const [placing, setPlacing] = useState(false);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (cart.length === 0) return;

    setPlacing(true);
    try {
      const newOrder = {
        orderId: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
        date: new Date().toISOString().split('T')[0],
        status: 'Processing in Optical Lab',
        totalAmount: cartTotal,
        shippingAddress: address,
        items: cart.map((item) => ({
          frameId: item.frameId,
          frameName: item.frameName,
          variantColor: item.variantColor,
          image: item.image,
          lensPackage: item.lensPackage,
          coating: item.coating,
          prescription: item.prescription,
          price: item.totalPrice,
        })),
      };

      const updatedOrders = [newOrder, ...(user.orders || [])];
      await updateCurrentUserNested({ orders: updatedOrders });

      for (const item of cart) {
        try {
          const frameDoc = await fetchFrameById(item.frameId);
          const updatedVariants = frameDoc.variants.map((v) =>
            v.variantId === item.variantId
              ? { ...v, stock: Math.max(0, Number(v.stock) - 1) }
              : v
          );
          await updateFrame(item.frameId, { variants: updatedVariants });
        } catch {
        }
      }

      clearCart();
      navigate('/profile');
    } catch (err) {
      alert(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 text-amber-400">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h2 className="mt-4 font-display text-3xl font-bold text-white">Your Studio Bag is Empty</h2>
        <p className="mt-2 text-sm text-zinc-400">
          Customize a titanium or acetate frame with your preferred lens coating to begin.
        </p>
        <Link
          to="/catalog"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-xs font-bold uppercase tracking-wider text-black"
        >
          Browse Eyewear
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
        Studio Bag & Custom Order
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {cart.map((item) => (
            <div
              key={item.cartItemId}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#121216] p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.frameName}
                  className="h-16 w-24 rounded-xl bg-black/40 object-contain p-2"
                />
                <div>
                  <h3 className="text-sm font-bold text-white">{item.frameName}</h3>
                  <p className="text-xs text-zinc-400">Finish: {item.variantColor}</p>
                  <p className="mt-1 text-xs font-medium text-amber-300">
                    Lens: {item.lensPackage}
                  </p>
                  {item.prescription && (
                    <span className="mt-1 inline-block rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      Rx Attached (OD: {item.prescription.rightEye.sph} / OS:{' '}
                      {item.prescription.leftEye.sph})
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <span className="text-base font-bold text-white">
                  ₹{item.totalPrice.toLocaleString('en-IN')}
                </span>
                <button
                  onClick={() => removeFromCart(item.cartItemId)}
                  className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:border-red-500/40 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleCheckout}
          className="h-fit rounded-3xl border border-white/10 bg-[#121216] p-6 lg:col-span-5"
        >
          <h2 className="text-lg font-bold text-white">Order Summary</h2>
          <div className="mt-4 space-y-2 border-b border-white/10 pb-4 text-sm">
            <div className="flex justify-between text-zinc-400">
              <span>Configured Items ({cart.length})</span>
              <span>₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Optical Lab Calibration</span>
              <span className="text-emerald-400">FREE</span>
            </div>
            <div className="flex justify-between pt-2 text-base font-bold text-white">
              <span>Total Payable</span>
              <span>₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="mt-4">
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              Delivery Address
            </label>
            <textarea
              rows="2"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-black/50 p-3 text-xs text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={placing}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3.5 text-xs font-bold uppercase tracking-wider text-black shadow-lg shadow-amber-400/20 hover:bg-amber-300"
          >
            <CheckCircle2 className="h-4 w-4" />
            {user
              ? placing
                ? 'Submitting to Optical Lab...'
                : 'Confirm & Place Custom Order'
              : 'Sign In to Place Order'}
          </button>
        </form>
      </div>
    </div>
  );
}
