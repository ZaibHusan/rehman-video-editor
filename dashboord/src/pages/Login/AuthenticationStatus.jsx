import { ShieldCheck } from 'lucide-react';

export default function AuthenticationStatus({ busy, rejected, verified }) {
    const state = verified ? 'verified' : rejected ? 'rejected' : busy ? 'pending' : 'idle';
    return (
        <div className="login-status" data-state={state}>
            <ShieldCheck size={21} strokeWidth={1.9} aria-hidden="true" />
            {verified ? 'Access granted' : 'Admin access'}
        </div>
    );
}
