import { useState, useEffect } from 'react';
import { createOrder } from '../api';
import Tesseract from 'tesseract.js';
import { useNavigate } from 'react-router-dom';

const HERO_IMAGES = [
  'https://i.ibb.co/Ly8g4L5/S-30285882.jpg',
  'https://i.ibb.co/5gg1SSVm/S-30285880.jpg',
  'https://i.ibb.co/dwmk7mtr/S-30285938.jpg',
];

const SHIRTS = [
  { id: 'เสื้อสี', name: 'เสื้อสี', price: 289, image: 'https://i.ibb.co/rf4K2Jkt/S-13025282.jpg' },
  { id: 'เสื้อวอลเลย์บอล', name: 'เสื้อวอลเลย์บอล', price: 289, image: 'https://i.ibb.co/LdC3mB3d/2.jpg' },
  { id: 'เสื้อบาสเกตบอล', name: 'เสื้อบาสเกตบอล', price: 279, image: 'https://i.ibb.co/fdJwVwpx/3.jpg' },
  { id: 'เสื้อฟุตบอล ม.ปลาย', name: 'เสื้อฟุตบอล ม.ปลาย', price: 289, image: 'https://i.ibb.co/N6ggpN9K/6.jpg' },
  { id: 'เสื้อฟุตบอล ม.ต้น', name: 'เสื้อฟุตบอล ม.ต้น', price: 289, image: 'https://i.ibb.co/JjzK1DwN/4.jpg' },
  { id: 'เสื้อผู้รักษาประตู ม.ต้น', name: 'เสื้อผู้รักษาประตู ม.ต้น', price: 289, image: 'https://i.ibb.co/jZ4sWpd5/5.jpg' },
  { id: 'เสื้อผู้รักษาประตู ม.ปลาย', name: 'เสื้อผู้รักษาประตู ม.ปลาย', price: 289, image: 'https://i.ibb.co/yFd3XFXk/7.jpg' },
];

const PANTS = [
  { id: 'กางเกงฟุตบอล ม.ต้น', name: 'กางเกง ม.ต้น', price: 149, image: 'https://i.ibb.co/b5Cs2rxq/CS1.jpg' },
  { id: 'กางเกงฟุตบอล ม.ต้น (ผู้รักษาประตู)', name: 'กางเกง ม.ต้น (ประตู)', price: 149, image: 'https://i.ibb.co/N62pHKcZ/CS1-1.jpg' },
  { id: 'กางเกงฟุตบอล ม.ปลาย', name: 'กางเกง ม.ปลาย', price: 149, image: 'https://i.ibb.co/TxV7xH2z/CS2.jpg' },
  { id: 'กางเกงฟุตบอล ม.ปลาย (ผู้รักษาประตู)', name: 'กางเกง ม.ปลาย (ประตู)', price: 149, image: 'https://i.ibb.co/8LZ5v9my/CS2-1.jpg' },
];

const TEAMS = [
  {
    id: 'เชียงแสน',
    name: 'เชียงแสน (แดง)',
    color: '#ef4444',
    rooms: ['1/5', '1/6', '1/15', '1/16', '2/4', '2/9', '2/10', '3/3', '3/13', '3/14', '4/3', '4/7', '4/8', '5/1', '5/6', '5/7', '5/16', '6/3', '6/10', '6/11'],
  },
  {
    id: 'อยุธยา',
    name: 'อยุธยา (ชมพู)',
    color: '#ec4899',
    rooms: ['1/2', '1/9', '1/12', '2/3', '2/6', '2/13', '2/16', '3/1', '3/7', '3/10', '3/17', '4/4', '4/11', '4/14', '4/17', '5/3', '5/10', '5/13', '6/4', '6/7', '6/14'],
  },
  {
    id: 'อู่ทอง',
    name: 'อู่ทอง (ม่วง)',
    color: '#8b5cf6',
    rooms: ['1/3', '1/8', '1/13', '2/2', '2/7', '2/12', '2/17', '3/6', '3/11', '3/16', '4/1', '4/5', '4/10', '4/15', '5/4', '5/9', '5/14', '6/1', '6/12', '6/13'],
  },
  {
    id: 'สุโขทัย',
    name: 'สุโขทัย (ฟ้า)',
    color: '#0ea5e9',
    rooms: ['1/4', '1/7', '1/14', '2/1', '2/8', '2/11', '3/2', '3/5', '3/12', '3/15', '4/6', '4/9', '4/16', '5/5', '5/8', '5/15', '5/17', '6/2', '6/9', '6/16', '6/17'],
  },
  {
    id: 'รัตนโกสินทร์',
    name: 'รัตนโกสินทร์ (เขียว)',
    color: '#22c55e',
    rooms: ['1/1', '1/10', '1/11', '1/17', '2/5', '2/14', '2/15', '3/4', '3/8', '3/9', '4/2', '4/12', '4/13', '5/2', '5/11', '5/12', '6/5', '6/6', '6/8', '6/15'],
  },
];

const SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL'];
const DRAFT_KEY = 'chiangsaen_cart_draft';
const PREORDER_TARGET = new Date('2026-12-03T15:00:00+07:00').getTime();

function getTimeLeft() {
  const remaining = Math.max(PREORDER_TARGET - Date.now(), 0);

  return {
    days: Math.floor(remaining / (1000 * 60 * 60 * 24)),
    hours: Math.floor((remaining / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((remaining / (1000 * 60)) % 60),
    seconds: Math.floor((remaining / 1000) % 60),
  };
}

function getPrintDescription(item) {
  const details = [];
  if (item.backName) details.push(item.backName);
  if (item.backNumber) details.push(`#${item.backNumber}`);
  return details.length ? details.join(' · ') : 'ไม่สกรีน';
}

const PAYMENT_QR_URL = 'https://i.ibb.co/BHWWxxS5/504428-EA-93-A3-42-BB-9-D2-A-A77-FFF80-C997.jpg';

function PaymentQr({ amount }) {
  return (
    <section className="mb-5 rounded-xl border border-brand-border bg-brand-dark p-4">
      <h3 className="text-center font-bold text-white">สแกนจ่ายผ่านธนาคารกสิกรไทย</h3>
      <a href={PAYMENT_QR_URL} target="_blank" rel="noreferrer" className="mx-auto mt-3 block w-fit rounded-xl bg-white p-2">
        <img src={PAYMENT_QR_URL} alt="QR Code สำหรับชำระเงิน ธนาคารกสิกรไทย" className="h-48 w-48 object-contain sm:h-56 sm:w-56" />
      </a>
      <div className="mt-3 space-y-1 text-center text-sm">
        <p className="text-gray-300">บัญชี: <span className="font-semibold text-white">น.ส.สุจิตตา อุทัยมา</span></p>
        <p className="text-gray-300">เลขบัญชี: <span className="font-semibold tracking-wide text-white">169-1-44534-4</span></p>
        <p className="pt-1 text-gray-400">ยอดที่ต้องชำระ <span className="text-lg font-bold text-brand-red">฿{Number(amount || 0).toLocaleString('th-TH')}</span></p>
      </div>
    </section>
  );
}

export default function Home({ user, setCartCount, cart, setCart, onOrdersCreated }) {
  const navigate = useNavigate();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);
  const [showCustomizer, setShowCustomizer] = useState(false);

  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [savedDraft, setSavedDraft] = useState(null);

  const [tab, setTab] = useState('shirt');
  const [selectedItem, setSelectedItem] = useState(SHIRTS[0]);
  const [size, setSize] = useState('M');
  const [printOption, setPrintOption] = useState('both');
  const [backName, setBackName] = useState('');
  const [backNumber, setBackNumber] = useState('');

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    pin: '',
    team: '',
    room: '',
    seatPrefix: 'ก',
    seatNumber: '',
  });

  const [slipDataUrl, setSlipDataUrl] = useState(null);
  const [ocrStatus, setOcrStatus] = useState('');
  const [ocrMessage, setOcrMessage] = useState('');

  const [step, setStep] = useState(1);
  const [orderIdResult, setOrderIdResult] = useState('');
  const [loading, setLoading] = useState(false);

  const downloadOrderTicket = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 640;
    const context = canvas.getContext('2d');
    if (!context) return;

    const background = context.createLinearGradient(0, 0, 1200, 640);
    background.addColorStop(0, '#26090b');
    background.addColorStop(1, '#111111');
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#d92d32';
    context.lineWidth = 8;
    context.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);
    context.fillStyle = '#d92d32';
    context.fillRect(24, 24, canvas.width - 48, 14);

    context.fillStyle = '#ffffff';
    context.font = 'bold 48px sans-serif';
    context.fillText('CHIANGSAEN PRE-ORDER', 72, 120);
    context.fillStyle = '#b8b8b8';
    context.font = '28px sans-serif';
    context.fillText('บัตรยืนยันคำสั่งซื้อ · เก็บภาพนี้ไว้ติดตามสถานะ', 72, 170);

    context.fillStyle = '#999999';
    context.font = '24px sans-serif';
    context.fillText('หมายเลขคำสั่งซื้อ', 72, 270);
    context.fillStyle = '#ff4248';
    context.font = 'bold 66px monospace';
    context.fillText(String(orderIdResult || '-'), 72, 350);

    context.strokeStyle = 'rgba(255,255,255,0.18)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(72, 405);
    context.lineTo(1128, 405);
    context.stroke();

    context.fillStyle = '#ffffff';
    context.font = 'bold 30px sans-serif';
    context.fillText(`${form.firstName || ''} ${form.lastName || ''}`.trim() || 'ลูกค้า Chiangsaen', 72, 470);
    context.fillStyle = '#b8b8b8';
    context.font = '24px sans-serif';
    context.fillText('สถานะเริ่มต้น: รอตรวจสอบสลิป', 72, 525);
    context.textAlign = 'right';
    context.fillText(new Intl.DateTimeFormat('th-TH', { dateStyle: 'long' }).format(new Date()), 1128, 580);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Chiangsaen-${orderIdResult || 'order'}.png`;
      link.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % HERO_IMAGES.length);
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const draftStr = localStorage.getItem(DRAFT_KEY);
    if (!draftStr) return;

    try {
      const draft = JSON.parse(draftStr);

      if (draft.form?.firstName || draft.slipDataUrl) {
        setSavedDraft(draft);
        setShowRestoreModal(true);
      }
    } catch (error) {
      // ข้ามข้อมูลร่างที่อ่านไม่ได้
    }
  }, []);

  useEffect(() => {
    if (step === 3) return;

    if (cart.length > 0 || form.firstName || slipDataUrl) {
      const draft = {
        cart,
        form,
        slipDataUrl,
        tab,
        selectedItem,
        size,
        printOption,
        wantPrint: printOption !== 'none',
        backName,
        backNumber,
      };

      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    }
  }, [cart, form, slipDataUrl, tab, selectedItem, size, printOption, backName, backNumber, step]);

  useEffect(() => {
    setCartCount(cart.length);
  }, [cart, setCartCount]);

  const restoreDraft = () => {
    if (savedDraft) {
      setCart(savedDraft.cart || []);
      setForm(savedDraft.form || {
        firstName: '',
        lastName: '',
        phone: '',
        pin: '',
        team: '',
        room: '',
        seatPrefix: 'ก',
        seatNumber: '',
      });
      setSlipDataUrl(savedDraft.slipDataUrl || null);

      if (savedDraft.tab) setTab(savedDraft.tab);
      if (savedDraft.selectedItem) setSelectedItem(savedDraft.selectedItem);
      if (savedDraft.size) setSize(savedDraft.size);
      if (savedDraft.printOption) {
        setPrintOption(savedDraft.printOption);
      } else if (savedDraft.wantPrint !== undefined) {
        setPrintOption(savedDraft.wantPrint ? 'both' : 'none');
      }

      setBackName(savedDraft.backName || '');
      setBackNumber(savedDraft.backNumber || '');
    }

    setShowRestoreModal(false);
  };

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setShowRestoreModal(false);
    setSavedDraft(null);
  };

  const getCurrentPrice = () => {
    const extra = ['2XL', '3XL', '4XL', '5XL', '6XL'].includes(size) ? 10 : 0;

    return {
      base: selectedItem.price,
      extra,
      total: selectedItem.price + extra,
    };
  };

  const currentPrice = getCurrentPrice();
  const totalPrice = cart.reduce((sum, item) => sum + item.price, 0);
  const isPants = selectedItem.id.includes('กางเกง');
  const needsName = printOption === 'both' || printOption === 'name';
  const needsNumber = printOption === 'both' || printOption === 'number';
  const hasPrint = printOption !== 'none';

  const handleSelectTeam = (teamId) => {
    setForm({ ...form, team: teamId, room: '', seatNumber: '' });
  };

  const addToCart = () => {
    if (selectedItem.id !== 'เสื้อสี') {
      return alert('สินค้านี้หมดช่วงพรีออเดอร์แล้ว ขณะนี้เปิดสั่งเฉพาะเสื้อสี');
    }

    if (!isPants && needsName && !backName.trim()) {
      return alert('กรุณากรอกชื่อสกรีน');
    }

    if ((isPants || (!isPants && needsNumber)) && !backNumber) {
      return alert('กรุณากรอกเบอร์หลัง');
    }

    const newItem = {
      cartId: Date.now(),
      style: selectedItem.id,
      name: selectedItem.name,
      image: selectedItem.image,
      price: currentPrice.total,
      basePrice: currentPrice.base,
      extraPrice: currentPrice.extra,
      size,
      printOption: isPants ? 'none' : printOption,
      backName: !isPants && needsName ? backName.trim() : '',
      backNumber: isPants || (!isPants && needsNumber) ? backNumber : '',
      isPrinted: !isPants && hasPrint,
    };

    setCart([...cart, newItem]);
    setBackName('');
    setBackNumber('');
    setShowCustomizer(false);
    alert('เพิ่มลงตะกร้าแล้ว');
  };

  const removeFromCart = (cartId) => {
    setCart(cart.filter((item) => item.cartId !== cartId));
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = async () => {
      setSlipDataUrl(reader.result);
      setOcrStatus('loading');
      setOcrMessage('กำลังอ่านข้อมูลจากสลิป...');

      try {
        const result = await Tesseract.recognize(file, 'eng+tha', {
          logger: (message) => {
            if (message.status === 'recognizing text') {
              setOcrMessage(`กำลังอ่าน... ${Math.round(message.progress * 100)}%`);
            }
          },
        });

        const amounts = result.data.text.match(/\b\d{1,5}(\.\d{2})?\b/g) || [];
        const expected = totalPrice;

        if (amounts.some((amount) => Math.floor(Number(amount)) === expected)) {
          setOcrStatus('success');
          setOcrMessage(`ตรวจพบยอดเงิน ฿${expected} ตรงกับยอดสั่งซื้อ`);
        } else {
          setOcrStatus('mismatch');
          setOcrMessage(
            `อ่านยอดได้: [${amounts.slice(0, 3).join(', ')}...] ต้องชำระ ฿${expected} (ส่งให้แอดมินตรวจได้)`
          );
        }
      } catch (error) {
        setOcrStatus('error');
        setOcrMessage('อ่านสลิปไม่สำเร็จ กรุณาส่งให้แอดมินตรวจสอบ');
      }
    };

    reader.readAsDataURL(file);
  };

  const isFormValid =
    form.firstName.trim() !== '' &&
    form.lastName.trim() !== '' &&
    form.phone.trim() !== '' &&
    form.pin.length === 4 &&
    form.team !== '' &&
    form.room !== '' &&
    form.seatNumber !== '' &&
    slipDataUrl !== null;

  const handleGoToPreview = (event) => {
    event.preventDefault();

    if (!isFormValid) {
      return alert('กรุณากรอกข้อมูลให้ครบทุกช่องและแนบสลิป');
    }

    if (cart.length === 0) {
      return alert('ไม่มีสินค้าในตะกร้า');
    }

    setStep(2);
    window.scrollTo(0, 0);
  };

  const handleSubmitOrder = async () => {
    if (cart.some((item) => item.style !== 'เสื้อสี')) {
      alert('ในตะกร้ามีสินค้าที่หมดช่วงพรีออเดอร์แล้ว กรุณานำสินค้าอื่นออก เหลือเฉพาะเสื้อสี');
      return;
    }
    setLoading(true);

    try {
      const slipBase64 = slipDataUrl.split(',')[1];
      const customerEmail = user ? user.email : 'test@chiangsaen.com';
      const fullName = `${form.firstName} ${form.lastName}`;
      const classRoomFull = `ม.${form.room} เลขที่ ${form.seatPrefix}${form.seatNumber}`;
      const teamFullName = TEAMS.find((team) => team.id === form.team)?.name || form.team;

      let lastOrderId = '';

      for (const item of cart) {
        const orderData = {
          fullName,
          classRoom: classRoomFull,
          phone: form.phone,
          pin: form.pin,
          style: item.style,
          size: item.size,
          printOption: item.printOption || (item.backName && item.backNumber ? 'both' : item.backName ? 'name' : item.backNumber ? 'number' : 'none'),
          backName: item.backName,
          backNumber: item.backNumber,
          teamColor: teamFullName,
          slipBase64,
          slipFilename: 'slip.jpg',
          expectedAmount: item.price,
          customerEmail,
        };

        const response = await createOrder(orderData);

        if (response.status === 'error') {
          throw new Error(response.message);
        }

        lastOrderId = response.orderId;
        onOrdersCreated?.([{
          orderId: response.orderId,
          name: item.name,
          style: item.style,
          size: item.size,
          price: item.price,
          createdAt: new Date().toISOString(),
          status: response.orderStatus || response.statusText || 'รอดำเนินการ',
        }]);
      }

      setOrderIdResult(lastOrderId);
      setCart([]);
      setStep(3);
      localStorage.removeItem(DRAFT_KEY);
      window.scrollTo(0, 0);
    } catch (error) {
      alert(error.message || 'เกิดข้อผิดพลาด');
    } finally {
      setLoading(false);
    }
  };

  const RestoreModal = () => {
    if (!showRestoreModal) return null;

    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <div className="bg-brand-card border border-brand-border p-6 rounded-2xl max-w-sm w-full text-center">
          <h3 className="text-xl font-kanit text-white mb-2">พบข้อมูลค้างไว้</h3>
          <p className="text-gray-400 text-sm mb-6">
            ต้องการกู้คืนข้อมูล ตะกร้า และสลิปหรือไม่?
          </p>
          <div className="flex gap-3">
            <button
              onClick={clearDraft}
              className="flex-1 bg-brand-border text-white py-3 rounded-xl font-bold"
            >
              เริ่มใหม่
            </button>
            <button
              onClick={restoreDraft}
              className="flex-1 bg-brand-red text-white py-3 rounded-xl font-bold"
            >
              กู้คืน
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (step === 3) {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center p-4">
        <div className="bg-brand-card p-8 rounded-3xl border border-green-500/50 text-center max-w-md w-full">
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-kanit text-white mb-2">สั่งซื้อสำเร็จ!</h2>
          <p className="text-gray-400 mb-6">
            กรุณาเก็บเลขออเดอร์ไว้เพื่อติดตามสถานะ
          </p>
          <div className="bg-brand-dark p-4 rounded-xl border border-brand-border mb-6">
            <p className="text-sm text-gray-500 mb-1">เลขออเดอร์ของคุณ</p>
            <p className="text-3xl font-mono font-bold text-brand-red tracking-wider">
              {orderIdResult}
            </p>
          </div>
          <button
            type="button"
            onClick={downloadOrderTicket}
            className="w-full border border-brand-red/60 text-red-300 font-bold py-3 rounded-xl mb-3 hover:bg-brand-red/10 transition"
          >
            ดาวน์โหลดบัตรออเดอร์
          </button>
          <button
            onClick={() => navigate(`/track?orderId=${orderIdResult}`)}
            className="w-full bg-brand-red text-white font-bold py-4 rounded-xl mb-3"
          >
            ไปหน้าติดตามสถานะ
          </button>
          <button
            onClick={() => window.location.href = '/'}
            className="w-full bg-brand-border text-white font-bold py-4 rounded-xl"
          >
            กลับหน้าหลัก
          </button>
        </div>
      </div>
    );
  }

  if (step === 2) {
    const teamInfo = TEAMS.find((team) => team.id === form.team);

    return (
      <div className="min-h-screen bg-brand-dark py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-kanit text-white mb-6 text-center">
            ตรวจสอบข้อมูลก่อนยืนยัน
          </h1>

          <div className="bg-brand-card rounded-2xl border border-brand-border p-6 mb-6">
            <h2 className="text-lg font-bold text-white mb-4 border-b border-brand-border pb-2">
              ข้อมูลผู้สั่ง
            </h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">ชื่อ-นามสกุล:</span>
                <span className="text-white block">{form.firstName} {form.lastName}</span>
              </div>
              <div>
                <span className="text-gray-500">เบอร์โทร:</span>
                <span className="text-white block">{form.phone}</span>
              </div>
              <div>
                <span className="text-gray-500">คณะสี:</span>
                <span className="text-white block flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: teamInfo?.color }} />
                  {teamInfo?.name}
                </span>
              </div>
              <div>
                <span className="text-gray-500">ห้องเรียน/เลขที่:</span>
                <span className="text-white block">
                  ม.{form.room} เลขที่ {form.seatPrefix}{form.seatNumber}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-brand-card rounded-2xl border border-brand-border p-6 mb-6">
            <h2 className="text-lg font-bold text-white mb-4 border-b border-brand-border pb-2">
              รายการสินค้า
            </h2>
            <div className="space-y-3">
              {cart.map((item) => (
                <div key={item.cartId} className="flex justify-between items-center bg-brand-dark p-3 rounded-lg">
                  <div>
                    <p className="text-white font-bold">{item.name}</p>
                    <p className="text-gray-400 text-xs">ไซซ์ {item.size} · {getPrintDescription(item)}</p>
                  </div>
                  <p className="text-brand-red font-bold">฿{item.price}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-brand-card rounded-2xl border border-brand-border p-6 mb-8">
            <h2 className="text-lg font-bold text-white mb-4 border-b border-brand-border pb-2">
              หลักฐานการชำระเงิน
            </h2>
            <PaymentQr amount={totalPrice} />
            {slipDataUrl && (
              <img src={slipDataUrl} alt="slip" className="max-h-60 mx-auto rounded-lg mb-4" />
            )}
            <p className={`text-sm text-center ${ocrStatus === 'success' ? 'text-green-400' : 'text-yellow-400'}`}>
              {ocrMessage}
            </p>
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-brand-border">
              <span className="text-gray-400 font-bold">ยอดรวมทั้งหมด</span>
              <span className="text-brand-red font-kanit font-bold text-3xl">฿{totalPrice}</span>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => setStep(1)}
              className="flex-1 bg-brand-border text-white font-bold py-4 rounded-xl"
            >
              แก้ไขข้อมูล
            </button>
            <button
              onClick={handleSubmitOrder}
              disabled={loading}
              className="flex-[2] bg-brand-red text-white font-bold py-4 rounded-xl disabled:opacity-50"
            >
              {loading ? 'กำลังบันทึก...' : 'ยืนยันการสั่งซื้อ'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const selectedTeamData = TEAMS.find((team) => team.id === form.team);
  const roomsLow = selectedTeamData?.rooms.filter((room) => Number(room.split('/')[0]) <= 3) || [];
  const roomsHigh = selectedTeamData?.rooms.filter((room) => Number(room.split('/')[0]) >= 4) || [];

  const countdownText = `${timeLeft.days} วัน ${String(timeLeft.hours).padStart(2, '0')}:${String(timeLeft.minutes).padStart(2, '0')}:${String(timeLeft.seconds).padStart(2, '0')}`;

  return (
    <>
      <RestoreModal />

      {showCustomizer && (
        <div className="fixed inset-0 z-[90] overflow-y-auto bg-brand-dark">
          <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
            <button
              type="button"
              onClick={() => setShowCustomizer(false)}
              className="mb-6 rounded-lg border border-brand-border px-4 py-2 text-white hover:border-brand-red"
            >
              ← กลับไปเลือกสินค้า
            </button>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="space-y-4">
                <div className="flex min-h-[360px] items-center justify-center rounded-2xl border border-brand-border bg-brand-card p-4 md:min-h-[520px]">
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.name}
                    className="max-h-[500px] w-full object-contain"
                  />
                </div>
                <p className="text-center text-sm text-gray-400">ภาพสินค้าจริง</p>
              </div>

              <div className="rounded-2xl border border-brand-border bg-brand-card p-5 md:p-7">
                <h1 className="text-3xl font-kanit font-bold text-white">{selectedItem.name}</h1>
                <p className="mt-2 text-2xl font-bold text-brand-red">฿{currentPrice.total}</p>
                <p className="mt-1 text-sm text-gray-400">เลือกไซซ์และใส่ชื่อกับเบอร์ด้านหลัง</p>

                <h2 className="mb-3 mt-7 font-bold text-white">ไซซ์</h2>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {SIZES.map((itemSize) => (
                    <button
                      key={itemSize}
                      type="button"
                      onClick={() => setSize(itemSize)}
                      className={`rounded-lg border py-3 font-bold ${size === itemSize ? 'border-brand-red bg-brand-red text-white' : 'border-brand-border bg-brand-dark text-gray-300'}`}
                    >
                      {itemSize}
                    </button>
                  ))}
                </div>

                {currentPrice.extra > 0 && (
                  <p className="mt-3 text-sm text-yellow-400">
                    ไซซ์ {size} เพิ่ม ฿10 (รวม ฿{currentPrice.total})
                  </p>
                )}

                {!isPants && (
                  <>
                    <div className="mt-6 grid grid-cols-2 gap-2 text-sm text-white">
                      {[
                        ['both', 'สกรีนชื่อและเบอร์'],
                        ['name', 'สกรีนชื่ออย่างเดียว'],
                        ['number', 'สกรีนเบอร์อย่างเดียว'],
                        ['none', 'ไม่สกรีน'],
                      ].map(([value, label]) => (
                        <label key={value} className="flex items-center gap-2 rounded-lg border border-brand-border bg-brand-dark p-3">
                          <input
                            type="radio"
                            name="printOption"
                            checked={printOption === value}
                            onChange={() => setPrintOption(value)}
                          />
                          {label}
                        </label>
                      ))}
                    </div>

                    {(needsName || needsNumber) && (
                      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {needsName && (
                          <label className="text-sm text-gray-300">
                            ชื่อด้านหลัง
                            <input
                              value={backName}
                              maxLength={12}
                              onChange={(event) => setBackName(event.target.value)}
                              placeholder="เช่น MESSI"
                              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-dark p-3 text-white outline-none focus:border-brand-red"
                            />
                          </label>
                        )}
                        {needsNumber && (
                          <label className="text-sm text-gray-300">
                            เบอร์เสื้อ
                            <input
                              value={backNumber}
                              inputMode="numeric"
                              maxLength={3}
                              onChange={(event) => setBackNumber(event.target.value.replace(/\D/g, '').slice(0, 3))}
                              placeholder="เช่น 10"
                              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-dark p-3 text-white outline-none focus:border-brand-red"
                            />
                          </label>
                        )}
                      </div>
                    )}
                  </>
                )}

                {isPants && (
                  <label className="mt-5 block text-sm text-gray-300">
                    เบอร์เสื้อ
                    <input
                      value={backNumber}
                      inputMode="numeric"
                      maxLength={3}
                      onChange={(event) => setBackNumber(event.target.value.replace(/\D/g, '').slice(0, 3))}
                      placeholder="เช่น 10"
                      className="mt-2 w-full rounded-lg border border-brand-border bg-brand-dark p-3 text-white outline-none focus:border-brand-red"
                    />
                  </label>
                )}

                <button
                  type="button"
                  onClick={addToCart}
                  className="mt-6 w-full rounded-xl bg-brand-red py-4 font-bold text-white transition hover:bg-red-700"
                >
                  เพิ่มลงตะกร้า · ฿{currentPrice.total}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="min-h-screen bg-brand-dark relative">
        <section
  className={`relative w-full overflow-hidden bg-black transition-[height] duration-700 ease-in-out ${
    isScrolled
      ? 'h-[38vh] min-h-[260px] max-h-[480px]'
      : 'h-[85vh] min-h-[500px] max-h-[900px]'
  }`}
>
  {HERO_IMAGES.map((img, index) => (
    <div
      key={index}
      className={`absolute inset-0 transition-opacity duration-1000 ${
        index === currentSlide ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <img
        src={img}
        alt="Chiangsaen team"
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
      <div className="absolute inset-0 bg-black/20" />
    </div>
  ))}

  <div className="pointer-events-none absolute inset-y-0 left-3 z-20 flex items-center sm:left-4">
  <div className="w-[230px] max-w-[calc(100vw-1.5rem)] text-left text-white">
    <h1 className="text-3xl font-kanit font-bold leading-tight md:text-4xl">
      Pre-order
      <br />
      รอบ 2
    </h1>

    <p className="mt-3 text-base font-kanit md:text-lg">
      วันที่ 1–3 ธันวาคม
    </p>

    <p className="mt-4 text-lg font-bold tabular-nums md:text-xl">
      {countdownText}
    </p>

    <p className="mt-2 text-xs text-white/90 md:text-sm">
      กำหนดเวลาปิดรับออเดอร์เวลา 15:00 น. ของวันที่ 3 ธันวาคม
    </p>

    <button
      type="button"
      onClick={() =>
        document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
      }
      className="pointer-events-auto mt-5 rounded-lg bg-brand-red px-5 py-3 font-bold text-white transition hover:bg-red-700"
    >
      ดูสินค้า
    </button>
  </div>
</div>

  <div className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 gap-2">
    {HERO_IMAGES.map((_, index) => (
      <button
        key={index}
        type="button"
        aria-label={`แสดงภาพที่ ${index + 1}`}
        onClick={() => setCurrentSlide(index)}
        className={`h-2.5 rounded-full transition-all ${
          currentSlide === index ? 'w-8 bg-white' : 'w-2.5 bg-white/50'
        }`}
      />
    ))}
  </div>
</section>

        <div className="max-w-6xl mx-auto py-12 px-4" id="shop">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1b1b1b] via-brand-card to-[#111] p-5 shadow-2xl shadow-black/30 sm:p-7">
                <div className="mb-6 flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-3 text-xl font-kanit font-bold text-white sm:text-2xl">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-red text-sm font-black shadow-lg shadow-brand-red/25">1</span>
                    เลือกสินค้า
                  </h2>
                  <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs text-gray-400">{(tab === 'shirt' ? SHIRTS : PANTS).length} แบบ</span>
                </div>

                <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-white/5 bg-black/25 p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTab('shirt');
                      setSelectedItem(SHIRTS[0]);
                    }}
                    className={`rounded-xl py-3 font-bold transition-all duration-200 ${
                      tab === 'shirt' ? 'bg-brand-red text-white shadow-lg shadow-brand-red/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    เสื้อ
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('pants');
                      setSelectedItem(PANTS[0]);
                    }}
                    className={`rounded-xl py-3 font-bold transition-all duration-200 ${
                      tab === 'pants' ? 'bg-brand-red text-white shadow-lg shadow-brand-red/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    กางเกง
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                  {(tab === 'shirt' ? SHIRTS : PANTS).map((product) => {
                    const preorderAvailable = product.id === 'เสื้อสี';
                    return (
                    <button
                      key={product.id}
                      type="button"
                      disabled={!preorderAvailable}
                      onClick={() => {
                        if (!preorderAvailable) return;
                        setSelectedItem(product);
                        setShowCustomizer(true);
                      }}
                      className={`group relative overflow-hidden rounded-2xl border text-left transition-all duration-200 focus:outline-none ${preorderAvailable ? 'cursor-pointer hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30 focus:ring-2 focus:ring-brand-red/70' : 'cursor-not-allowed opacity-65'} ${
                        preorderAvailable && selectedItem.id === product.id
                          ? 'border-brand-red bg-brand-red/10 shadow-lg shadow-brand-red/20'
                          : `border-white/10 bg-black/40 ${preorderAvailable ? 'hover:border-white/25' : ''}`
                      }`}
                    >
                      <div className="relative flex h-36 w-full items-center justify-center overflow-hidden bg-white/5 p-2 sm:h-44 sm:p-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                        {!preorderAvailable && <span className="absolute inset-x-2 top-2 rounded-lg border border-white/15 bg-black/85 px-2 py-1.5 text-center text-[10px] font-bold leading-tight text-gray-200 sm:text-xs">หมดช่วงพรีออเดอร์แล้ว</span>}
                        {preorderAvailable && selectedItem.id === product.id && <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-brand-red text-xs font-bold text-white shadow-lg" aria-label="เลือกแล้ว">✓</span>}
                      </div>
                      <div className="border-t border-white/5 bg-black/30 px-2 py-3 text-center sm:px-3">
                        <p className="min-h-8 text-xs font-semibold leading-4 text-gray-200 sm:text-sm">{product.name}</p>
                        <p className="mt-1 text-sm font-bold text-brand-red">฿{product.price}</p>
                      </div>
                    </button>
                    );
                  })}
                </div>


              </div>

              <div className="bg-brand-card rounded-2xl border border-brand-border p-6">
                <h2 className="text-xl font-kanit text-white mb-4">
                  <span className="bg-brand-red px-2 py-1 rounded mr-2 text-sm">2</span>
                  ข้อมูลผู้สั่ง
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <input
                    placeholder="ชื่อ *"
                    value={form.firstName}
                    onChange={(event) => setForm({ ...form, firstName: event.target.value })}
                    className="bg-brand-dark border border-brand-border rounded-lg p-3 text-white"
                  />
                  <input
                    placeholder="นามสกุล *"
                    value={form.lastName}
                    onChange={(event) => setForm({ ...form, lastName: event.target.value })}
                    className="bg-brand-dark border border-brand-border rounded-lg p-3 text-white"
                  />
                  <input
                    placeholder="เบอร์โทร *"
                    value={form.phone}
                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    className="bg-brand-dark border border-brand-border rounded-lg p-3 text-white"
                  />
                  <input
                    placeholder="PIN 4 หลัก *"
                    type="password"
                    maxLength="4"
                    value={form.pin}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        pin: event.target.value.replace(/\D/g, '').slice(0, 4),
                      })
                    }
                    className="bg-brand-dark border border-brand-border rounded-lg p-3 text-white"
                  />
                </div>

                <h3 className="text-sm text-gray-400 mb-3">เลือกคณะสี *</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                  {TEAMS.map((team) => (
                    <button
                      key={team.id}
                      onClick={() => handleSelectTeam(team.id)}
                      className={`py-3 px-4 rounded-xl border-2 font-bold transition flex items-center justify-center gap-2 ${
                        form.team === team.id
                          ? 'border-brand-red bg-brand-red/10'
                          : 'border-brand-border bg-brand-dark text-gray-400'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full" style={{ backgroundColor: team.color }} />
                      {team.name}
                    </button>
                  ))}
                </div>

                {form.team && selectedTeamData && (
                  <div className="bg-brand-dark p-4 rounded-xl border border-brand-border mb-6 space-y-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-2">มัธยมศึกษาตอนต้น</p>
                      <div className="flex flex-wrap gap-2">
                        {roomsLow.map((room) => (
                          <button
                            key={room}
                            onClick={() => setForm({ ...form, room, seatNumber: '' })}
                            className={`px-3 py-1.5 rounded-lg border text-sm ${
                              form.room === room
                                ? 'bg-brand-red border-brand-red text-white'
                                : 'bg-brand-card border-brand-border text-gray-400'
                            }`}
                          >
                            ม.{room}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 mb-2">มัธยมศึกษาตอนปลาย</p>
                      <div className="flex flex-wrap gap-2">
                        {roomsHigh.map((room) => (
                          <button
                            key={room}
                            onClick={() => setForm({ ...form, room, seatNumber: '' })}
                            className={`px-3 py-1.5 rounded-lg border text-sm ${
                              form.room === room
                                ? 'bg-brand-red border-brand-red text-white'
                                : 'bg-brand-card border-brand-border text-gray-400'
                            }`}
                          >
                            ม.{room}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {form.room && (
                  <div className="bg-brand-dark p-4 rounded-xl border border-brand-border">
                    <h3 className="text-sm text-gray-400 mb-3">เลขที่ *</h3>
                    <div className="flex gap-2 mb-3">
                      <button
                        onClick={() => setForm({ ...form, seatPrefix: 'ก', seatNumber: '' })}
                        className={`flex-1 py-2 rounded-lg border font-bold ${
                          form.seatPrefix === 'ก'
                            ? 'bg-brand-red border-brand-red text-white'
                            : 'bg-brand-card border-brand-border text-gray-400'
                        }`}
                      >
                        เลขที่ ก
                      </button>
                      <button
                        onClick={() => setForm({ ...form, seatPrefix: 'ข', seatNumber: '' })}
                        className={`flex-1 py-2 rounded-lg border font-bold ${
                          form.seatPrefix === 'ข'
                            ? 'bg-brand-red border-brand-red text-white'
                            : 'bg-brand-card border-brand-border text-gray-400'
                        }`}
                      >
                        เลขที่ ข
                      </button>
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                      {Array.from({ length: 20 }, (_, index) => index + 1).map((seatNumber) => (
                        <button
                          key={seatNumber}
                          onClick={() => setForm({ ...form, seatNumber })}
                          className={`py-2 rounded-lg border ${
                            form.seatNumber === seatNumber
                              ? 'bg-brand-red border-brand-red text-white'
                              : 'bg-brand-card border-brand-border text-gray-400'
                          }`}
                        >
                          {seatNumber}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="block">
              <div className="bg-brand-card rounded-2xl border border-brand-border p-6 lg:sticky lg:top-24">
                <h2 className="text-xl font-kanit text-white mb-4">
                  ตะกร้า ({cart.length})
                </h2>

                {cart.length === 0 && (
                  <p className="text-gray-500 text-sm text-center py-6">ยังไม่มีสินค้า</p>
                )}

                {cart.map((item) => (
                  <div
                    key={item.cartId}
                    className="bg-brand-dark p-3 rounded-lg mb-2 flex justify-between items-center"
                  >
                    <div>
                      <p className="text-white text-sm font-bold">{item.name}</p>
                      <p className="text-gray-400 text-[10px]">ไซซ์ {item.size} · {getPrintDescription(item)}</p>
                    </div>
                    <div className="text-right flex flex-col items-end">
                      <p className="text-brand-red font-bold text-sm">฿{item.price}</p>
                      <button
                        onClick={() => removeFromCart(item.cartId)}
                        className="text-gray-500 hover:text-red-500 mt-1 transition"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}

                <div className="border-t border-brand-border pt-4 mt-4 flex justify-between">
                  <span className="text-gray-400">รวม</span>
                  <span className="text-brand-red font-bold text-2xl">฿{totalPrice}</span>
                </div>

                <PaymentQr amount={totalPrice} />

                <label className="block border-2 border-dashed border-brand-border rounded-xl p-4 text-center mt-6 cursor-pointer relative">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  {slipDataUrl ? (
                    <img src={slipDataUrl} alt="slip" className="max-h-24 mx-auto rounded" />
                  ) : (
                    <p className="text-gray-400 text-sm">📎 แนบสลิป</p>
                  )}

                  {ocrStatus === 'loading' && (
                    <div className="absolute inset-0 bg-black/80 flex items-center justify-center text-white text-sm">
                      {ocrMessage}
                    </div>
                  )}
                </label>

                {ocrStatus !== '' && ocrStatus !== 'loading' && (
                  <p
                    className={`text-xs mt-2 ${
                      ocrStatus === 'success' ? 'text-green-400' : 'text-yellow-400'
                    }`}
                  >
                    {ocrMessage}
                  </p>
                )}

                <button
                  onClick={handleGoToPreview}
                  disabled={!isFormValid || cart.length === 0}
                  className={`mt-6 w-full font-bold py-4 rounded-xl ${
                    isFormValid && cart.length > 0
                      ? 'bg-brand-red text-white'
                      : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  ตรวจสอบข้อมูลก่อนส่ง
                </button>

                {!isFormValid && (
                  <p className="text-red-500 text-xs text-center mt-2">
                    * กรุณากรอกข้อมูลให้ครบถ้วน
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
