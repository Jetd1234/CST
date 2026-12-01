import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { verifyPin, trackOrder } from '../api';

export default function Track({ user, onStatusUpdate }) {
  const [searchParams] = useSearchParams();
  const initialOrderId = searchParams.get('orderId') || '';

  const [form, setForm] = useState({ orderId: initialOrderId, phone: '', pin: '' });
  const [orderData, setOrderData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [requirePin, setRequirePin] = useState(false); // 🔴 สลับโหมดต้องใช้ PIN หรือไม่

  // 🔴 ตรวจสอบว่าเป็นเจ้าของออเดอร์หรือไม่ ถ้าใช่ ไม่ต้องกรอก PIN
  const handleSearch = async (e) => {
    e.preventDefault();
    if (loading) return;
    
    setLoading(true); setError(''); setOrderData(null);

    // ถ้ามีการล็อกอินอยู่แล้ว ให้ลองดึงข้อมูลตรงๆ (ถือว่าเป็นเจ้าของ)
    if (user) {
      try {
        const auth = await verifyPin(form.orderId, form.phone, form.pin || '0000'); // ลองส่ง PIN เปล่าไป
        if (auth.status === 'success' && auth.trackToken) {
          const data = await trackOrder(form.orderId, auth.trackToken);
          if (data.status === 'success') {
            setOrderData(data.data);
            onStatusUpdate?.(form.orderId, data.data.status);
            setLoading(false);
            return;
          }
        }
      } catch (err) {
        // ถ้าดึงไม่ได้ ให้ผ่านไปกรอก PIN
      }
    }

    // ถ้าไม่ใช่เจ้าของ หรือดึงไม่ได้ ให้บังคับกรอก PIN
    if (!form.pin) {
      setRequirePin(true);
      setError('กรุณากรอก PIN เพื่อยืนยันตัวตน (คุณไม่ใช่อีเมลที่สั่งซื้อ)');
      setLoading(false);
      return;
    }

    try {
      const auth = await verifyPin(form.orderId, form.phone, form.pin);
      if (auth.status === 'success' && auth.trackToken) {
        const data = await trackOrder(form.orderId, auth.trackToken);
        if (data.status === 'success') {
          setOrderData(data.data);
          onStatusUpdate?.(form.orderId, data.data.status);
        }
        else setError('ไม่พบข้อมูลออเดอร์');
      } else {
        setError(auth.message || 'PIN หรือเบอร์โทรไม่ถูกต้อง');
      }
    } catch (err) {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark py-16 px-4">
      <div className="max-w-lg mx-auto">
        <h2 className="text-3xl font-kanit font-bold text-white mb-8 text-center">ติดตามคำสั่งซื้อ</h2>
        
        <form onSubmit={handleSearch} className="bg-brand-card p-6 rounded-2xl border border-brand-border space-y-4 mb-8">
          <input type="text" placeholder="รหัสออเดอร์ (CS69-XXXX)" required value={form.orderId} onChange={e => setForm({ ...form, orderId: e.target.value.toUpperCase() })} className="w-full bg-brand-dark border border-brand-border rounded-xl p-4 text-white" />
          <input type="tel" placeholder="เบอร์โทรศัพท์" required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full bg-brand-dark border border-brand-border rounded-xl p-4 text-white" />
          
          {requirePin && (
            <div className="bg-brand-red/10 border border-brand-red rounded-xl p-4">
              <p className="text-brand-red text-sm mb-2">⚠️ อีเมลของคุณไม่ตรงกับออเดอร์นี้ กรุณากรอก PIN</p>
              <input type="password" placeholder="PIN 4 หลัก" maxLength="4" value={form.pin} onChange={e => setForm({ ...form, pin: e.target.value })} className="w-full bg-brand-dark border border-brand-border rounded-xl p-4 text-white text-center tracking-widest text-xl" />
            </div>
          )}

          <button type="submit" disabled={loading} className="w-full bg-brand-red text-white font-bold py-4 rounded-xl disabled:opacity-50">
            {loading ? 'กำลังค้นหา...' : 'ตรวจสอบสถานะ'}
          </button>
        </form>

        {error && <div className="bg-red-900/30 border border-red-500 text-red-300 p-4 rounded-xl text-center mb-6">{error}</div>}

        {orderData && (
          <div className="bg-brand-card p-6 rounded-2xl border border-green-500/50">
            <h3 className="text-xl font-kanit text-green-400 mb-4">สถานะ: {orderData.status}</h3>
            <div className="space-y-2 bg-brand-dark p-4 rounded-xl">
              <p className="flex justify-between border-b border-brand-border pb-2"><span className="text-gray-500">สินค้า:</span> <span className="text-white">{orderData.style}</span></p>
              <p className="flex justify-between border-b border-brand-border pb-2"><span className="text-gray-500">ไซส์:</span> <span className="text-white">{orderData.size}</span></p>
              <p className="flex justify-between"><span className="text-gray-500">ชื่อสกรีน:</span> <span className="text-white">{orderData.backName || '-'}</span></p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
