import {
    CanvasTexture, DoubleSide, ExtrudeGeometry, Mesh, PerspectiveCamera, PlaneGeometry,
    Scene, ShaderMaterial, Shape, WebGLRenderer,
} from 'three';

const bevel = 0.048;
const floor = -1.18;
const clamp = value => Math.min(1, Math.max(0, value));
const smooth = x => x * x * (3 - 2 * x);

function badgeGeometry() {
    // The entrance badge uses rounded corners. Inset the profile by the bevel
    // so the final silhouette still spans [-1, 1] with a quarter-unit radius.
    const shape = new Shape();
    const r = 0.25 - bevel;
    for (let i = 0; i < 4; i++) {
        const angle = i * Math.PI / 2;
        shape.absarc(i === 0 || i === 3 ? .75 : -.75, i < 2 ? .75 : -.75, r, angle, angle + Math.PI / 2);
    }
    shape.closePath();
    const body = new ExtrudeGeometry(shape, {
        depth: .24, curveSegments: 10, bevelSegments: 5, bevelSize: bevel, bevelThickness: bevel,
    });
    body.translate(0, 0, -.12);
    return body;
}

function artwork(image) {
    const source = document.createElement('canvas');
    source.width = source.height = 1024;
    source.getContext('2d').drawImage(image, 0, 0, 1024, 1024);
    return new CanvasTexture(source);
}

const vertexShader = `
    varying vec3 point;
    varying vec3 world;
    varying vec3 surface;
    void main() {
        point = position;
        world = (modelMatrix * vec4(position, 1.)).xyz;
        surface = normalMatrix * normal;
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
    }
`;

// Analytic studio lights avoid an HDR download and a reflection render pass.
// Work directly in the logo’s display colors.
const fragmentShader = `
    varying vec3 point;
    varying vec3 world;
    varying vec3 surface;
    uniform sampler2D artwork;
    uniform float sweep;
    uniform bool mirror;
    uniform float ground;

    float strip(float distance, float width) {
        return exp(-pow(abs(distance / width), 2.));
    }

    void main() {
        vec3 n = normalize(surface);
        vec3 view = normalize(cameraPosition - world);
        vec3 ray = reflect(-view, n);
        float facing = max(0., dot(n, view));
        float edge = pow(1. - facing, 3.);
        vec2 uv = point.xy * .5 + .5;
        vec3 ink = texture2D(artwork, uv, mirror ? 5. : 0.).rgb;
        float front = smoothstep(.118, .168, point.z);
        vec3 lacquer = mix(vec3(.47,.035,.07), ink, front);
        float seam = strip(point.z + .064, .012) * (1. - front);
        lacquer *= 1. - .44 * seam;
        float key = max(0., dot(n, normalize(vec3(-.55,.78,.85))));
        vec3 color = lacquer * (.53 + .63 * key + .065 * point.y);
        color += vec3(.45,.018,.02) * edge;
        // Broad overhead silk, two narrow edge lights and a moving softbox.
        float top = strip(ray.y - .76 + .16 * ray.x, .14);
        float side = strip(ray.x + .86, .058) + .7 * strip(ray.x - .94, .09);
        float band = strip(ray.x + .36 * ray.y - sweep, .19);
        color += vec3(1.,.87,.8) * (.34 * top + .52 * side + .095 * band);
        color += vec3(.95,.2,.16) * strip(ray.y + .78, .085) * .45;
        color += vec3(.16,.1,.12) * front * smoothstep(.24,1.,point.y - point.x * .45);

        if (mirror) {
            float falloff = exp(-5.2 * abs(ground - world.y));
            gl_FragColor = vec4(color, falloff * .29);
        } else {
            gl_FragColor = vec4(color, 1.);
        }
    }
`;

export function createLogoScene(canvas, context, image) {
    const scene = new Scene();
    const camera = new PerspectiveCamera(42, 1, .015, 90);
    const texture = artwork(image);
    const geometry = badgeGeometry();
    const sweep = { value: 0 };
    function makeBody(mirror) {
        const material = new ShaderMaterial({
            vertexShader, fragmentShader, transparent: mirror, depthWrite: !mirror,
            uniforms: {
                artwork: { value: texture }, sweep, mirror: { value: mirror }, ground: { value: floor },
            },
        });
        const mesh = new Mesh(geometry, material);
        scene.add(mesh);
        return mesh;
    }
    const badge = makeBody(false);
    const reflection = makeBody(true);
    reflection.scale.y = -1;
    const shadow = new Mesh(new PlaneGeometry(4.4, 2.6), new ShaderMaterial({
        transparent: true, depthWrite: false, side: DoubleSide,
        vertexShader,
        fragmentShader: `
            varying vec3 point;
            void main() {
                float d = length(point.xy * vec2(.9,1.65));
                gl_FragColor = vec4(.01,.003,.005,.88 * exp(-d*d*1.8));
            }
        `,
    }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = floor;
    scene.add(shadow);

    const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    let width, height;
    let halfView;
    function resize() {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        camera.aspect = width / height;
        halfView = Math.tan(21 * Math.PI / 180) * (camera.aspect < 1 ? .78 : 1);
        camera.fov = 360 / Math.PI * Math.atan(halfView / Math.min(1, camera.aspect));
        camera.updateProjectionMatrix();
        const pixelRatio = Math.min(window.devicePixelRatio, 1.75, Math.sqrt(2300000 / (width * height)));
        renderer.setSize(Math.round(width * pixelRatio), Math.round(height * pixelRatio), false);
    }

    function draw(ms) {
        if (canvas.clientWidth !== width || canvas.clientHeight !== height) resize();
        const t = clamp((ms - 660) / 1230);
        const settle = smooth(clamp((ms - 1630) / 460));
        const push = clamp((ms - 2020) / 565);
        const drift = (1 - t) ** 2.45;
        const yaw = (1 - t) ** 2;
        const distance = 7.25 + 15 * (1 - smooth(t)) - .2 * settle - 7.32 * push ** 2.45;
        const span = distance * halfView;
        camera.position.set(-.34 * yaw, .21 * yaw, distance);
        camera.rotation.z = .08 * yaw - .028 * push * push;

        badge.position.set(
            1.34 * span * Math.max(1, camera.aspect) * drift - .13 * Math.sin(t * Math.PI) ** 2,
            .78 * span / Math.min(1, camera.aspect) * drift + .16 * Math.sin(t * Math.PI) ** 2,
            0,
        );
        badge.rotation.set(.52 * yaw + .115 * Math.sin(t * Math.PI),
            -1.12 * (1 - smooth(t ** 1.32)) - .11 * (1 - settle), -.62 * yaw - .04 * Math.sin(t * Math.PI));
        sweep.value = -1.45 + 2.6 * smooth(clamp((ms - 1120) / 1190));

        shadow.position.x = reflection.position.x = badge.position.x;
        reflection.position.y = 2 * floor - badge.position.y;
        reflection.rotation.set(-badge.rotation.x, badge.rotation.y, -badge.rotation.z);
        reflection.visible = shadow.visible = t > .22 && distance > 1;
        renderer.render(scene, camera);
    }

    return {
        draw,
        dispose() {
            geometry.dispose();
            texture.dispose();
            shadow.geometry.dispose();
            for (const mesh of scene.children) mesh.material.dispose();
            renderer.dispose();
            if (!context.isContextLost()) renderer.forceContextLoss();
        },
    };
}
