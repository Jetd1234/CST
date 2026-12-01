import { Link } from 'react-router-dom';

function formatDate(value) {
  if (!value) return 'ไม่ระบุวันที่';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'ไม่ระบุวันที่';

  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export default function OrderHistory({ orders = [] }) {
  const sortedOrders = [...orders].sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );

  return (
    <div className="min-h-screen bg-brand-dark px-4 py-10 text-white md:py-16">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-kanit font-bold">ประวัติการสั่งซื้อ</h1>
          <p className="mt-1 text-sm text-gray-400">รายการสั่งซื้อที่ทำจากเบราว์เซอร์นี้</p>
        </div>

        {sortedOrders.length === 0 ? (
          <div className="rounded-2xl border border-brand-border bg-brand-card p-10 text-center">
            <p className="text-gray-300">ยังไม่มีประวัติการสั่งซื้อ</p>
            <Link to="/#shop" className="mt-5 inline-flex rounded-lg bg-brand-red px-5 py-3 font-bold text-white hover:bg-red-700">
              ไปเลือกสินค้า
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedOrders.map((order) => (
              <article key={order.orderId} className="rounded-2xl border border-brand-border bg-brand-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-gray-500">เลขคำสั่งซื้อ</p>
                    <h2 className="mt-1 font-mono text-lg font-bold text-white">{order.orderId}</h2>
                    <p className="mt-1 text-sm text-gray-400">{formatDate(order.createdAt)}</p>
                  </div>
                  <span className="rounded-full border border-brand-red/40 bg-brand-red/10 px-3 py-1.5 text-sm font-bold text-red-300">
                    {order.status || 'รอดำเนินการ'}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap justify-between gap-3 border-t border-brand-border pt-4">
                  <div>
                    <p className="font-medium">{order.name || order.style}</p>
                    <p className="mt-1 text-sm text-gray-400">ไซซ์ {order.size}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-brand-red">฿{order.price}</p>
                    <Link
                      to={`/track?orderId=${encodeURIComponent(order.orderId)}`}
                      className="mt-2 inline-block text-sm text-blue-300 underline underline-offset-2 hover:text-blue-200"
                    >
                      ดูสถานะล่าสุด
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
