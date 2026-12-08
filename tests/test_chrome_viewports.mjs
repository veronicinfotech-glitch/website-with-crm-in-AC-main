import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userDataDir = path.resolve('C:\\Users\\Harshil Danidhariya\\.gemini\\antigravity-ide\\brain\\16966dc7-9085-45d3-ab6b-3dfb67425517\\scratch\\chrome-test-profile');

if (!fs.existsSync(userDataDir)) {
    fs.mkdirSync(userDataDir, { recursive: true });
}

async function run() {
    console.log('Launching Headless Chrome on port 9224...');
    const chromeProc = spawn(chromePath, [
        '--headless=new',
        '--remote-debugging-port=9224',
        `--user-data-dir=${userDataDir}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-gpu',
        'http://localhost:5173/about'
    ]);

    // Give chrome 2.5s to start
    await new Promise(r => setTimeout(r, 2500));

    try {
        const resp = await fetch('http://127.0.0.1:9224/json');
        const tabs = await resp.json();
        console.log(`Found ${tabs.length} tabs`);
        const pageTab = tabs.find(t => t.type === 'page' && t.url.includes('5173')) || tabs[0];
        if (!pageTab) {
            throw new Error('No page tab found');
        }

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
        await send('DOM.enable');
        await send('Page.navigate', { url: 'http://localhost:5173/about' });
        await new Promise(r => setTimeout(r, 2000));

        const viewports = [
            { w: 320, h: 600 },
            { w: 360, h: 800 },
            { w: 375, h: 667 },
            { w: 390, h: 844 },
            { w: 414, h: 896 },
            { w: 430, h: 932 },
            { w: 600, h: 900 },
            { w: 768, h: 1024 },
            { w: 1024, h: 768 },
            { w: 1280, h: 800 },
            { w: 1440, h: 900 }
        ];

        console.log('\n--- TESTING /about ACROSS ALL VIEWPORTS ---');
        const results = [];

        for (const vp of viewports) {
            await send('Emulation.setDeviceMetricsOverride', {
                width: vp.w,
                height: vp.h,
                deviceScaleFactor: 1,
                mobile: vp.w <= 768
            });

            await new Promise(r => setTimeout(r, 300));

            const evalRes = await send('Runtime.evaluate', {
                expression: `
                    (() => {
                        const scrollW = document.documentElement.scrollWidth;
                        const innerW = window.innerWidth;
                        const clientW = document.documentElement.clientWidth;
                        
                        // Check which elements overflow if any
                        const overflowingElements = [];
                        const all = document.querySelectorAll('*');
                        for (let el of all) {
                            const rect = el.getBoundingClientRect();
                            if (rect.right > innerW + 1) {
                                overflowingElements.push({
                                    tag: el.tagName,
                                    className: (el.className && typeof el.className === 'string') ? el.className.slice(0, 50) : '',
                                    id: el.id || '',
                                    rectRight: Math.round(rect.right),
                                    rectWidth: Math.round(rect.width)
                                });
                            }
                        }
                        return {
                            scrollW,
                            innerW,
                            clientW,
                            hasOverflow: scrollW > innerW,
                            overflowCount: overflowingElements.length,
                            topOverflows: overflowingElements.slice(0, 5)
                        };
                    })()
                `,
                returnByValue: true
            });

            const data = evalRes.result.value;
            results.push({ viewport: `${vp.w}x${vp.h}`, ...data });

            const status = data.hasOverflow ? 'FAIL ❌' : 'PASS ✅';
            console.log(`[${status}] Viewport ${vp.w}x${vp.h}: scrollWidth=${data.scrollW}, innerWidth=${data.innerW}, clientWidth=${data.clientW}`);
            if (data.hasOverflow) {
                console.log('  Overflow elements:', JSON.stringify(data.topOverflows, null, 2));
            }
        }

        // Take a screenshot at 360x800
        await send('Emulation.setDeviceMetricsOverride', {
            width: 360,
            height: 800,
            deviceScaleFactor: 2,
            mobile: true
        });
        await new Promise(r => setTimeout(r, 400));
        const screenshotRes = await send('Page.captureScreenshot', { format: 'png' });
        const screenshotPath = path.resolve('C:\\Users\\Harshil Danidhariya\\.gemini\\antigravity-ide\\brain\\16966dc7-9085-45d3-ab6b-3dfb67425517\\scratch\\about_360x800_verified.png');
        fs.writeFileSync(screenshotPath, Buffer.from(screenshotRes.data, 'base64'));
        console.log(`\nScreenshot saved to: ${screenshotPath}`);

        ws.close();
    } catch (err) {
        console.error('Error during test:', err);
    } finally {
        chromeProc.kill();
        console.log('Chrome process closed.');
    }
}

run();
