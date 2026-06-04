import { useState } from 'react';
import { User, Mail, Lock, Eye, EyeOff, UserPlus } from 'lucide-react';

interface RegisterFormProps {
  onSubmit: (
    username: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ) => void;
  isSubmitting: boolean;
}

export default function RegisterForm({ onSubmit, isSubmitting }: RegisterFormProps) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!username.trim()) newErrors.username = 'Username wajib diisi';
    else if (username.length > 255) newErrors.username = 'Username maksimal 255 karakter';
    if (!email.trim()) newErrors.email = 'Email wajib diisi';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = 'Format email tidak valid';
    if (!password) newErrors.password = 'Password wajib diisi';
    else if (password.length < 8) newErrors.password = 'Password minimal 8 karakter';
    else if (!/[a-zA-Z]/.test(password)) newErrors.password = 'Password wajib mengandung huruf';
    else if (!/[0-9]/.test(password)) newErrors.password = 'Password wajib mengandung angka';
    if (!passwordConfirmation) newErrors.passwordConfirmation = 'Konfirmasi password wajib diisi';
    else if (password !== passwordConfirmation) newErrors.passwordConfirmation = 'Konfirmasi password tidak cocok';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(username, email, password, passwordConfirmation);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="reg-username">Username</label>
        <div className="form-input-wrapper">
          <User />
          <input
            id="reg-username"
            type="text"
            className={`form-input ${errors.username ? 'error' : ''}`}
            placeholder="Masukkan username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
        </div>
        {errors.username && <span className="form-error">{errors.username}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="reg-email">Email</label>
        <div className="form-input-wrapper">
          <Mail />
          <input
            id="reg-email"
            type="email"
            className={`form-input ${errors.email ? 'error' : ''}`}
            placeholder="Masukkan email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>
        {errors.email && <span className="form-error">{errors.email}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="reg-password">Password</label>
        <div className="form-input-wrapper">
          <Lock />
          <input
            id="reg-password"
            type={showPassword ? 'text' : 'password'}
            className={`form-input ${errors.password ? 'error' : ''}`}
            placeholder="Minimal 8 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && <span className="form-error">{errors.password}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="reg-confirm">Konfirmasi Password</label>
        <div className="form-input-wrapper">
          <Lock />
          <input
            id="reg-confirm"
            type={showConfirm ? 'text' : 'password'}
            className={`form-input ${errors.passwordConfirmation ? 'error' : ''}`}
            placeholder="Ulangi password"
            value={passwordConfirmation}
            onChange={(e) => setPasswordConfirmation(e.target.value)}
            autoComplete="new-password"
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowConfirm(!showConfirm)}
            aria-label={showConfirm ? 'Sembunyikan password' : 'Tampilkan password'}
          >
            {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.passwordConfirmation && (
          <span className="form-error">{errors.passwordConfirmation}</span>
        )}
      </div>

      <button type="submit" className="auth-btn" disabled={isSubmitting}>
        {isSubmitting ? (
          <span className="spinner" />
        ) : (
          <>
            <UserPlus size={18} />
            Daftar
          </>
        )}
      </button>
    </form>
  );
}
