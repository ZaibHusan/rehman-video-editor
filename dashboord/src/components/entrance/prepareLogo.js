function canRenderScene() {
    return window.WebGL2RenderingContext && !navigator.connection?.saveData
        && !(navigator.deviceMemory <= 2) && !(navigator.hardwareConcurrency <= 2);
}

// Start downloading on verification, but don't create a context until the cookie is confirmed.
export function prepareLogo() {
    if (!canRenderScene()) return null;
    return import('./logoScene.js').catch(() => null);
}
