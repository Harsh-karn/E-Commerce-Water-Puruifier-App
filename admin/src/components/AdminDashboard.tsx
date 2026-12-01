'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  Droplets,
  Package,
  Users,
  Wrench,
  Layers,
  CheckCircle2,
  XCircle,
  LogOut,
  RefreshCw,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase';
import {
  updateDealerStatus,
  updateOrderStatus,
  updateServiceBooking,
} from '@/lib/adminActions';
import {
  Order,
  OrderStatus,
  Product,
  ServiceBooking,
  ServiceStatus,
  UserProfile,
} from '@/types/models';
import localCatalog from '@/data/catalog.json';

type TabKey = 'orders' | 'dealers' | 'services' | 'catalog';

const ORDER_STATUSES: OrderStatus[] = [
  'placed',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
];

const SERVICE_STATUSES: ServiceStatus[] = [
  'pending',
  'assigned',
  'in_progress',
  'completed',
  'cancelled',
];

export default function AdminDashboard() {
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [demoUnlocked, setDemoUnlocked] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<TabKey>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [dealers, setDealers] = useState<UserProfile[]>([]);
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [products, setProducts] = useState<Product[]>(localCatalog as Product[]);
  const [techDrafts, setTechDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    return onAuthStateChanged(auth, (u) => setFbUser(u));
  }, []);

  const unlocked = isFirebaseConfigured ? Boolean(fbUser) : demoUnlocked;

  useEffect(() => {
    if (!unlocked || !isFirebaseConfigured || !db) return;

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), orderBy('createdAt', 'desc')),
      (snap) => {
        setOrders(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
        );
      }
    );

    const unsubDealers = onSnapshot(
      query(collection(db, 'users'), where('role', '==', 'dealer')),
      (snap) => {
        setDealers(
          snap.docs.map((d) => ({
            uid: d.id,
            ...(d.data() as Omit<UserProfile, 'uid'>),
          }))
        );
      }
    );

    const unsubBookings = onSnapshot(
      query(collection(db, 'serviceBookings'), orderBy('createdAt', 'desc')),
      (snap) => {
        setBookings(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ServiceBooking, 'id'>),
          }))
        );
      }
    );

    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      if (!snap.empty) {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Product, 'id'>),
        }));
        list.sort((a, b) => a.sku.localeCompare(b.sku));
        setProducts(list);
      }
    });

    return () => {
      unsubOrders();
      unsubDealers();
      unsubBookings();
      unsubProducts();
    };
  }, [unlocked]);

  const metrics = useMemo(() => {
    const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
    const pendingDealers = dealers.filter((d) => d.dealerStatus === 'pending').length;
    const openServices = bookings.filter((b) => b.status !== 'completed').length;
    return { revenue, pendingDealers, openServices };
  }, [orders, dealers, bookings]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!isFirebaseConfigured || !auth) {
      setDemoUnlocked(true);
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err: any) {
      setAuthError(err?.message || 'Admin sign in failed.');
    }
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#07090E] text-slate-100 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0F131C] p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center">
              <Droplets className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Califnco Admin Desk</h1>
              <p className="text-xs text-slate-400">
                Real-time Orders, Dealers & Service Operations
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {isFirebaseConfigured ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@califnco.com"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#161C28] border border-white/10 text-sm focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#161C28] border border-white/10 text-sm focus:outline-none focus:border-cyan-400"
                  />
                </div>
                {authError && (
                  <p className="text-xs text-rose-400">{authError}</p>
                )}
              </>
            ) : (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-200">
                Firebase env vars are not set yet. You can enter Preview Mode to inspect
                the Admin UI and 55-product catalog, or configure{' '}
                <code className="font-mono">admin/.env.local</code> for live Firestore sync.
              </div>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition cursor-pointer"
            >
              {isFirebaseConfigured ? 'Sign In to Admin Panel' : 'Open Admin Preview'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 backdrop-blur-md bg-[#07090E]/85 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center">
              <Droplets className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight">Califnco Admin</span>
              <span className="ml-2.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                {isFirebaseConfigured ? 'Firestore Live Sync' : 'Preview Mode'}
              </span>
            </div>
          </div>

          <button
            onClick={() => (auth ? signOut(auth) : setDemoUnlocked(false))}
            className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Live Orders"
            value={String(orders.length)}
            sub={`₹${metrics.revenue.toLocaleString('en-IN')} GMV`}
            icon={<Package className="w-5 h-5 text-cyan-400" />}
          />
          <StatCard
            label="Pending Dealers"
            value={String(metrics.pendingDealers)}
            sub={`${dealers.length} total partners`}
            icon={<Users className="w-5 h-5 text-amber-400" />}
          />
          <StatCard
            label="Open Service Tickets"
            value={String(metrics.openServices)}
            sub={`${bookings.length} total requests`}
            icon={<Wrench className="w-5 h-5 text-sky-400" />}
          />
          <StatCard
            label="Active Catalog"
            value={String(products.length)}
            sub="Purifiers, Pumps & Spares"
            icon={<Layers className="w-5 h-5 text-emerald-400" />}
          />
        </section>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {(
            [
              { id: 'orders', label: `Orders (${orders.length})` },
              { id: 'dealers', label: `Dealers (${dealers.length})` },
              { id: 'services', label: `Service Desk (${bookings.length})` },
              { id: 'catalog', label: `Catalog (${products.length})` },
            ] as { id: TabKey; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                tab === t.id
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-[#0F131C] text-slate-300 border border-white/10 hover:border-white/25'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <EmptyState text="No live orders yet. Place an order on the Mobile App and watch it appear here instantaneously!" />
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-white/10 bg-[#0F131C] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-bold text-base text-white">
                        {order.orderNumber}
                      </span>
                      <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300">
                        {order.userRole}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {new Date(order.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">
                      <span className="font-semibold">{order.userName}</span> ({order.userPhone}) •{' '}
                      <span className="text-slate-400">{order.items.length} items</span> •{' '}
                      <span className="text-cyan-400 font-bold">
                        ₹{order.total.toLocaleString('en-IN')}
                      </span>
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      {order.shippingAddress?.formattedAddress}
                    </p>
                    <div className="text-xs text-slate-400">
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(' • ')}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <select
                      value={order.orderStatus}
                      onChange={(e) =>
                        updateOrderStatus(order, e.target.value as OrderStatus)
                      }
                      className="h-10 px-3 rounded-xl bg-[#161C28] border border-white/15 text-sm font-semibold text-white focus:outline-none focus:border-cyan-400"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* DEALERS TAB */}
        {tab === 'dealers' && (
          <div className="space-y-4">
            {dealers.length === 0 ? (
              <EmptyState text="No dealer applications yet. Register a Dealer in the Mobile App to approve/reject here." />
            ) : (
              dealers.map((d) => (
                <div
                  key={d.uid}
                  className="rounded-2xl border border-white/10 bg-[#0F131C] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-cyan-400" />
                      <span className="font-bold text-white">
                        {d.businessName || d.name}
                      </span>
                      <span
                        className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          d.dealerStatus === 'approved'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : d.dealerStatus === 'rejected'
                            ? 'bg-rose-500/15 text-rose-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {d.dealerStatus || 'pending'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">
                      Owner: {d.name} • {d.email} • {d.phone}
                    </p>
                    {d.gstNumber && (
                      <p className="text-xs text-slate-400">GSTIN: {d.gstNumber}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() =>
                        updateDealerStatus({
                          uid: d.uid,
                          name: d.name,
                          email: d.email,
                          phone: d.phone,
                          nextStatus: 'approved',
                        })
                      }
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() =>
                        updateDealerStatus({
                          uid: d.uid,
                          name: d.name,
                          email: d.email,
                          phone: d.phone,
                          nextStatus: 'rejected',
                        })
                      }
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 font-bold text-xs cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* SERVICE DESK TAB */}
        {tab === 'services' && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <EmptyState text="No service bookings yet. Submit a service request on the Mobile App." />
            ) : (
              bookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-white/10 bg-[#0F131C] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-white">{b.bookingNumber}</span>
                      <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300">
                        {b.serviceType.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">
                      {b.customerName} ({b.phone}) • <span className="text-cyan-400">{b.purifierModel}</span>
                    </p>
                    <p className="text-xs text-slate-400">
                      Slot: {b.preferredDate} ({b.preferredSlot}) • {b.address?.formattedAddress}
                    </p>
                    <p className="text-xs text-slate-400 italic">{b.issueDescription}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="text"
                      placeholder="Assign technician..."
                      value={techDrafts[b.id] ?? b.technicianName ?? ''}
                      onChange={(e) =>
                        setTechDrafts((prev) => ({ ...prev, [b.id]: e.target.value }))
                      }
                      className="h-10 px-3 rounded-xl bg-[#161C28] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                    <select
                      value={b.status}
                      onChange={(e) =>
                        updateServiceBooking(
                          b,
                          e.target.value as ServiceStatus,
                          techDrafts[b.id] ?? b.technicianName
                        )
                      }
                      className="h-10 px-3 rounded-xl bg-[#161C28] border border-white/15 text-xs font-semibold text-white"
                    >
                      {SERVICE_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* CATALOG TAB */}
        {tab === 'catalog' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-white/10 bg-[#0F131C] p-4 flex gap-3.5"
              >
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="w-20 h-20 rounded-xl object-cover bg-white shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <span className="text-[10px] font-bold text-cyan-400 uppercase">
                    {p.sku} • {p.category}
                  </span>
                  <h3 className="text-sm font-bold text-white line-clamp-2">{p.name}</h3>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-300">
                      Retail: <b>₹{p.retailPrice.toLocaleString('en-IN')}</b>
                    </span>
                    <span className="text-emerald-400">
                      Dealer: <b>₹{p.dealerPrice.toLocaleString('en-IN')}</b>
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Stock: {p.stock} • MOQ: {p.minDealerQty}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0F131C] p-5 flex items-start justify-between">
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          {label}
        </p>
        <p className="text-2xl font-extrabold text-white mt-1.5">{value}</p>
        <p className="text-xs text-slate-400 mt-1">{sub}</p>
      </div>
      <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
        {icon}
      </div>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-[#0F131C]/60 p-10 text-center text-sm text-slate-400 flex flex-col items-center gap-3">
      <RefreshCw className="w-6 h-6 text-cyan-400/70" />
      <p className="max-w-md">{text}</p>
    </div>
  );
}
