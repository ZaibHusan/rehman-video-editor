import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, Check, Mail, Pencil, PlayCircle, RotateCw } from 'lucide-react';
import { ADMIN_TRAINING_DRIVE_URL } from '../../layouts/DashboardLayout/DashboardLayout.jsx';
import { motion as Motion, useReducedMotion } from 'motion/react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { prepareLogo } from '../../components/entrance/prepareLogo';
import AuthenticationStatus from './AuthenticationStatus';
import CodeInput from './CodeInput';
import '@fontsource-variable/geist';
import shield from './shield.webp';
import './LoginPage.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_LENGTH = 4;

function ResendButton({ availableAt, disabled, onClick }) {
    const [now, setNow] = useState(Date.now);
    const seconds = Math.ceil((availableAt - now) / 1000);
    useEffect(() => {
        if (seconds <= 0) return;
        const timeout = setTimeout(() => setNow(Date.now()), 1000);
        return () => clearTimeout(timeout);
    }, [seconds]);
    return (
        <button type="button" onClick={onClick} disabled={disabled || seconds > 0}>
            <RotateCw size={14} aria-hidden="true" />
            {seconds > 0 ? `Resend in ${seconds}s` : 'Resend code'}
        </button>
    );
}

export default function AdminLogin({ onVerified }) {
    const { sendOtp, verifyOtp, isLoggedIn } = useAuth();
    const reduced = useReducedMotion();
    const [email, setEmail] = useState('');
    const [resendAt, setResendAt] = useState(null);
    const [pending, setPending] = useState('');
    const [error, setError] = useState(null);
    const checking = useRef(false);

    const sent = resendAt !== null;
    const busy = Boolean(pending);
    const verified = isLoggedIn && pending === 'verify';
    const invalid = Boolean(error?.invalidCode);
    if (isLoggedIn && !verified) return <Navigate to="/" replace />;

    async function requestCode() {
        if (busy) return;
        const address = email.trim().toLowerCase();
        if (!EMAIL_REGEX.test(address)) {
            setError({ message: 'Please enter a valid admin email address.' });
            return;
        }
        setError(null);
        setPending('send');
        const result = await sendOtp(address);
        if (result.success) {
            setEmail(result.email);
            setResendAt(Date.now() + 60000);
        } else {
            setError(result);
        }
        setPending('');
    }

    // Only a new input event can submit a code. Renders, countdown ticks and
    // failed requests must never consume another attempt.
    async function checkCode(code) {
        if (busy || checking.current) return;
        setError(null);
        if (code.length !== CODE_LENGTH) return;
        checking.current = true;
        setPending('verify');
        if (!reduced) void prepareLogo();
        const result = await verifyOtp(email, code);
        if (result.success) {
            onVerified();
        } else {
            checking.current = false;
            setError(result);
            setPending('');
        }
    }

    const layout = {
        layout: !reduced && 'position',
        layoutDependency: error || sent,
        transition: { layout: { duration: .28, ease: [.22, 1, .36, 1] } },
    };

    return (
        <div className="login-container">
            <main className="login-main">
                <div className="login-art" aria-hidden="true">
                    <div className="login-glass">
                        <img src={shield} alt="" fetchPriority="high" draggable="false" />
                        {verified && <img className="glass-confirmed" src={shield} alt="" />}
                    </div>
                </div>
                <a className="login-brand" href={import.meta.env.VITE_PUBLIC_SITE_URL || 'http://localhost:5173'} target="_blank" rel="noopener noreferrer">
                    <img src="/rehman-logo.webp" width="36" height="36" alt="" />
                    Rehman
                </a>
                <Motion.div {...layout} layout={!reduced} className="login-panel">
                    <Motion.header {...layout} className="login-header">
                        <AuthenticationStatus busy={busy} rejected={invalid} verified={verified} />
                        <h1>{sent && !verified ? 'Check your email' : 'Welcome back'}<span aria-hidden="true">.</span></h1>
                        {sent ? (
                            <>
                                <p>{verified ? 'Signed in as' : `Enter the ${CODE_LENGTH}-digit code sent to`}</p>
                                <button className="change-email" type="button" disabled={busy}
                                    aria-label={`Change email, currently ${email}`}
                                    onClick={() => { setError(null); setResendAt(null); }}>
                                    <span>{email}</span> {!verified && <Pencil size={14} aria-hidden="true" />}
                                </button>
                            </>
                        ) : <p>We’ll email you a {CODE_LENGTH}-digit code to sign in.</p>}
                    </Motion.header>
                    <Motion.form
                        {...layout}
                        className="login-form"
                        noValidate
                        onSubmit={event => {
                            event.preventDefault();
                            if (!sent) requestCode();
                        }}
                    >
                        <Motion.div
                            className="login-fields"
                            key={sent ? 'code' : 'email'}
                            initial={reduced ? false : { opacity: 0, y: 7 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: .28, ease: [.22, 1, .36, 1] }}
                        >
                            {sent ? (
                                <CodeInput key={resendAt} length={CODE_LENGTH} onChange={checkCode}
                                    onInvalidPaste={() => setError({ message: `Use the ${CODE_LENGTH}-digit code from your latest email.` })}
                                    invalid={invalid} verified={verified} disabled={busy} />
                            ) : (
                                <>
                                    <label htmlFor="email">Admin email</label>
                                    <div className="login-email">
                                        <Mail size={20} aria-hidden="true" />
                                        <input id="email" type="email" value={email} autoComplete="email"
                                            autoCapitalize="none" spellCheck={false} enterKeyHint="send"
                                            placeholder="admin@gmail.com" disabled={busy}
                                            aria-invalid={Boolean(error)}
                                            onChange={event => { setEmail(event.target.value); setError(null); }} />
                                    </div>
                                </>
                            )}
                        </Motion.div>
                        {error && (
                            <div role="alert" className="login-error-banner">
                                <AlertCircle size={16} aria-hidden="true" />
                                <span>{error.message}</span>
                            </div>
                        )}
                        {!sent ? (
                            <>
                                <button type="submit" className="submit-btn" disabled={busy}>
                                    {busy && <span className="btn-spinner" aria-hidden="true" />}
                                    <span aria-live="polite">{busy ? 'Sending code…' : 'Send code'}</span>
                                    {!busy && <ArrowRight size={20} aria-hidden="true" />}
                                </button>
                                <a
                                    href={ADMIN_TRAINING_DRIVE_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="login-training-link"
                                >
                                    <PlayCircle size={15} aria-hidden="true" />
                                    <span>Watch Admin Panel Training Video</span>
                                </a>
                            </>
                        ) : (
                            <div className="code-actions">
                                <span role="status">
                                    {verified ? <><Check size={16} /> Verified</> :
                                        busy ? <><span className="btn-spinner" />
                                            {pending === 'send' ? 'Sending code…' : 'Verifying code…'}</> :
                                            'Verifies automatically'}
                                </span>
                                {!verified && <ResendButton key={resendAt} availableAt={resendAt} disabled={busy} onClick={requestCode} />}
                            </div>
                        )}
                    </Motion.form>
                </Motion.div>
            </main>
        </div>
    );
}
