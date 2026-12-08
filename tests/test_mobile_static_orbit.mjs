import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userDataDir = path.resolve('C:\\Users\\Harshil Danidhariya\\.gemini\\antigravity-ide\\brain\\16966dc7-9085-45d3-ab6b-3dfb67425517\\scratch\\chrome-test-profile-static-orbit');

if (!fs.existsSync(userDataDir)) {
    fs.mkdirSync(userDataDir, { recursive: true });
}

async function run() {
    console.log('Starting Headless Chrome for Static Orbit Verification...');
    const chromeProc = spawn(chromePath, [
        '--headless=new',
        '--remote-debugging-port=9227',
        `--user-data-dir=${userDataDir}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-gpu',
        'http://localhost:5173/'
    ]);

    await new Promise(r => setTimeout(r, 2500));

    try {
        const resp = await fetch('http://127.0.0.1:9227/json');
        const tabs = await resp.json();
        const pageTab = tabs.find(t => t.type === 'page' && t.url.includes('5173')) || tabs[0];

        const ws = new WebSocket(pageTab.webSocketDebuggerUrl);
        let id = 1;
        const pending = new Map();

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.id && pending.has(data.id)) {
                const { resolve, reject } = pending.get(data.id);
                pending.delete(data.id);
                if (data.error) reject(data.error);
                else resolve(data.result);
            }
        };

        await new Promise((resolve, reject) => {
            ws.onopen = resolve;
            ws.onerror = reject;
        });

        const send = (method, params = {}) => {
            return new Promise((resolve, reject) => {
                const msgId = id++;
                pending.set(msgId, { resolve, reject });
                ws.send(JSON.stringify({ id: msgId, method, params }));
            });
        };

        await send('Page.enable');
        await send('Runtime.enable');
        await send('Page.navigate', { url: 'http://localhost:5173/' });
        await new Promise(r => setTimeout(r, 2000));

        const mobileViewports = [
            { w: 320, h: 600 },
            { w: 360, h: 800 },
            { w: 375, h: 667 },
            { w: 390, h: 844 },
            { w: 430, h: 932 },
            { w: 600, h: 900 },
            { w: 768, h: 1024 }
        ];

        console.log('\n======================================================');
        console.log('PART 1: VERIFYING STATIC POSITIONING ON MOBILE VIEWPORTS');
        console.log('======================================================');

        for (const vp of mobileViewports) {
            await send('Emulation.setDeviceMetricsOverride', {
                width: vp.w,
                height: vp.h,
                deviceScaleFactor: 1,
                mobile: true
            });
            await send('Runtime.evaluate', { expression: 'window.dispatchEvent(new Event("resize"))' });

            // Scroll to the active orbit stage (scrollY ~ 1800)
            await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 1800)' });
            await new Promise(r => setTimeout(r, 400));

            // Measure initial component coordinates
            const eval1 = await send('Runtime.evaluate', {
                expression: `
                    (() => {
                        const parts = document.querySelectorAll('.part');
                        const title = document.getElementById('partsTitle');
                        const titleRect = title ? title.getBoundingClientRect() : null;
                        const data = [];
                        parts.forEach((p, idx) => {
                            const rect = p.getBoundingClientRect();
                            data.push({
                                id: p.id || 'part_' + idx,
                                left: Math.round(rect.left),
                                right: Math.round(rect.right),
                                top: Math.round(rect.top),
                                bottom: Math.round(rect.bottom),
                                width: Math.round(rect.width),
                                height: Math.round(rect.height)
                            });
                        });
                        return {
                            innerWidth: window.innerWidth,
                            innerHeight: window.innerHeight,
                            scrollWidth: document.documentElement.scrollWidth,
                            titleBottom: titleRect ? Math.round(titleRect.bottom) : 0,
                            parts: data
                        };
                    })()
                `,
                returnByValue: true
            });

            const state1 = eval1.result.value;

            // Wait 500ms to test if parts move or stay completely static
            await new Promise(r => setTimeout(r, 500));

            const eval2 = await send('Runtime.evaluate', {
                expression: `
                    (() => {
                        const parts = document.querySelectorAll('.part');
                        const data = [];
                        parts.forEach((p, idx) => {
                            const rect = p.getBoundingClientRect();
                            data.push({
                                id: p.id || 'part_' + idx,
                                left: Math.round(rect.left),
                                top: Math.round(rect.top)
                            });
                        });
                        return data;
                    })()
                `,
                returnByValue: true
            });

            const state2 = eval2.result.value;

            // Check stability
            let maxDelta = 0;
            for (let i = 0; i < state1.parts.length; i++) {
                const dX = Math.abs(state1.parts[i].left - state2[i].left);
                const dY = Math.abs(state1.parts[i].top - state2[i].top);
                maxDelta = Math.max(maxDelta, dX, dY);
            }

            const isStatic = maxDelta === 0;

            // Check boundaries
            let hasOverlapWithTitle = false;
            let hasScreenSpill = false;
            for (const p of state1.parts) {
                if (p.top < state1.titleBottom) hasOverlapWithTitle = true;
                if (p.left < 0 || p.right > state1.innerWidth) hasScreenSpill = true;
            }

            const overflow = state1.scrollWidth > state1.innerWidth;

            console.log(`\nViewport ${vp.w}x${vp.h}:`);
            console.log(`  - 10 Parts Found: ${state1.parts.length === 10 ? 'YES' : 'NO'}`);
            console.log(`  - Completely Static (zero continuous movement): ${isStatic ? 'PASS ✅ (maxDelta=0px)' : 'FAIL ❌'}`);
            console.log(`  - Fits Within Viewport Width (${vp.w}px): ${!hasScreenSpill ? 'PASS ✅' : 'FAIL ❌'}`);
            console.log(`  - Horizontal Page Overflow: ${!overflow ? 'NONE (PASS ✅)' : 'OVERFLOW ❌'}`);
            console.log(`  - Clean Spacing Below Title (titleBottom=${state1.titleBottom}px, highest part top=${Math.min(...state1.parts.map(p => p.top))}px): ${!hasOverlapWithTitle ? 'PASS ✅' : 'OVERLAP ❌'}`);

            if (vp.w === 360) {
                // Capture screenshot for visual audit
                const shot = await send('Page.captureScreenshot', { format: 'png' });
                fs.writeFileSync(
                    'C:\\Users\\Harshil Danidhariya\\.gemini\\antigravity-ide\\brain\\16966dc7-9085-45d3-ab6b-3dfb67425517\\scratch\\mobile_static_orbit_360x800.png',
                    Buffer.from(shot.data, 'base64')
                );
                console.log('  - Screenshot captured at 360x800: mobile_static_orbit_360x800.png');
            }
        }

        console.log('\n======================================================');
        console.log('PART 2: VERIFYING ROTATING ORBIT PRESERVED ON DESKTOP');
        console.log('======================================================');

        const desktopViewports = [
            { w: 1024, h: 768 },
            { w: 1440, h: 900 }
        ];

        for (const vp of desktopViewports) {
            await send('Emulation.setDeviceMetricsOverride', {
                width: vp.w,
                height: vp.h,
                deviceScaleFactor: 1,
                mobile: false
            });
            await send('Runtime.evaluate', { expression: 'window.dispatchEvent(new Event("resize"))' });

            await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 1800)' });
            await new Promise(r => setTimeout(r, 400));

            const dt1 = await send('Runtime.evaluate', {
                expression: `
                    (() => {
                        const p0 = document.querySelector('.part');
                        if (!p0) return null;
                        const r = p0.getBoundingClientRect();
                        return { left: r.left || 0, top: r.top || 0, transform: p0.style.transform };
                    })()
                `,
                returnByValue: true
            });

            // Wait 500ms for rotation
            await new Promise(r => setTimeout(r, 500));

            const dt2 = await send('Runtime.evaluate', {
                expression: `
                    (() => {
                        const p0 = document.querySelector('.part');
                        if (!p0) return null;
                        const r = p0.getBoundingClientRect();
                        return { left: r.left || 0, top: r.top || 0, transform: p0.style.transform };
                    })()
                `,
                returnByValue: true
            });

            const deltaRect = Math.abs(dt1.result.value.left - dt2.result.value.left) + Math.abs(dt1.result.value.top - dt2.result.value.top);
            const transformChanged = dt1.result.value.transform !== dt2.result.value.transform;
            const isRotating = deltaRect > 0.5 || transformChanged;

            console.log(`\nDesktop Viewport ${vp.w}x${vp.h}:`);
            console.log(`  - 3D Continuous Orbit Rotation Active: ${isRotating ? `PASS ✅ (movement detected delta=${deltaRect.toFixed(2)}px, transform changed=${transformChanged})` : 'FAIL ❌'}`);
            console.log(`    Before: ${dt1.result.value.transform}`);
            console.log(`    After:  ${dt2.result.value.transform}`);
        }

        ws.close();
    } catch (err) {
        console.error('Error during test:', err);
    } finally {
        chromeProc.kill();
        console.log('\nHeadless Chrome closed.');
    }
}

run();
