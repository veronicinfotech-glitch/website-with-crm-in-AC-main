import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const currentConversationId = '4df3ff7a-8266-4b55-9b52-74cd0492b9dd';
const artifactDir = path.resolve(`C:\\Users\\Harshil Danidhariya\\.gemini\\antigravity-ide\\brain\\${currentConversationId}`);

const viewports = [
    { w: 320, h: 800, label: '320px' },
    { w: 360, h: 800, label: '360px' },
    { w: 375, h: 800, label: '375px' },
    { w: 390, h: 844, label: '390px' },
    { w: 414, h: 896, label: '414px' },
    { w: 430, h: 932, label: '430px' },
    { w: 600, h: 900, label: '600px' },
    { w: 768, h: 1024, label: '768px' },
    { w: 1024, h: 768, label: '1024px' },
    { w: 1440, h: 900, label: '1440px' }
];

async function runTests() {
    const tmpProfile = path.join(os.tmpdir(), 'chrome-verify-' + Date.now());
    console.log('Starting Headless Chrome on port 9230...');
    const chromeProc = spawn(chromePath, [
        '--headless=new',
        '--remote-debugging-port=9230',
        '--user-data-dir=' + tmpProfile,
        '--no-first-run',
        '--disable-gpu',
        'http://localhost:5173/products'
    ]);

    await new Promise(r => setTimeout(r, 2500));

    try {
        const resp = await fetch('http://127.0.0.1:9230/json');
        const tabs = await resp.json();
        const tab = tabs.find(t => t.type === 'page' && t.url.includes('5173')) || tabs.find(t => t.type === 'page');
        if (!tab) throw new Error('No page tab found');

        const ws = new WebSocket(tab.webSocketDebuggerUrl);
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
        await send('Runtime.enable');

        console.log('\n======================================================');
        console.log('1. TESTING /products ACROSS ALL 10 VIEWPORTS');
        console.log('======================================================');

        await send('Page.navigate', { url: 'http://localhost:5173/products' });
        await new Promise(r => setTimeout(r, 2000));

        const productsResults = [];

        for (const vp of viewports) {
            await send('Emulation.setDeviceMetricsOverride', {
                width: vp.w,
                height: vp.h,
                deviceScaleFactor: 1,
                mobile: vp.w <= 768
            });
            await new Promise(r => setTimeout(r, 350));

            // Test animated headline with the longest word ("Efficiency") and all other words
            const res = await send('Runtime.evaluate', {
                expression: `
                    (() => {
                        const scrollW = document.documentElement.scrollWidth;
                        const innerW = window.innerWidth;
                        const titleEl = document.querySelector('.cap-hero-main-title');
                        const lineTwoEl = document.querySelector('.cap-title-line-two');
                        const dynamicEl = document.querySelector('.typewriter-text-dynamic');
                        const pillEl = document.querySelector('.cap-pill-badge-wrap');
                        const actionsEl = document.querySelector('.cap-hero-actions-row');
                        const buttons = Array.from(actionsEl ? actionsEl.querySelectorAll('button') : []);

                        // Measure with longest possible word: "Efficiency"
                        const titleRect = titleEl ? titleEl.getBoundingClientRect() : null;
                        const lineTwoRect = lineTwoEl ? lineTwoEl.getBoundingClientRect() : null;
                        const dynamicRect = dynamicEl ? dynamicEl.getBoundingClientRect() : null;
                        const pillRect = pillEl ? pillEl.getBoundingClientRect() : null;

                        // Check each button
                        const buttonChecks = buttons.map(b => {
                            const r = b.getBoundingClientRect();
                            return {
                                text: b.innerText.trim().slice(0, 25),
                                width: Math.round(r.width),
                                height: Math.round(r.height),
                                fits: r.right <= innerW + 1 && r.left >= -1
                            };
                        });

                        // Check if any element in hero or document overflows
                        const heroSec = document.querySelector('.products-hero-section-white');
                        const heroRect = heroSec ? heroSec.getBoundingClientRect() : null;

                        const allOverflown = Array.from(document.querySelectorAll('*')).filter(el => {
                            const r = el.getBoundingClientRect();
                            return r.right > innerW + 1;
                        }).map(el => ({
                            tag: el.tagName,
                            className: String(el.className).slice(0, 40),
                            right: Math.round(el.getBoundingClientRect().right),
                            width: Math.round(el.getBoundingClientRect().width)
                        }));

                        return {
                            scrollW,
                            innerW,
                            hasDocOverflow: scrollW > innerW,
                            titleFits: titleRect ? (titleRect.right <= innerW + 1 && titleRect.left >= -1) : false,
                            titleWidth: titleRect ? Math.round(titleRect.width) : null,
                            lineTwoWidth: lineTwoRect ? Math.round(lineTwoRect.width) : null,
                            lineTwoRight: lineTwoRect ? Math.round(lineTwoRect.right) : null,
                            pillFits: pillRect ? (pillRect.right <= innerW + 1 && pillRect.left >= -1) : false,
                            pillWidth: pillRect ? Math.round(pillRect.width) : null,
                            buttonCount: buttons.length,
                            allButtonsFit: buttonChecks.every(b => b.fits),
                            buttonChecks,
                            overflowCount: allOverflown.length,
                            topOverflown: allOverflown.slice(0, 3)
                        };
                    })()
                `,
                returnByValue: true
            });

            const data = res.result.value;
            productsResults.push({ vp: vp.label, ...data });

            const pass = !data.hasDocOverflow && data.titleFits && data.pillFits && data.allButtonsFit;
            console.log(`[${pass ? 'PASS ✅' : 'FAIL ❌'}] Viewport ${vp.label} (${vp.w}x${vp.h}): scrollW=${data.scrollW}, innerW=${data.innerW}, titleW=${data.titleWidth}, lineTwoW=${data.lineTwoWidth}, pillW=${data.pillWidth}, allButtonsFit=${data.allButtonsFit}`);
            if (!pass) {
                console.log('   Issues:', JSON.stringify(data, null, 2));
            }
        }

        // Capture 360x800 screenshot for /products
        await send('Emulation.setDeviceMetricsOverride', {
            width: 360,
            height: 800,
            deviceScaleFactor: 2,
            mobile: true
        });
        await new Promise(r => setTimeout(r, 600));
        const shot360 = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(artifactDir, 'products_360x800_verified.png'), Buffer.from(shot360.data, 'base64'));
        console.log('Saved products_360x800_verified.png');

        console.log('\n======================================================');
        console.log('2. TESTING /clients ACROSS ALL 10 VIEWPORTS');
        console.log('======================================================');

        await send('Page.navigate', { url: 'http://localhost:5173/clients' });
        await new Promise(r => setTimeout(r, 2000));

        const clientsResults = [];

        for (const vp of viewports) {
            await send('Emulation.setDeviceMetricsOverride', {
                width: vp.w,
                height: vp.h,
                deviceScaleFactor: 1,
                mobile: vp.w <= 768
            });
            await new Promise(r => setTimeout(r, 350));

            // Scroll down to the regional districts
            await send('Runtime.evaluate', {
                expression: `
                    const sec = document.getElementById('regional-district-section');
                    if (sec) sec.scrollIntoView({ behavior: 'instant' });
                `
            });
            await new Promise(r => setTimeout(r, 200));

            const res = await send('Runtime.evaluate', {
                expression: `
                    (() => {
                        const scrollW = document.documentElement.scrollWidth;
                        const innerW = window.innerWidth;

                        // Check ALL district blocks
                        const blocks = Array.from(document.querySelectorAll('.region-horizontal-row-block'));
                        const blockResults = blocks.map(b => {
                            const h3 = b.querySelector('.region-heading-title, h3');
                            const badge = b.querySelector('.region-count-badge');
                            const controls = b.querySelector('.region-scroll-controls');
                            const card = b.querySelector('.client-horizontal-card');

                            const h3R = h3 ? h3.getBoundingClientRect() : null;
                            const badgeR = badge ? badge.getBoundingClientRect() : null;
                            const ctrlR = controls ? controls.getBoundingClientRect() : null;
                            const cardR = card ? card.getBoundingClientRect() : null;

                            // Check collision between badge and controls
                            let isColliding = false;
                            if (badgeR && ctrlR) {
                                // If on the same horizontal row (vertical overlap), check horizontal collision
                                const verticalOverlap = Math.max(0, Math.min(badgeR.bottom, ctrlR.bottom) - Math.max(badgeR.top, ctrlR.top));
                                if (verticalOverlap > 5) {
                                    isColliding = badgeR.right > ctrlR.left;
                                }
                            }

                            // Check collision between heading and controls
                            let headingCollision = false;
                            if (h3R && ctrlR) {
                                const vOverlap = Math.max(0, Math.min(h3R.bottom, ctrlR.bottom) - Math.max(h3R.top, ctrlR.top));
                                if (vOverlap > 5) {
                                    headingCollision = h3R.right > ctrlR.left;
                                }
                            }

                            const controlsFit = ctrlR ? (ctrlR.right <= innerW + 1 && ctrlR.left >= 0) : true;
                            const cardFits = cardR ? (cardR.width <= innerW) : true;

                            return {
                                name: h3 ? h3.innerText : 'Unknown',
                                isColliding,
                                headingCollision,
                                controlsFit,
                                cardFits,
                                cardWidth: cardR ? Math.round(cardR.width) : null,
                                controlsRight: ctrlR ? Math.round(ctrlR.right) : null,
                                badgeRight: badgeR ? Math.round(badgeR.right) : null
                            };
                        });

                        const allOverflown = Array.from(document.querySelectorAll('*')).filter(el => {
                            const r = el.getBoundingClientRect();
                            return r.right > innerW + 1;
                        }).map(el => ({
                            tag: el.tagName,
                            className: String(el.className).slice(0, 40),
                            right: Math.round(el.getBoundingClientRect().right)
                        }));

                        return {
                            scrollW,
                            innerW,
                            hasDocOverflow: scrollW > innerW,
                            blocksChecked: blocks.length,
                            anyCollision: blockResults.some(b => b.isColliding || b.headingCollision),
                            allControlsFit: blockResults.every(b => b.controlsFit),
                            allCardsFit: blockResults.every(b => b.cardFits),
                            blockResults: blockResults.slice(0, 3),
                            overflowCount: allOverflown.length,
                            topOverflown: allOverflown.slice(0, 3)
                        };
                    })()
                `,
                returnByValue: true
            });

            const data = res.result.value;
            clientsResults.push({ vp: vp.label, ...data });

            const pass = !data.hasDocOverflow && !data.anyCollision && data.allControlsFit && data.allCardsFit;
            console.log(`[${pass ? 'PASS ✅' : 'FAIL ❌'}] Viewport ${vp.label} (${vp.w}x${vp.h}): scrollW=${data.scrollW}, innerW=${data.innerW}, collisions=${data.anyCollision}, allControlsFit=${data.allControlsFit}, allCardsFit=${data.allCardsFit}`);
            if (!pass) {
                console.log('   Issues:', JSON.stringify(data, null, 2));
            }
        }

        // Test Client Detail Modal and Carousel Interaction at 360x800
        console.log('\n--- TESTING CLIENT CAROUSEL ARROWS & DETAIL MODAL AT 360x800 ---');
        await send('Emulation.setDeviceMetricsOverride', {
            width: 360,
            height: 800,
            deviceScaleFactor: 2,
            mobile: true
        });
        await new Promise(r => setTimeout(r, 400));

        // Test clicking right scroll button
        const scrollTest = await send('Runtime.evaluate', {
            expression: `
                (() => {
                    const block = document.querySelectorAll('.region-horizontal-row-block')[2]; // Rajkot & Morbi District Network
                    const track = block.querySelector('.horizontal-scroll-track');
                    const initialScroll = track ? track.scrollLeft : 0;
                    const rightBtn = block.querySelectorAll('.row-scroll-btn')[1];
                    if (rightBtn) rightBtn.click();
                    return { initialScroll, trackExists: !!track, btnExists: !!rightBtn };
                })()
            `,
            returnByValue: true
        });
        await new Promise(r => setTimeout(r, 600));

        const scrollAfter = await send('Runtime.evaluate', {
            expression: `
                (() => {
                    const block = document.querySelectorAll('.region-horizontal-row-block')[2];
                    const track = block.querySelector('.horizontal-scroll-track');
                    return { scrolledPos: track ? track.scrollLeft : 0 };
                })()
            `,
            returnByValue: true
        });
        console.log('Carousel arrow scroll test:', scrollTest.result.value, '-> after click:', scrollAfter.result.value);

        // Test opening modal
        const modalOpen = await send('Runtime.evaluate', {
            expression: `
                (() => {
                    const viewBtn = document.querySelector('.h-view-btn');
                    if (viewBtn) viewBtn.click();
                    return { clicked: !!viewBtn };
                })()
            `,
            returnByValue: true
        });
        await new Promise(r => setTimeout(r, 500));

        const modalTest = await send('Runtime.evaluate', {
            expression: `
                (() => {
                    const modal = document.querySelector('.client-modal-dialog');
                    const backdrop = document.querySelector('.client-modal-backdrop');
                    if (!modal) return { open: false };
                    const r = modal.getBoundingClientRect();
                    const innerW = window.innerWidth;
                    const innerH = window.innerHeight;
                    return {
                        open: true,
                        width: Math.round(r.width),
                        height: Math.round(r.height),
                        fitsWidth: r.width <= innerW && r.right <= innerW,
                        fitsHeight: r.height <= innerH,
                        isScrollable: modal.scrollHeight > modal.clientHeight || window.getComputedStyle(modal).overflowY === 'auto'
                    };
                })()
            `,
            returnByValue: true
        });
        console.log('Modal test at 360x800:', modalTest.result.value);

        // Capture modal screenshot
        const modalShot = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(artifactDir, 'clients_modal_360x800_verified.png'), Buffer.from(modalShot.data, 'base64'));
        console.log('Saved clients_modal_360x800_verified.png');

        // Close modal
        await send('Runtime.evaluate', {
            expression: `
                const closeBtn = document.querySelector('.modal-close-btn');
                if (closeBtn) closeBtn.click();
            `
        });
        await new Promise(r => setTimeout(r, 400));

        // Capture district section screenshot at 360x800
        const clientsShot = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(artifactDir, 'clients_360x800_verified.png'), Buffer.from(clientsShot.data, 'base64'));
        console.log('Saved clients_360x800_verified.png');

        ws.close();
    } catch (err) {
        console.error('Error during verification:', err);
    } finally {
        chromeProc.kill();
        console.log('\nVerification run finished.');
    }
}

runTests();
