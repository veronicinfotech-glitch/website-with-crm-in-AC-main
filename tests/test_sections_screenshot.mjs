import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userDataDir = path.resolve('C:\\Users\\Harshil Danidhariya\\.gemini\\antigravity-ide\\brain\\16966dc7-9085-45d3-ab6b-3dfb67425517\\scratch\\chrome-test-profile-2');

if (!fs.existsSync(userDataDir)) {
    fs.mkdirSync(userDataDir, { recursive: true });
}

async function run() {
    const chromeProc = spawn(chromePath, [
        '--headless=new',
        '--remote-debugging-port=9225',
        `--user-data-dir=${userDataDir}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-gpu',
        'http://localhost:5173/about'
    ]);

    await new Promise(r => setTimeout(r, 2500));

    try {
        const resp = await fetch('http://127.0.0.1:9225/json');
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
        await send('DOM.enable');
        await send('Page.navigate', { url: 'http://localhost:5173/about' });
        await new Promise(r => setTimeout(r, 2000));

        await send('Emulation.setDeviceMetricsOverride', {
            width: 360,
            height: 800,
            deviceScaleFactor: 2,
            mobile: true
        });

        // 1. Scroll to timeline (approx 1200px)
        await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 1200)' });
        await new Promise(r => setTimeout(r, 400));
        let shot = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(
            'C:\\Users\\Harshil Danidhariya\\.gemini\\antigravity-ide\\brain\\16966dc7-9085-45d3-ab6b-3dfb67425517\\scratch\\about_360_timeline.png',
            Buffer.from(shot.data, 'base64')
        );

        // 2. Scroll to Process / Standards (approx 2600px)
        await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 2600)' });
        await new Promise(r => setTimeout(r, 400));
        shot = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(
            'C:\\Users\\Harshil Danidhariya\\.gemini\\antigravity-ide\\brain\\16966dc7-9085-45d3-ab6b-3dfb67425517\\scratch\\about_360_standards.png',
            Buffer.from(shot.data, 'base64')
        );

        // 3. Scroll to CTA & Footer (approx 4500px)
        await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 4800)' });
        await new Promise(r => setTimeout(r, 400));
        shot = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(
            'C:\\Users\\Harshil Danidhariya\\.gemini\\antigravity-ide\\brain\\16966dc7-9085-45d3-ab6b-3dfb67425517\\scratch\\about_360_cta.png',
            Buffer.from(shot.data, 'base64')
        );

        console.log('All 3 section screenshots captured successfully.');
        ws.close();
    } catch (err) {
        console.error('Error during test:', err);
    } finally {
        chromeProc.kill();
    }
}

run();
