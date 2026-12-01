import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import Home from './pages/Home';
import Track from './pages/Track';
import Login from './pages/Login';
import Admin from './pages/JEtdilokLonLorMak';
import Cart from './pages/Cart';
import OrderHistory from './pages/OrderHistory';
import Product from './pages/Product';

const CART_KEY = 'chiangsaen_cart';
const ORDER_HISTORY_KEY = 'chiangsaen_order_history';

function readArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState(() => readArray(CART_KEY));
  const [orders, setOrders] = useState(() => readArray(ORDER_HISTORY_KEY));
  const [menuOpen, setMenuOpen] = useState(false);
  const logoClickTimer = useRef(null);

  const handleLogoClick = (event) => {
    event.preventDefault();
    if (logoClickTimer.current) {
      window.clearTimeout(logoClickTimer.current);
      logoClickTimer.current = null;
      window.location.assign('/JEtdilok Konlor Mak');
      return;
    }
    logoClickTimer.current = window.setTimeout(() => {
      logoClickTimer.current = null;
      window.location.assign('/');
    }, 320);
  };

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) setUser(JSON.parse(savedUser));
    } catch {
      localStorage.removeItem('user');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(orders));
  }, [orders]);

  const handleOrdersCreated = (newOrders) => {
    setOrders((previous) => {
      const byId = new Map(previous.map((order) => [order.orderId, order]));
      newOrders.forEach((order) => byId.set(order.orderId, { ...byId.get(order.orderId), ...order }));
      return [...byId.values()];
    });
  };

  const handleStatusUpdate = (orderId, status) => {
    if (!status) return;
    setOrders((previous) => previous.map((order) =>
      order.orderId === orderId ? { ...order, status, checkedAt: new Date().toISOString() } : order
    ));
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/';
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-brand-dark flex flex-col font-sarabun">
        <nav className="bg-brand-dark/90 backdrop-blur-md border-b border-brand-border p-4 sticky top-0 z-50">
          <div className="max-w-6xl mx-auto flex justify-between items-center gap-4">
            <Link to="/" onClick={handleLogoClick} className="text-2xl font-kanit font-bold text-white tracking-widest flex items-center gap-1 select-none">
              CHIANGSAEN<span className="text-brand-red">.</span>
            </Link>

            <div className="flex items-center gap-3 sm:gap-6 text-sm font-medium">
              <Link to="/" className="text-gray-300 hover:text-brand-red hidden md:block">หน้าแรก</Link>
              <Link to="/product/เสื้อสี" className="text-gray-300 hover:text-brand-red hidden md:block">สินค้า</Link>
              <Link to="/cart" aria-label="ตะกร้าสินค้า" className="relative p-2 text-gray-300 hover:text-brand-red">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                {cart.length > 0 && <span className="absolute -top-1 -right-1 min-w-5 rounded-full bg-brand-red px-1.5 py-0.5 text-center text-[10px] font-bold text-white">{cart.length}</span>}
              </Link>

              {user ? (
                <div className="hidden md:flex items-center gap-3 pl-4 border-l border-brand-border">
                  <span className="text-white text-sm font-bold">{user.name}</span>
                  {user.picture && <img src={user.picture} alt="โปรไฟล์" className="w-9 h-9 rounded-full border border-brand-red" />}
                  <button onClick={handleLogout} className="text-red-500 text-xs font-bold">ออกจากระบบ</button>
                </div>
              ) : <Link to="/login" className="bg-brand-red text-white px-4 sm:px-5 py-2 rounded-lg hover:bg-red-700 transition">เข้าสู่ระบบ</Link>}

              <div className="relative">
                <button type="button" aria-label="เปิดเมนู" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-lg border border-brand-border text-white hover:border-brand-red">
                  <span className="h-0.5 w-5 bg-current" /><span className="h-0.5 w-5 bg-current" /><span className="h-0.5 w-5 bg-current" />
                </button>
                {menuOpen && <div className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-brand-border bg-brand-card p-2 shadow-xl">
                  <Link onClick={() => setMenuOpen(false)} to="/" className="block rounded-lg px-4 py-3 text-gray-200 hover:bg-white/5">หน้าแรก</Link>
                  <Link onClick={() => setMenuOpen(false)} to="/cart" className="block rounded-lg px-4 py-3 text-gray-200 hover:bg-white/5">ตะกร้าสินค้า ({cart.length})</Link>
                  {orders.length > 0 && <Link onClick={() => setMenuOpen(false)} to="/orders" className="block rounded-lg px-4 py-3 text-gray-200 hover:bg-white/5">ประวัติการสั่งซื้อ</Link>}
                  <Link onClick={() => setMenuOpen(false)} to="/track" className="block rounded-lg px-4 py-3 text-gray-200 hover:bg-white/5">ติดตามสถานะ</Link>
                </div>}
              </div>
            </div>
          </div>
        </nav>

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home user={user} cart={cart} setCart={setCart} setCartCount={() => {}} onOrdersCreated={handleOrdersCreated} />} />
            <Route path="/cart" element={<Cart cart={cart} setCart={setCart} />} />
            <Route path="/product/:id" element={<Product cart={cart} setCart={setCart} />} />
            <Route path="/orders" element={<OrderHistory orders={orders} />} />
            <Route path="/track" element={<Track user={user} onStatusUpdate={handleStatusUpdate} />} />
            <Route path="/login" element={<Login />} />
            <Route path="/JEtdilok Konlor Mak" element={<Admin />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}


