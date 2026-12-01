import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

const CATALOG = [
  { id: 'เสื้อสี', name: 'เสื้อสี', price: 289, image: 'https://i.ibb.co/rf4K2Jkt/S-13025282.jpg' },
  { id: 'เสื้อวอลเลย์บอล', name: 'เสื้อวอลเลย์บอล', price: 289, image: 'https://i.ibb.co/LdC3mB3d/2.jpg' },
  { id: 'เสื้อบาสเกตบอล', name: 'เสื้อบาสเกตบอล', price: 279, image: 'https://i.ibb.co/fdJwVwpx/3.jpg' },
  { id: 'เสื้อฟุตบอล ม.ปลาย', name: 'เสื้อฟุตบอล ม.ปลาย', price: 289, image: 'https://i.ibb.co/N6ggpN9K/6.jpg' },
  { id: 'เสื้อฟุตบอล ม.ต้น', name: 'เสื้อฟุตบอล ม.ต้น', price: 289, image: 'https://i.ibb.co/JjzK1DwN/4.jpg' },
  { id: 'เสื้อผู้รักษาประตู ม.ต้น', name: 'เสื้อผู้รักษาประตู ม.ต้น', price: 289, image: 'https://i.ibb.co/jZ4sWpd5/5.jpg' },
  { id: 'เสื้อผู้รักษาประตู ม.ปลาย', name: 'เสื้อผู้รักษาประตู ม.ปลาย', price: 289, image: 'https://i.ibb.co/yFd3XFXk/7.jpg' },
  { id: 'กางเกงฟุตบอล ม.ต้น', name: 'กางเกง ม.ต้น', price: 149, image: 'https://i.ibb.co/b5Cs2rxq/CS1.jpg' },
  { id: 'กางเกงฟุตบอล ม.ต้น (ผู้รักษาประตู)', name: 'กางเกง ม.ต้น (ประตู)', price: 149, image: 'https://i.ibb.co/N62pHKcZ/CS1-1.jpg' },
  { id: 'กางเกงฟุตบอล ม.ปลาย', name: 'กางเกง ม.ปลาย', price: 149, image: 'https://i.ibb.co/TxV7xH2z/CS2.jpg' },
  { id: 'กางเกงฟุตบอล ม.ปลาย (ผู้รักษาประตู)', name: 'กางเกง ม.ปลาย (ประตู)', price: 149, image: 'https://i.ibb.co/8LZ5v9my/CS2-1.jpg' },
];
const SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL'];

export default function Product({ cart, setCart }) {
  const { id = 'เสื้อสี' } = useParams();
  const navigate = useNavigate();
  const product = useMemo(() => CATALOG.find((item) => item.id === decodeURIComponent(id)) || CATALOG[0], [id]);
  const [size, setSize] = useState('M');
  const [printOption, setPrintOption] = useState('both');
  const [backName, setBackName] = useState('');
  const [backNumber, setBackNumber] = useState('');
  const isAvailable = product.id === 'เสื้อสี';
  const isPants = product.id.startsWith('กางเกง');
  const needsName = printOption === 'both' || printOption === 'name';
  const needsNumber = printOption === 'both' || printOption === 'number';
  const extraPrice = ['2XL', '3XL', '4XL', '5XL', '6XL'].includes(size) ? 10 : 0;
  const totalPrice = product.price + extraPrice;

  const addToCart = () => {
    if (!isAvailable) return;
    if (!isPants && needsName && !backName.trim()) return alert('กรุณากรอกชื่อสกรีน');
    if ((isPants || needsNumber) && !backNumber.trim()) return alert('กรุณากรอกเบอร์เสื้อ');
    const item = {
      cartId: Date.now() + Math.random(), style: product.id, name: product.name,
      image: product.image, price: totalPrice, basePrice: product.price, extraPrice,
      size, printOption: isPants ? 'none' : printOption,
      backName: !isPants && needsName ? backName.trim().toUpperCase() : '',
      backNumber: isPants || needsNumber ? backNumber.trim() : '',
      isPrinted: !isPants && printOption !== 'none',
    };
    setCart([...(cart || []), item]);
    navigate('/cart');
  };

  return <div className="min-h-screen bg-brand-dark px-4 py-8 text-white md:py-12">
    <div className="mx-auto max-w-6xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-400"><p><Link to="/" className="hover:text-white">หน้าแรก</Link> / รายละเอียดสินค้า</p><Link to="/#shop" className="rounded-lg border border-brand-border px-4 py-2 hover:border-brand-red">กลับไปเลือกสินค้า</Link></div>
      <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_.9fr] lg:gap-9">
        <div className="rounded-2xl border border-brand-border bg-brand-card p-3"><img src={product.image} alt={product.name} className="max-h-[76vh] w-full rounded-xl bg-black object-contain"/><p className="mt-3 text-center text-sm text-gray-400">ภาพสินค้าจริง</p></div>
        <section className="rounded-2xl border border-brand-border bg-brand-card p-5 md:p-7">
          <p className="text-xs font-semibold tracking-[.18em] text-red-300">CHIANGSAEN PRE-ORDER</p><h1 className="mt-2 text-3xl font-bold font-kanit">{product.name}</h1><p className="mt-2 text-2xl font-bold text-brand-red">฿{product.price}</p><p className="mt-1 text-sm text-gray-400">เลือกไซซ์และกรอกข้อมูลสกรีนด้านหลัง</p>
          {!isAvailable && <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">สินค้านี้หมดช่วงพรีออเดอร์แล้ว ขณะนี้เปิดสั่งเฉพาะเสื้อสี</div>}
          <label className="mb-2 mt-6 block font-semibold">ไซซ์</label><div className="grid grid-cols-5 gap-2">{SIZES.map((value) => <button type="button" key={value} onClick={() => setSize(value)} className={`rounded-lg border py-2.5 font-semibold transition ${size === value ? 'border-brand-red bg-brand-red text-white' : 'border-brand-border bg-brand-dark hover:border-gray-500'}`}>{value}</button>)}</div>{extraPrice > 0 && <p className="mt-2 text-xs text-amber-300">ไซซ์ 2XL ขึ้นไปเพิ่ม 10 บาท · รวม ฿{totalPrice}</p>}
          {!isPants && <><h2 className="mb-3 mt-6 font-semibold">การสกรีนด้านหลัง</h2><div className="grid gap-2 text-sm text-gray-200">{[['both','สกรีนชื่อและเบอร์'],['name','สกรีนแค่ชื่อ'],['number','สกรีนแค่เบอร์'],['none','ไม่สกรีน']].map(([value, label]) => <label key={value} className="flex cursor-pointer items-center gap-2"><input type="radio" name="printOption" value={value} checked={printOption === value} onChange={() => setPrintOption(value)} className="accent-brand-red"/>{label}</label>)}</div></>}
          {needsName && !isPants && <label className="mt-5 block text-sm font-medium">ชื่อสกรีน (A–Z, 0–9 ไม่เกิน 12 ตัว)<input value={backName} onChange={(event) => setBackName(event.target.value.replace(/[^a-z0-9 ]/gi, '').slice(0, 12))} placeholder="เช่น MESSI" maxLength={12} className="mt-2 w-full rounded-lg border border-brand-border bg-brand-dark p-3 text-white outline-none focus:border-brand-red"/></label>}
          {(needsNumber || isPants) && <label className="mt-4 block text-sm font-medium">เบอร์เสื้อ (0–999)<input value={backNumber} inputMode="numeric" onChange={(event) => setBackNumber(event.target.value.replace(/\D/g, '').slice(0, 3))} placeholder="เช่น 10" maxLength={3} className="mt-2 w-full rounded-lg border border-brand-border bg-brand-dark p-3 text-white outline-none focus:border-brand-red"/></label>}
          <button type="button" disabled={!isAvailable} onClick={addToCart} className="mt-7 w-full rounded-xl bg-brand-red py-4 font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-700">{isAvailable ? `เพิ่มลงตะกร้า · ฿${totalPrice}` : 'หมดช่วงพรีออเดอร์'}</button>
        </section>
      </div>
    </div>
  </div>;
}
