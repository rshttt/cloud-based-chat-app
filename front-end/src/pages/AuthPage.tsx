import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import LoginForm from '../components/LoginForm';
import RegisterForm from '../components/RegisterForm';
import './AuthPage.css';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login, register, bypassLogin } = useAuth();

  const handleBypassLogin = () => {
    bypassLogin();
    navigate('/chat');
  };

  const handleLogin = async (email: string, password: string) => {
    setError('');
    setIsSubmitting(true);
    const result = await login({ email, password });
    setIsSubmitting(false);
    if (result.success) {
      navigate('/chat');
    } else {
      setError(result.message);
    }
  };

  const handleRegister = async (
    username: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ) => {
    setError('');
    setIsSubmitting(true);
    const result = await register({
      username,
      email,
      password,
      password_confirmation: passwordConfirmation,
    });
    setIsSubmitting(false);
    if (result.success) {
      navigate('/chat');
    } else {
      setError(result.message);
    }
  };

  const handleToggle = (toLogin: boolean) => {
    setIsLogin(toLogin);
    setError('');
  };

  const renderIllustration = () => (
    <div className="auth-image-side">
      <div className="auth-image-content">
        <div className="illustration-container">
          <svg viewBox="0 0 500 500" className="illustration-svg">
            {/* Connection lines */}
            <path d="M150 250 Q250 150 350 250 T450 150" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3" strokeDasharray="6,6" />
            <path d="M50 300 Q150 400 250 300 T350 400" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2.5" strokeDasharray="5,5" />
            
            {/* Floating bubbles */}
            <circle cx="100" cy="120" r="8" fill="rgba(255,255,255,0.1)" />
            <circle cx="410" cy="380" r="14" fill="rgba(255,255,255,0.15)" />
            <circle cx="80" cy="380" r="6" fill="rgba(255,255,255,0.08)" />

            {/* Cloud in center */}
            <g transform="translate(170, 150)">
              <path d="M20 70 A30 30 0 0 1 50 40 A45 45 0 0 1 120 30 A35 35 0 0 1 150 60 A25 25 0 0 1 150 70 Z" fill="rgba(0,0,0,0.12)" transform="translate(4, 4)" />
              <path d="M20 70 A30 30 0 0 1 50 40 A45 45 0 0 1 120 30 A35 35 0 0 1 150 60 A25 25 0 0 1 150 70 Z" fill="#FFFFFF" />
              <path d="M55 45 Q70 35 90 40" fill="none" stroke="var(--beige)" strokeWidth="3" strokeLinecap="round" />
            </g>

            {/* Left bubble (U1) */}
            <g className="floating-bubble-left" transform="translate(50, 200)">
              <rect x="0" y="0" width="130" height="70" rx="15" fill="rgba(0,0,0,0.12)" transform="translate(3, 3)" />
              <rect x="0" y="0" width="130" height="70" rx="15" fill="#FFFFFF" />
              <path d="M110 70 L120 82 L125 70 Z" fill="#FFFFFF" />
              <circle cx="30" cy="35" r="18" fill="var(--orange-light)" />
              <text x="30" y="39" textAnchor="middle" fill="var(--orange)" fontWeight="bold" fontSize="11" fontFamily="sans-serif">U1</text>
              <rect x="58" y="24" width="55" height="6" rx="3" fill="var(--gray-300)" />
              <rect x="58" y="38" width="40" height="6" rx="3" fill="var(--gray-200)" />
            </g>

            {/* Right bubble (U2) */}
            <g className="floating-bubble-right" transform="translate(320, 210)">
              <rect x="0" y="0" width="130" height="70" rx="15" fill="rgba(0,0,0,0.12)" transform="translate(3, 3)" />
              <rect x="0" y="0" width="130" height="70" rx="15" fill="var(--dark)" />
              <path d="M20 70 L10 82 L5 70 Z" fill="var(--dark)" />
              <circle cx="30" cy="35" r="18" fill="rgba(255,255,255,0.15)" />
              <text x="30" y="39" textAnchor="middle" fill="#FFFFFF" fontWeight="bold" fontSize="11" fontFamily="sans-serif">U2</text>
              <rect x="58" y="24" width="55" height="6" rx="3" fill="rgba(255,255,255,0.3)" />
              <rect x="58" y="38" width="40" height="6" rx="3" fill="rgba(255,255,255,0.15)" />
            </g>

            {/* Sparkles */}
            <circle cx="250" cy="270" r="4" fill="#FFFFFF" className="pulse-sparkle" />
            <circle cx="280" cy="230" r="3" fill="var(--beige)" className="pulse-sparkle" style={{ animationDelay: '0.5s' }} />
            <circle cx="210" cy="220" r="3" fill="#FFFFFF" className="pulse-sparkle" style={{ animationDelay: '0.8s' }} />
          </svg>
        </div>
        
        <div className="illustration-text">
          <h2>CChat</h2>
          <p>Hubungkan tim Anda secara instan dengan CChat, platform komunikasi awan yang cepat, aman, dan andal.</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`auth-page ${isLogin ? 'show-login' : 'show-register'}`}>
      <div className="auth-container">
        <div className="auth-slider-wrapper">
          {/* Left Illustration (Visible in Register) */}
          {renderIllustration()}

          {/* Form Side */}
          <div className="auth-form-side">
            <div className="auth-form-card">
              <div className="auth-header">
                <div className="auth-logo">
                  <MessageCircle size={28} />
                </div>
                <h1>{isLogin ? 'Selamat Datang' : 'Buat Akun'}</h1>
                <p>
                  {isLogin
                    ? 'Masuk untuk melanjutkan percakapan Anda'
                    : 'Daftar untuk mulai terhubung dengan teman'}
                </p>
              </div>

              {error && <div className="auth-error">{error}</div>}

              <div className="form-toggle-wrapper">
                <div className={`form-slider ${isLogin ? 'slide-login' : 'slide-register'}`}>
                  <div className="form-slide login-slide">
                    <LoginForm onSubmit={handleLogin} isSubmitting={isSubmitting} />
                  </div>
                  <div className="form-slide register-slide">
                    <RegisterForm onSubmit={handleRegister} isSubmitting={isSubmitting} />
                  </div>
                </div>
              </div>

              <div className="auth-toggle">
                {isLogin ? (
                  <span>
                    Belum punya akun?{' '}
                    <button type="button" onClick={() => handleToggle(false)}>
                      Daftar Sekarang
                    </button>
                  </span>
                ) : (
                  <span>
                    Sudah punya akun?{' '}
                    <button type="button" onClick={() => handleToggle(true)}>
                      Masuk di sini
                    </button>
                  </span>
                )}
              </div>

              {import.meta.env.DEV && (
                <button
                  type="button"
                  onClick={handleBypassLogin}
                  style={{
                    width: '100%',
                    marginTop: '12px',
                    padding: '10px 16px',
                    borderRadius: '10px',
                    border: '1px dashed var(--gray-300, #d1d5db)',
                    background: 'transparent',
                    color: 'var(--gray-500, #6b7280)',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  Preview tanpa Login (Dev)
                </button>
              )}
            </div>
          </div>

          {/* Right Illustration (Visible in Login) */}
          {renderIllustration()}
        </div>
      </div>
    </div>
  );
}
