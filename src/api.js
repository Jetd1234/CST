const API_URL = import.meta.env.VITE_GAS_API_URL || "https://script.google.com/macros/s/AKfycbwnewUTacawjo46PF8eLvFLEOZof5YgFGPkcos1d2pqklLhWHvJ1wVuGGlBA7jJcn-3/exec";

export const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(reader.result.split(',')[1]);
  reader.onerror = reject;
});

async function parseResponse(response) {
  try { return await response.json(); }
  catch { return { status: 'error', message: `Apps Script ตอบกลับผิดรูปแบบ (HTTP ${response.status})` }; }
}

export async function createOrder(orderData) {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      body: JSON.stringify({ action: 'createOrder', ...orderData }),
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    });
    return await parseResponse(res);
  } catch {
    return { status: 'error', message: 'เชื่อมต่อ Google Apps Script ไม่ได้ กรุณาลองใหม่' };
  }
}

export async function verifyPin(orderId, phone, pin) {
  try {
    const query = new URLSearchParams({ action: 'verify_pin', orderid: orderId, phone, pin });
    const res = await fetch(`${API_URL}?${query}`);
    return await parseResponse(res);
  } catch {
    return { status: 'error', message: 'เชื่อมต่อ Google Apps Script ไม่ได้ กรุณาลองใหม่' };
  }
}

export async function trackOrder(orderId, token) {
  try {
    const query = new URLSearchParams({ action: 'track', orderid: orderId, token });
    const res = await fetch(`${API_URL}?${query}`);
    return await parseResponse(res);
  } catch {
    return { status: 'error', message: 'เชื่อมต่อ Google Apps Script ไม่ได้ กรุณาลองใหม่' };
  }
}
