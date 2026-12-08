import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userDataDir = path.resolve('C:\\Users\\Harshil Danidhariya\\.gemini\\antigravity-ide\\brain\\16966dc7-9085-45d3-ab6b-3dfb67425517\\scratch\\chrome-test-profile-home');

if (!fs.existsSync(userDataDir)) {
    fs.mkdirSync(userDataDir, { recursive: true });
}

async function run() {
    const chromeProc = spawn(chromePath, [
        '--headless=new',
        '--remote-debugging-port=9226',
        `--user-data-dir=${userDataDir}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-gpu',
        'http://localhost:5173/'
    ]);

    await new Promise(r => setTimeout(r, 2500));

    try {
        const resp = await fetch('http://127.0.0.1:9226/json');
        const tabs = await resp.json();
        const pageTab = tabs.find(t => t.type === 'page' && t.url.includes('5173')) || tabs[0];

        const ws = new WebSocket(pageTab.webSocketDebuggerUrl);
        let id = 1;
        const pending = new Map();
        const consoleErrors = [];

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.method === 'Runtime.consoleAPICalled' && data.params.type === 'error') {
                consoleErrors.push(data.params.args.map(a => a.value || a.description).join(' '));
            }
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

        await send('Emulation.setDeviceMetricsOverride', {
            width: 360,
            height: 800,
            deviceScaleFactor: 2,
            mobile: true
        });

        const stages = [
            { name: '1_hero', scrollY: 0 },
            { name: '2_travel', scrollY: 450 },
            { name: '3_orbit_stage2', scrollY: 1500 },
            { name: '4_orbit_stage3', scrollY: 2600 },
            { name: '5_mosaic_next_section', scrollY: 4200 }
        ];

        console.log('\n--- TESTING HOME AC SCROLL ANIMATION AT 360x800 ---');
        for (const stage of stages) {
            await send('Runtime.evaluate', { expression: `window.scrollTo(0, ${stage.scrollY})` });
            await new Promise(r => setTimeout(r, 400));

            const evalRes = await send('Runtime.evaluate', {
                expression: `
                    (() => {
                        const scrollW = document.documentElement.scrollWidth;
                        const innerW = window.innerWidth;
                        const flyingAC = document.getElementById('flyingAC');
                        const flyingAcVisible = flyingAC ? window.getComputedStyle(flyingAC).visibility : 'none';
                        const flyingAcOpacity = flyingAC ? window.getComputedStyle(flyingAC).opacity : '0';
                        return {
                            scrollW,
                            innerW,
                            hasOverflow: scrollW > innerW,
                            flyingAcVisible,
                            flyingAcOpacity
                        };
                    })()
                `,
                returnByValue: true
            });

            const data = evalRes.result.value;
            console.log(`Stage "${stage.name}" (scrollY=${stage.scrollY}): scrollW=${data.scrollW}, innerW=${data.innerW}, flyingAC visibility=${data.flyingAcVisible}, opacity=${data.flyingAcOpacity}`);

            const shot = await send('Page.captureScreenshot', { format: 'png' });
            fs.writeFileSync(
                `C:\\Users\\Harshil Danidhariya\\.gemini\\antigravity-ide\\brain\\16966dc7-9085-45d3-ab6b-3dfb67425517\\scratch\\home_anim_${stage.name}.png`,
                Buffer.from(shot.data, 'base64')
            );
        }

        console.log(`Console errors captured: ${consoleErrors.length}`);
        if (consoleErrors.length > 0) {
            console.log('Errors:', consoleErrors);
        }

        ws.close();
    } catch (err) {
        console.error('Error during test:', err);
    } finally {
        chromeProc.kill();
    }
}

run();
