import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_GAS_API_URL || 'https://script.google.com/macros/s/AKfycbwnewUTacawjo46PF8eLvFLEOZof5YgFGPkcos1d2pqklLhWHvJ1wVuGGlBA7jJcn-3/exec';
const PAGE_SIZE = 10;
const STATUS_OPTIONS = ['รอตรวจสอบสลิป', 'ยืนยันเงินแล้ว', 'กำลังผลิต', 'จัดส่งแล้ว', 'ยกเลิก'];

const money = (value) => `฿${Number(value || 0).toLocaleString('th-TH')}`;
const formatOrderDate = (value) => {
  if (!value) return 'ไม่ระบุเวลา';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'ไม่ระบุเวลา' : new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
};
const roomOnly = (value) => String(value || '').replace(/\s*(?:เลขที่|เลขที่นั่ง)\s*.*$/u, '').trim() || 'ไม่ระบุห้อง';

function StatCard({ label, value, note }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-black/20 p-5">
      <p className="text-sm text-gray-400">{label}</p>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
      {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
    </div>
  );
}

export default function Admin() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('orders');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [busyOrder, setBusyOrder] = useState('');
  const [reviewOrder, setReviewOrder] = useState(null);
  const [reasonOrder, setReasonOrder] = useState(null);
  const [reasonType, setReasonType] = useState('');
  const [reasonText, setReasonText] = useState('');

  const handleLogout = () => {
    sessionStorage.removeItem('admin_token');
    setIsLoggedIn(false);
    navigate('/');
  };

  const fetchOrders = async (token = sessionStorage.getItem('admin_token')) => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}?action=get_all_orders&token=${encodeURIComponent(token)}&page=1&pageSize=500`);
      const data = await response.json();
      if (data.status !== 'success') throw new Error(data.message || 'ดึงรายการสั่งซื้อไม่สำเร็จ');
      setOrders(Array.isArray(data.data) ? data.data : []);
    } catch (fetchError) {
      setError(fetchError.message || 'เชื่อมต่อระบบไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'admin_login', password, adminName: 'Admin' }),
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      });
      const data = await response.json();
      if (data.status !== 'success' || !data.sessionToken) throw new Error(data.message || 'รหัสผ่านไม่ถูกต้อง');
      sessionStorage.setItem('admin_token', data.sessionToken);
      setIsLoggedIn(true);
      fetchOrders(data.sessionToken);
    } catch (loginError) {
      setError(loginError.message || 'เชื่อมต่อระบบไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (order, newStatus, reason = '') => {
    if (!['ยืนยันเงินแล้ว', 'ยกเลิก'].includes(newStatus) && !window.confirm(`ยืนยันเปลี่ยนสถานะออเดอร์ ${order.orderId} เป็น “${newStatus}” หรือไม่?`)) return;
    const token = sessionStorage.getItem('admin_token');
    setBusyOrder(order.orderId);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'update_status', sessionToken: token, rowIndex: order.rowIndex, newStatus, reason, adminName: 'Admin' }),
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      });
      const data = await response.json();
      if (data.status !== 'success') throw new Error(data.message || 'อัปเดตสถานะไม่สำเร็จ');
      if (newStatus === 'ยืนยันเงินแล้ว') setReviewOrder(null);
      if (newStatus === 'ยกเลิก') setReasonOrder(null);
      await fetchOrders(token);
    } catch (updateError) {
      setError(updateError.message || 'อัปเดตสถานะไม่สำเร็จ');
    } finally {
      setBusyOrder('');
    }
  };

  const openReasonDialog = (order, type) => {
    if (type === 'reject') setReviewOrder(null);
    setReasonOrder(order);
    setReasonType(type);
    setReasonText('');
  };

  const submitReason = async (event) => {
    event.preventDefault();
    const reason = reasonText.trim();
    if (reason.length < 3) {
      setError('กรุณาเขียนเหตุผลอย่างน้อย 3 ตัวอักษร');
      return;
    }
    const order = reasonOrder;
    const token = sessionStorage.getItem('admin_token');
    if (!order || !token) return;
    setBusyOrder(order.orderId);
    setError('');
    try {
      const payload = reasonType === 'reject'
        ? { action: 'reject_payment', sessionToken: token, rowIndex: order.rowIndex, reason }
        : { action: 'update_status', sessionToken: token, rowIndex: order.rowIndex, newStatus: 'ยกเลิก', reason, adminName: 'Admin' };
      const response = await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      });
      const data = await response.json();
      if (data.status !== 'success') throw new Error(data.message || 'บันทึกเหตุผลไม่สำเร็จ');
      setReasonOrder(null);
      setReasonText('');
      await fetchOrders(token);
    } catch (submitError) {
      setError(submitError.message || 'ส่งข้อความไม่สำเร็จ');
    } finally {
      setBusyOrder('');
    }
  };

  useEffect(() => {
    const token = sessionStorage.getItem('admin_token');
    if (!token) return;
    setIsLoggedIn(true);
    fetchOrders(token);
    let idleTimeout;
    const resetIdleTimeout = () => {
      window.clearTimeout(idleTimeout);
      idleTimeout = window.setTimeout(() => {
        sessionStorage.removeItem('admin_token');
        setIsLoggedIn(false);
        alert('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่');
      }, 30 * 60 * 1000);
    };
    ['mousemove', 'keydown', 'click', 'touchstart'].forEach((eventName) => window.addEventListener(eventName, resetIdleTimeout));
    resetIdleTimeout();
    return () => {
      window.clearTimeout(idleTimeout);
      ['mousemove', 'keydown', 'click', 'touchstart'].forEach((eventName) => window.removeEventListener(eventName, resetIdleTimeout));
    };
  }, []);

  const filteredOrders = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('th-TH');
    return orders.filter((order) => {
      const matchesStatus = !statusFilter || order.status === statusFilter;
      const searchable = [order.orderId, order.name, order.classRoom, order.phone, order.style].join(' ').toLocaleLowerCase('th-TH');
      return matchesStatus && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [orders, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const pageOrders = filteredOrders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const stats = useMemo(() => {
    const activeOrders = orders.filter((order) => order.status !== 'ยกเลิก');
    const total = activeOrders.reduce((sum, order) => sum + Number(order.price || 0), 0);
    const paidOrders = activeOrders.filter((order) => ['ยืนยันเงินแล้ว', 'กำลังผลิต', 'จัดส่งแล้ว'].includes(order.status));
    const paid = paidOrders.reduce((sum, order) => sum + Number(order.price || 0), 0);
    const byStatus = STATUS_OPTIONS.map((status) => ({ status, count: orders.filter((order) => order.status === status).length }));
    const bySize = [...new Set(orders.map((order) => order.size).filter(Boolean))]
      .map((size) => ({ size, count: orders.filter((order) => order.size === size).length }))
      .sort((a, b) => b.count - a.count);
    const roomCounts = new Map();
    orders.filter((order) => order.status !== 'ยกเลิก').forEach((order) => {
      const room = roomOnly(order.classRoom);
      roomCounts.set(room, (roomCounts.get(room) || 0) + 1);
    });
    const topRooms = [...roomCounts].map(([room, count]) => ({ room, count })).sort((a, b) => b.count - a.count).slice(0, 5);
    return { activeCount: activeOrders.length, total, paid, pending: total - paid, byStatus, bySize, topRooms };
  }, [orders]);

  const exportCSV = () => {
    if (!filteredOrders.length) return setError('ไม่มีข้อมูลสำหรับส่งออก');
    const headers = ['เลขออเดอร์', 'ชื่อ', 'ห้อง/เลขที่', 'โทรศัพท์', 'อีเมล', 'สินค้า', 'ไซซ์', 'ราคา', 'สถานะ'];
    const rows = filteredOrders.map((order) => [order.orderId, order.name, order.classRoom, order.phone, order.email, order.style, order.size, order.price, order.status]);
    const csv = '\uFEFF' + [headers, ...rows].map((row) => row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `chiangsaen-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="w-full max-w-sm rounded-3xl border border-brand-border bg-brand-card p-8 shadow-2xl">
          <h1 className="mb-2 text-center text-2xl font-kanit font-bold text-white">จัดการระบบ</h1>
          <p className="mb-6 text-center text-sm text-gray-400">เข้าสู่ระบบสำหรับผู้ดูแล</p>
          <input type="password" placeholder="รหัสผ่านผู้ดูแล" value={password} onChange={(event) => setPassword(event.target.value)} className="mb-4 w-full rounded-xl border border-brand-border bg-brand-dark p-4 text-center text-white" />
          {error && <p className="mb-4 text-center text-sm text-red-400">{error}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-brand-red py-4 font-bold text-white disabled:opacity-50">{loading ? 'กำลังตรวจสอบ…' : 'เข้าสู่ระบบ'}</button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-dark px-4 py-8 text-white md:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-red">Chiangsaen System</p><h1 className="mt-1 text-3xl font-kanit font-bold">แผงควบคุมแอดมิน</h1></div>
          <div className="flex gap-2"><button onClick={() => fetchOrders()} className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:border-brand-red">รีเฟรชข้อมูล</button><button onClick={handleLogout} className="rounded-xl bg-brand-red px-4 py-2 text-sm font-bold">ออกจากระบบ</button></div>
        </header>

        {error && <div className="mb-5 flex items-center justify-between rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"><span>{error}</span><button onClick={() => setError('')} aria-label="ปิด" className="ml-3 text-lg">×</button></div>}

        <div className="mb-6 flex gap-2 rounded-2xl border border-white/10 bg-brand-card p-1.5">
          <button onClick={() => setActiveTab('orders')} className={`rounded-xl px-5 py-3 text-sm font-bold ${activeTab === 'orders' ? 'bg-brand-red text-white' : 'text-gray-400 hover:text-white'}`}>คำสั่งซื้อ</button>
          <button onClick={() => setActiveTab('dashboard')} className={`rounded-xl px-5 py-3 text-sm font-bold ${activeTab === 'dashboard' ? 'bg-brand-red text-white' : 'text-gray-400 hover:text-white'}`}>ภาพรวม</button>
        </div>

        {activeTab === 'dashboard' ? (
          <section>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="ออเดอร์ที่ยังไม่ยกเลิก" value={stats.activeCount} />
              <StatCard label="ยอดรวมออเดอร์" value={money(stats.total)} />
              <StatCard label="ยอดยืนยันแล้ว" value={money(stats.paid)} />
              <StatCard label="ยอดรอตรวจสอบ" value={money(stats.pending)} />
            </div>
            <div className="mt-5 grid gap-5 lg:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-brand-card p-5"><h2 className="mb-4 font-bold">จำนวนตามสถานะ</h2><div className="space-y-3">{stats.byStatus.map((item) => <div key={item.status} className="flex justify-between gap-3 text-sm"><span className="text-gray-300">{item.status}</span><span className="font-bold text-white">{item.count}</span></div>)}</div></div>
              <div className="rounded-2xl border border-white/10 bg-brand-card p-5"><h2 className="mb-4 font-bold">ไซซ์ที่สั่ง</h2><div className="space-y-3">{stats.bySize.length ? stats.bySize.map((item) => <div key={item.size} className="flex justify-between text-sm"><span className="text-gray-300">ไซซ์ {item.size}</span><span className="font-bold">{item.count}</span></div>) : <p className="text-sm text-gray-500">ยังไม่มีข้อมูล</p>}</div></div>
              <div className="rounded-2xl border border-white/10 bg-brand-card p-5"><h2 className="mb-4 font-bold">5 ห้องที่สั่งมากที่สุด</h2><div className="space-y-3">{stats.topRooms.length ? stats.topRooms.map((item, index) => <div key={item.room} className="flex justify-between text-sm"><span className="text-gray-300">{index + 1}. {item.room}</span><span className="font-bold">{item.count} ออเดอร์</span></div>) : <p className="text-sm text-gray-500">ยังไม่มีข้อมูล</p>}</div></div>
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-white/10 bg-brand-card p-4 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">รายการคำสั่งซื้อ</h2><p className="mt-1 text-sm text-gray-400">พบ {filteredOrders.length} รายการ</p></div><button onClick={exportCSV} className="rounded-xl border border-brand-red/50 px-4 py-2 text-sm font-bold text-red-300 hover:bg-brand-red/10">ส่งออก CSV</button></div>
            <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_220px]"><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="ค้นหาชื่อ รหัสออเดอร์ ห้อง หรือเบอร์โทร" className="rounded-xl border border-white/10 bg-brand-dark px-4 py-3 text-sm text-white outline-none focus:border-brand-red" /><select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="rounded-xl border border-white/10 bg-brand-dark px-4 py-3 text-sm text-white"><option value="">ทุกสถานะ</option>{STATUS_OPTIONS.map((status) => <option key={status} value={status}>{status}</option>)}</select></div>
            {loading ? (
              <p className="py-12 text-center text-gray-400">กำลังโหลดรายการ…</p>
            ) : pageOrders.length === 0 ? (
              <p className="py-12 text-center text-gray-500">ไม่พบรายการ</p>
            ) : (
              <div className="space-y-3">
                {pageOrders.map((order) => (
                  <article key={order.orderId} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <div className="flex flex-col gap-4 md:flex-row">
                      {order.slipLink ? (
                        <button type="button" onClick={() => setReviewOrder(order)} className="group relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black">
                          <img src={order.slipLink} alt={`สลิป ${order.orderId}`} className="h-full w-full object-cover transition group-hover:scale-105" />
                          <span className="absolute inset-x-0 bottom-0 bg-black/75 py-1 text-[10px]">ดูสลิป</span>
                        </button>
                      ) : (
                        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-white/5 text-xs text-gray-500">ไม่มีสลิป</div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-mono font-bold text-red-400">{order.orderId}</p>
                        <p className="mt-1 font-bold">{order.name || 'ไม่ระบุชื่อ'} <span className="font-normal text-gray-400">({roomOnly(order.classRoom)})</span></p>
                        <p className="mt-1 text-sm text-gray-300">{order.style} · ไซซ์ {order.size} · {money(order.price)}</p>
                        <p className="mt-1 text-sm text-gray-300">ชื่อสกรีน: <span className="text-white">{order.backName || 'ไม่สกรีน'}</span> · เบอร์เสื้อ: <span className="text-white">{order.backNumber || '-'}</span></p>
                        <p className="mt-1 text-xs text-gray-500">เวลาสั่ง: {formatOrderDate(order.date)}</p>
                        <p className="mt-1 text-sm text-gray-300">สถานะ: <span className="font-bold text-amber-300">{order.status || 'ไม่ระบุ'}</span></p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 md:max-w-[360px] md:justify-end">
                        {order.status === 'รอตรวจสอบสลิป' && <button disabled={busyOrder === order.orderId} onClick={() => setReviewOrder(order)} className="rounded-lg bg-sky-700 px-3 py-2 text-xs font-bold disabled:opacity-50">ตรวจสลิป / ยืนยัน</button>}
                        {order.status === 'ยืนยันเงินแล้ว' && <button disabled={busyOrder === order.orderId} onClick={() => updateStatus(order, 'กำลังผลิต')} className="rounded-lg bg-amber-700 px-3 py-2 text-xs font-bold disabled:opacity-50">เริ่มผลิต</button>}
                        {order.status === 'กำลังผลิต' && <button disabled={busyOrder === order.orderId} onClick={() => updateStatus(order, 'จัดส่งแล้ว')} className="rounded-lg bg-green-700 px-3 py-2 text-xs font-bold disabled:opacity-50">จัดส่งแล้ว</button>}
                        {!['จัดส่งแล้ว', 'ยกเลิก'].includes(order.status) && <button disabled={busyOrder === order.orderId} onClick={() => openReasonDialog(order, 'cancel')} className="rounded-lg border border-red-500/40 px-3 py-2 text-xs font-bold text-red-300 disabled:opacity-50">ยกเลิกออเดอร์</button>}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <p className="text-xs text-gray-500">หน้า {Math.min(page, totalPages)} / {totalPages}</p>
              <div className="flex items-center gap-2">
                <label htmlFor="admin-page-select" className="text-xs text-gray-400">ไปหน้า</label>
                <select id="admin-page-select" value={Math.min(page, totalPages)} onChange={(event) => setPage(Number(event.target.value))} className="rounded-lg border border-white/10 bg-brand-dark px-2 py-2 text-sm text-white">
                  {Array.from({ length: totalPages }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}
                </select>
                <button disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-lg border border-white/10 px-3 py-2 text-sm disabled:opacity-40">ก่อนหน้า</button>
                <button disabled={page >= totalPages} onClick={() => setPage((current) => Math.min(totalPages, current + 1))} className="rounded-lg border border-white/10 px-3 py-2 text-sm disabled:opacity-40">ถัดไป</button>
              </div>
            </div>
          </section>
        )}
      </div>
      {reviewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-label="ตรวจสอบสลิป">
          <div className="max-h-[95vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-brand-card p-5 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-4"><div><h2 className="text-xl font-bold">ตรวจสอบสลิปก่อนยืนยัน</h2><p className="mt-1 text-sm text-gray-400">ออเดอร์ {reviewOrder.orderId} · {formatOrderDate(reviewOrder.date)}</p></div><button onClick={() => setReviewOrder(null)} className="rounded-lg border border-white/10 px-3 py-2 text-sm">ปิด</button></div>
            <div className="mb-4 grid gap-2 rounded-xl bg-black/20 p-4 text-sm sm:grid-cols-2"><p>ลูกค้า: <b>{reviewOrder.name || 'ไม่ระบุชื่อ'}</b></p><p>ห้อง: <b>{roomOnly(reviewOrder.classRoom)}</b></p><p>สินค้า: <b>{reviewOrder.style} · ไซซ์ {reviewOrder.size}</b></p><p>สกรีน: <b>{reviewOrder.backName || 'ไม่สกรีน'} · เบอร์ {reviewOrder.backNumber || '-'}</b></p><p>ยอดชำระ: <b>{money(reviewOrder.price)}</b></p></div>
            {reviewOrder.slipLink ? <div className="flex max-h-[62vh] justify-center overflow-auto rounded-xl bg-black p-2"><img src={reviewOrder.slipLink} alt={`สลิปชำระเงิน ${reviewOrder.orderId}`} className="h-auto max-h-[60vh] max-w-full object-contain" /></div> : <div className="rounded-xl bg-black/30 p-12 text-center text-red-300">ออเดอร์นี้ไม่มีรูปสลิป</div>}
            <div className="mt-5 flex flex-wrap justify-end gap-3"><button disabled={busyOrder === reviewOrder.orderId} onClick={() => openReasonDialog(reviewOrder, 'reject')} className="rounded-xl border border-red-500/50 px-4 py-3 font-bold text-red-300 disabled:opacity-50">สลิปไม่ผ่าน</button><button disabled={busyOrder === reviewOrder.orderId || !reviewOrder.slipLink} onClick={() => updateStatus(reviewOrder, 'ยืนยันเงินแล้ว')} className="rounded-xl bg-sky-700 px-5 py-3 font-bold disabled:opacity-50">ยืนยันรับเงิน</button></div>
          </div>
        </div>
      )}
      {reasonOrder && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-label="กรอกเหตุผล">
          <form onSubmit={submitReason} className="w-full max-w-lg rounded-2xl border border-white/10 bg-brand-card p-6 shadow-2xl">
            <h2 className="text-xl font-bold">{reasonType === 'reject' ? 'แจ้งสลิปไม่ผ่าน' : 'ยกเลิกคำสั่งซื้อ'}</h2><p className="mt-2 text-sm text-gray-400">ข้อความนี้จะส่งให้ลูกค้าทางอีเมล · ออเดอร์ {reasonOrder.orderId}</p>
            <label htmlFor="admin-reason" className="mt-5 block text-sm font-semibold">{reasonType === 'reject' ? 'เหตุผลที่สลิปไม่ผ่าน' : 'เหตุผลการยกเลิก'}</label><textarea id="admin-reason" required minLength={3} maxLength={500} rows={4} value={reasonText} onChange={(event) => setReasonText(event.target.value)} placeholder="พิมพ์เหตุผลให้ลูกค้าทราบ" className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-black/40 p-3 text-sm text-white outline-none focus:border-brand-red" />
            <div className="mt-5 flex justify-end gap-3"><button type="button" onClick={() => setReasonOrder(null)} className="rounded-xl border border-white/10 px-4 py-2">กลับ</button><button type="submit" disabled={busyOrder === reasonOrder.orderId} className="rounded-xl bg-brand-red px-5 py-2 font-bold disabled:opacity-50">ส่งเหตุผล</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

