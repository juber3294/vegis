import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Heart, MapPin, Package, Ticket, UserRound, Wallet, Bell, LogOut } from 'lucide-react';
import { loginAccount, logoutAccount, registerAccount } from '../app/authSlice';
import { useAppDispatch, useAppSelector } from '../hooks/redux';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z
  .object({
    name: z.string().min(2, 'Enter your full name'),
    email: z.string().email(),
    password: z.string().min(8, 'At least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

function LoginForm() {
  const dispatch = useAppDispatch();
  const error = useAppSelector((state) => state.auth.error);
  const status = useAppSelector((state) => state.auth.status);
  const { register, handleSubmit, formState } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  return (
    <form className="checkout-form" onSubmit={handleSubmit((data) => dispatch(loginAccount(data)))}>
      <label>Email<input type="email" {...register('email')} /></label>
      <label>Password<input type="password" {...register('password')} /></label>
      {(formState.errors.email || formState.errors.password) && (
        <p className="form-error">Enter a valid email and password.</p>
      )}
      {error && <p className="form-error">{error}</p>}
      <button className="primary-button wide" disabled={status === 'loading'}>
        {status === 'loading' ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  );
}

function RegisterForm() {
  const dispatch = useAppDispatch();
  const error = useAppSelector((state) => state.auth.error);
  const status = useAppSelector((state) => state.auth.status);
  const { register, handleSubmit, formState } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  return (
    <form
      className="checkout-form"
      onSubmit={handleSubmit(({ name, email, password }) => dispatch(registerAccount({ name, email, password })))}
    >
      <label>Full name<input {...register('name')} /></label>
      <label>Email<input type="email" {...register('email')} /></label>
      <label>Password<input type="password" {...register('password')} /></label>
      <label>Confirm password<input type="password" {...register('confirmPassword')} /></label>
      {Object.keys(formState.errors).length > 0 && (
        <p className="form-error">Please check the highlighted fields.</p>
      )}
      {error && <p className="form-error">{error}</p>}
      <button className="primary-button wide" disabled={status === 'loading'}>
        {status === 'loading' ? 'Creating account...' : 'Create Account'}
      </button>
    </form>
  );
}

function AccountGate() {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  return (
    <section className="dashboard-page">
      <h1>{mode === 'login' ? 'Sign in to your account' : 'Create your account'}</h1>
      {mode === 'login' ? <LoginForm /> : <RegisterForm />}
      <p>
        {mode === 'login' ? (
          <>New here? <button className="link-button" onClick={() => setMode('register')}>Create an account</button></>
        ) : (
          <>Already have an account? <button className="link-button" onClick={() => setMode('login')}>Sign in</button></>
        )}
      </p>
    </section>
  );
}

export function DashboardPage() {
  const dispatch = useAppDispatch();
  const { user, status } = useAppSelector((state) => state.auth);

  if (status === 'loading' || status === 'idle') {
    return (
      <section className="dashboard-page">
        <h1>User Dashboard</h1>
        <p>Checking your session...</p>
      </section>
    );
  }

  if (!user) {
    return <AccountGate />;
  }

  const items = [
    [Package, 'Orders', '3 active orders, 18 completed'],
    [Heart, 'Wishlist', 'Saved fresh picks and organic products'],
    [MapPin, 'Address', 'Home and office delivery addresses'],
    [Wallet, 'Wallet', '₹280 promotional balance'],
    [Ticket, 'Coupons', 'FRESH10, ORGANIC15'],
    [Bell, 'Notifications', 'Stock alerts and order updates'],
  ] as const;

  return (
    <section className="dashboard-page">
      <h1>User Dashboard</h1>
      <div className="dashboard-grid">
        <article className="dashboard-card">
          <UserRound size={24} />
          <strong>{user.name}</strong>
          <span>{user.email} · {user.role}</span>
        </article>
        {items.map(([Icon, title, text]) => (
          <article className="dashboard-card" key={title}>
            <Icon size={24} />
            <strong>{title}</strong>
            <span>{text}</span>
          </article>
        ))}
        <button className="dashboard-card logout-card" onClick={() => dispatch(logoutAccount())}>
          <LogOut size={24} />
          <strong>Logout</strong>
          <span>Securely end session</span>
        </button>
      </div>
    </section>
  );
}
