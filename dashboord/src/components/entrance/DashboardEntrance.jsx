import { useEffect, useEffectEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { useAuth } from '../../hooks/useAuth.js';
import CinematicLogoTransition from './CinematicLogoTransition';
import './Entrance.css';

export default function DashboardEntrance({ active, setActive, children }) {
    const navigate = useNavigate();
    const openHome = useEffectEvent(() => navigate('/', { replace: true }));
    const reduced = useReducedMotion();
    const { isLoggedIn } = useAuth();
    const playing = active && isLoggedIn;

    // Routing owns the deadline. Neither a failed GL import nor a suspended RAF can strand the user.
    useEffect(() => {
        if (!active) return;
        if (!isLoggedIn) {
            setActive(false);
            return;
        }
        const open = setTimeout(openHome, reduced ? 350 : 820);
        const finish = setTimeout(() => setActive(false), reduced ? 400 : 2940);
        return () => {
            clearTimeout(open);
            clearTimeout(finish);
        };
    }, [active, isLoggedIn, reduced, setActive]);

    return (
        <>
            <div className={playing && !reduced ? 'entering' : undefined} inert={playing}>
                {children}
            </div>
            <span className="entrance-status" role="status">
                {playing ? 'Code verified. Opening dashboard.' : ''}
            </span>
            {playing && !reduced && <CinematicLogoTransition />}
        </>
    );
}
