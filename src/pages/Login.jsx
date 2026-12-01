import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "317895306598-mbjv6qhng6nbp2fajtlumatc3kgmnuku.apps.googleusercontent.com";

export default function Login() {
  const navigate = useNavigate();

  const handleSuccess = (credentialResponse) => {
    const decoded = jwtDecode(credentialResponse.credential);
    localStorage.setItem("user", JSON.stringify({
      name: decoded.name,
      email: decoded.email,
      picture: decoded.picture
    }));
    window.location.href = '/'; 
  };

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <div className="min-h-screen flex items-center justify-center bg-brand-dark relative px-4">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-brand-red/20 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="w-full max-w-md text-center relative z-10">
          <div className="mb-10">
            <h1 className="text-4xl font-kanit font-bold text-white mb-2">
              CHIANGSAEN <span className="text-brand-red">69</span>
            </h1>
            <p className="text-gray-400 text-sm tracking-widest uppercase">Pre-order System</p>
          </div>
          <div className="bg-brand-card/80 backdrop-blur-xl border border-brand-border p-8 rounded-2xl shadow-2xl">
            <h2 className="text-2xl font-kanit text-white mb-3">เข้าสู่ระบบ</h2>
            <p className="text-gray-400 text-sm mb-8">ใช้บัญชี Google เพื่อพรีออเดอร์และติดตามสถานะ</p>
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={handleSuccess}
                onError={() => alert('ล็อกอินล้มเหลว')}
                theme="filled_black"
                shape="pill"
                size="large"
                text="continue_with"
              />
            </div>
            <p className="text-xs text-gray-500 mt-8">การเข้าสู่ระบบถือว่ายอมรับข้อกำหนดการใช้งาน</p>
          </div>
        </div>
      </div>
    </GoogleOAuthProvider>
  );
}
