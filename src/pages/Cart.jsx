import { Link } from 'react-router-dom';

function getPrintDescription(item) {
  const details = [];
  if (item.backName) details.push(item.backName);
  if (item.backNumber) details.push(`#${item.backNumber}`);
  return details.length ? details.join(' · ') : 'ไม่สกรีน';
}

export default function Cart({ cart, setCart }) {
  const total = cart.reduce((sum, item) => sum + Number(item.price || 0), 0);

  const removeItem = (cartId) => {
    setCart((previous) => previous.filter((item) => item.cartId !== cartId));
  };

  return (
    <div className="min-h-screen bg-brand-dark px-4 py-10 text-white md:py-16">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-kanit font-bold">ตะกร้าสินค้า</h1>
            <p className="mt-1 text-sm text-gray-400">มีสินค้า {cart.length} รายการ</p>
          </div>
          <Link to="/#shop" className="rounded-lg border border-brand-border px-4 py-2 text-sm text-gray-200 hover:border-brand-red">
            เลือกสินค้าต่อ
          </Link>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-2xl border border-brand-border bg-brand-card p-10 text-center">
            <p className="text-lg text-gray-300">ยังไม่มีสินค้าในตะกร้า</p>
            <Link to="/#shop" className="mt-5 inline-flex rounded-lg bg-brand-red px-5 py-3 font-bold text-white hover:bg-red-700">
              ไปเลือกสินค้า
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-3">
              {cart.map((item) => (
                <article key={item.cartId} className="flex gap-4 rounded-2xl border border-brand-border bg-brand-card p-4">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="h-24 w-24 shrink-0 rounded-lg bg-black object-contain sm:h-28 sm:w-28" />
                  ) : (
                    <div className="h-24 w-24 shrink-0 rounded-lg bg-black sm:h-28 sm:w-28" />
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="font-bold text-white">{item.name}</h2>
                    <p className="mt-1 text-sm text-gray-400">ไซซ์ {item.size}</p>
                    <p className="text-sm text-gray-400">{getPrintDescription(item)}</p>
                    <p className="mt-2 font-bold text-brand-red">฿{item.price}</p>
                  </div>
                  <button type="button" onClick={() => removeItem(item.cartId)} className="self-start rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-red-500/10">
                    ลบ
                  </button>
                </article>
              ))}
            </div>

            <aside className="h-fit rounded-2xl border border-brand-border bg-brand-card p-5 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold">สรุปคำสั่งซื้อ</h2>
              <div className="mt-5 flex justify-between border-t border-brand-border pt-4">
                <span className="text-gray-400">รวมทั้งหมด</span>
                <span className="text-2xl font-bold text-brand-red">฿{total}</span>
              </div>
              <Link to="/#shop" className="mt-5 block rounded-lg bg-brand-red px-4 py-3 text-center font-bold text-white hover:bg-red-700">
                กลับไปกรอกข้อมูลและชำระเงิน
              </Link>
              <p className="mt-3 text-center text-xs text-gray-500">สินค้าจะยังอยู่ในตะกร้าเมื่อกลับไปหน้าแรก</p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
