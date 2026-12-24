import { prepareLogo } from './prepareLogo';
import { useEffect, useRef } from 'react';

const logoUrl = '/rehman-logo.webp';

export default function CinematicLogoTransition() {
    const stage = useRef(null);
    const canvas = useRef(null);

    useEffect(() => {
        const element = stage.current;
        const surface = canvas.current;
        const start = performance.now();
        let disposed = false;
        let frame;
        let scene;

        function fallback() {
            cancelAnimationFrame(frame);
            element.classList.remove('has-scene');
            scene?.dispose();
            scene = null;
        }

        function render(now) {
            try {
                const elapsed = now - start;
                // Compile once offscreen, then skip the invisible frames under the tick.
                if (elapsed >= 600) scene.draw(elapsed);
                if (elapsed < 2650) frame = requestAnimationFrame(render);
            } catch {
                fallback();
            }
        }

        async function startScene() {
            const module = await prepareLogo();
            if (!module || disposed) return;
            const image = new Image();
            image.src = logoUrl;
            await image.decode();
            // Keep the CSS flight if the chunk missed the opening shot.
            if (disposed || performance.now() - start > 650) return;
            const context = surface.getContext('webgl2', {
                alpha: true, antialias: true, failIfMajorPerformanceCaveat: true,
            });
            if (!context) return;
            scene = module.createLogoScene(surface, context, image);
            scene.draw(0);
            element.classList.add('has-scene');
            render(performance.now());
        }

        surface.addEventListener('webglcontextlost', fallback);
        startScene().catch(fallback);
        return () => {
            disposed = true;
            surface.removeEventListener('webglcontextlost', fallback);
            fallback();
        };
    }, []);

    return (
        <div className="cg-stage" ref={stage} aria-hidden="true">
            <div className="cg-studio" />
            <img className="cg-flight" src={logoUrl} alt="" />
            <canvas ref={canvas} />
        </div>
    );
}
