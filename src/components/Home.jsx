import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoginModal from './LoginModal';
import blueStarImg from '../images/blue_star.png';
import heroAcWebp from '../images/heroAC.webp';
import heroAcImg from '../images/heroAC.png';

import './Home.css';
import './Auth.css';

// ==========================================
// 1. HERO & AC TECHNOLOGY EXPERIENCE SECTION
// ==========================================
function AcTechnologyExperience() {
    const flyingACRef = useRef(null);
    const heroContentRef = useRef(null);
    const heroAcSlotRef = useRef(null);
    const heroSectionRef = useRef(null);
    const partsSectionRef = useRef(null);
    const partsTitleRef = useRef(null);
    const partsStageRef = useRef(null);
    const ringsRef = useRef(null);
    const centerGlowRef = useRef(null);
    const centerInfoRef = useRef(null);
    const progressBarRef = useRef(null);
    const typingTextRef = useRef(null);
    const partRefs = useRef([]);

    const typingStartedRef = useRef(false);
    const typingTimerRef = useRef(null);

    // TITLE & DESCRIPTION SCRIPTING ANIMATION STATE
    const [titleLine1, setTitleLine1] = useState("");
    const [titleLine2, setTitleLine2] = useState("");
    const [descText, setDescText] = useState("");
    const [activeStage, setActiveStage] = useState(1); // 1: line1, 2: line2, 3: desc, 4: complete
    const parallaxRef = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const text1 = "Cooling That";
        const text2 = "Works Smarter.";
        const fullDesc = "Precision climate engineering delivering powerful cooling, intelligent airflow, and 100% genuine component care.";

        const prefersReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced) {
            setTitleLine1(text1);
            setTitleLine2(text2);
            setDescText(fullDesc);
            setActiveStage(4);
            return;
        }

        let i = 0;
        let j = 0;
        let k = 0;
        let timer2 = null;
        let timer3 = null;

        const timer1 = setInterval(() => {
            if (i < text1.length) {
                i++;
                setTitleLine1(text1.slice(0, i));
            } else {
                clearInterval(timer1);
                setActiveStage(2);
                timer2 = setInterval(() => {
                    if (j < text2.length) {
                        j++;
                        setTitleLine2(text2.slice(0, j));
                    } else {
                        clearInterval(timer2);
                        setActiveStage(3);
                        timer3 = setInterval(() => {
                            if (k < fullDesc.length) {
                                k++;
                                setDescText(fullDesc.slice(0, k));
                            } else {
                                clearInterval(timer3);
                                setActiveStage(4);
                            }
                        }, 18);
                    }
                }, 40);
            }
        }, 40);

        return () => {
            clearInterval(timer1);
            if (timer2) clearInterval(timer2);
            if (timer3) clearInterval(timer3);
        };
    }, []);

    const partsData = [
        { id: "part1", name: "AC Copper Coil", desc: "High efficiency heat transfer", src: "/images/1.webp", fallbackSrc: "/images/1.jpeg", alt: "AC Spare Part" },
        { id: "part2", name: "Run Capacitor", desc: "Heavy duty motor start & run", src: "/images/ac-capacitor.webp", fallbackSrc: "/images/ac-capacitor.png", alt: "AC Capacitor" },
        { id: "part3", name: "Rotary Compressor", desc: "High torque chilling engine", src: "/images/ac-compressor.webp", fallbackSrc: "/images/ac-compressor.png", alt: "AC Compressor" },
        { id: "part4", name: "Power Contactor", desc: "Surge-protected heavy relay", src: "/images/ac-contactor.webp", fallbackSrc: "/images/ac-contactor.png", alt: "AC Contactor" },
        { id: "part5", name: "Electrical Wiring", desc: "Fire-retardant copper harness", src: "/images/ac-electrical-components.webp", fallbackSrc: "/images/ac-electrical-components.png", alt: "AC Electrical Components" },
        { id: "part6", name: "Air Filter", desc: "Anti-bacterial micro filtration", src: "/images/ac-filter.webp", fallbackSrc: "/images/ac-filter.png", alt: "AC Filter" },
        { id: "part7", name: "Blower Motor", desc: "Whisper-quiet airflow drive", src: "/images/ac-motor.webp", fallbackSrc: "/images/ac-motor.png", alt: "AC Motor" },
        { id: "part8", name: "Inverter PCB Board", desc: "Smart PID climate control logic", src: "/images/ac-pcb-board.webp", fallbackSrc: "/images/ac-pcb-board.png", alt: "AC PCB Board" },
        { id: "part9", name: "Refrigerant Valves", desc: "R32/R410a precision brass fittings", src: "/images/ac-refrigerant-accessories.webp", fallbackSrc: "/images/ac-refrigerant-accessories.png", alt: "AC Refrigerant Accessories" },
        { id: "part10", name: "Thermal Sensor", desc: "Digital micro-temp monitoring", src: "/images/ac-sensor.webp", fallbackSrc: "/images/ac-sensor.png", alt: "AC Sensor" }
    ];

    const layoutRef = useRef({
        vw: typeof window !== 'undefined' ? window.innerWidth : 1200,
        vh: typeof window !== 'undefined' ? window.innerHeight : 800,
        isMobile: false,
        sectionTop: 0,
        sectionHeight: 0,
        scrollLength: 1,
        startX: 72,
        startY: 50,
        slotDocY: 400,
        circleCenterY: 58,
        rxStage2: 300,
        ryStage2: 220,
        rxStage3: 350,
        ryStage3: 250
    });
    const partsHiddenRef = useRef(false);
    const flyingAcHiddenRef = useRef(false);
    const lastProgressRef = useRef(-1);
    const lastOrbitOpacityRef = useRef(-1);

    useEffect(() => {
        const clamp = (val, min = 0, max = 1) => Math.min(Math.max(val, min), max);
        const range = (val, start, end) => clamp((val - start) / (end - start));
        const lerp = (start, end, amount) => start + (end - start) * amount;
        const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
        const ease = (t) => { t = clamp(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const recalculateLayout = () => {
            const vw = window.innerWidth || document.documentElement.clientWidth || 1200;
            const vh = window.innerHeight || document.documentElement.clientHeight || 800;
            const isMobile = vw <= 991;

            // Section height shortened substantially: ~2.1vh on desktop, ~1.75vh on mobile
            let sectionTop = vh;
            let sectionHeight = vh * (isMobile ? 1.75 : 2.1);
            if (partsSectionRef.current) {
                const rect = partsSectionRef.current.getBoundingClientRect();
                sectionTop = rect.top + window.scrollY;
                sectionHeight = partsSectionRef.current.offsetHeight || (vh * (isMobile ? 1.75 : 2.1));
            }
            const scrollLength = Math.max(1, sectionHeight - vh);

            // Compute precise coordinates for hero AC starting slot
            let startX = isMobile ? 50 : 72;
            let startY = isMobile ? 38 : 50;
            let slotDocY = vh * (isMobile ? 0.38 : 0.50);

            if (heroAcSlotRef.current) {
                const slotRect = heroAcSlotRef.current.getBoundingClientRect();
                if (slotRect.width > 0 && slotRect.height > 0) {
                    slotDocY = slotRect.top + window.scrollY + slotRect.height / 2;
                    startX = ((slotRect.left + slotRect.width / 2) / vw) * 100;
                    startY = (slotDocY / vh) * 100;
                }
            }

            // Calculate destination in component circle dynamically
            let circleCenterY = isMobile ? 58 : 57;
            if (ringsRef.current) {
                const ringEl = ringsRef.current;
                const stickyEl = ringEl.closest('.parts-sticky') || partsSectionRef.current;
                if (stickyEl) {
                    const ringRect = ringEl.getBoundingClientRect();
                    const stickyRect = stickyEl.getBoundingClientRect();
                    const stickyHeight = stickyEl.offsetHeight || vh;
                    if (stickyRect.height > 0 && ringRect.height > 0) {
                        const computedY = ((ringRect.top + ringRect.height / 2 - stickyRect.top) / stickyHeight) * 100;
                        if (computedY >= 35 && computedY <= 80) {
                            circleCenterY = computedY;
                        }
                    }
                }
            } else if (partsStageRef.current) {
                const stageEl = partsStageRef.current;
                const stickyEl = stageEl.closest('.parts-sticky') || partsSectionRef.current;
                if (stickyEl) {
                    const stageRect = stageEl.getBoundingClientRect();
                    const stickyRect = stickyEl.getBoundingClientRect();
                    const stickyHeight = stickyEl.offsetHeight || vh;
                    if (stickyRect.height > 0 && stageRect.height > 0) {
                        const computedY = ((stageRect.top + stageRect.height / 2 - stickyRect.top) / stickyHeight) * 100;
                        if (computedY >= 35 && computedY <= 80) {
                            circleCenterY = computedY;
                        }
                    }
                }
            }

            let compHalfW = 75;
            let compHalfH = 65;
            let safePaddingX = 35;
            let safePaddingY = 24;

            if (vw <= 450) {
                compHalfW = 32;
                compHalfH = 28;
                safePaddingX = 14;
                safePaddingY = 20;
            } else if (vw <= 768) {
                compHalfW = 40;
                compHalfH = 35;
                safePaddingX = 18;
                safePaddingY = 22;
            } else if (vw <= 1100) {
                compHalfW = 55;
                compHalfH = 48;
                safePaddingX = 24;
                safePaddingY = 22;
            }

            // Stage center is vertically centered at 57% of parts-sticky
            const stageCenterY = vh * (isMobile ? 0.58 : 0.57);

            // Calculate title bottom to ensure rotating components never collide with heading or chips
            let titleBottom = isMobile ? 100 : 145;
            if (partsTitleRef.current) {
                const titleRect = partsTitleRef.current.getBoundingClientRect();
                if (titleRect && titleRect.height > 0) {
                    const titleTop = Math.max(14, vh * (isMobile ? 0.025 : 0.038));
                    titleBottom = titleTop + titleRect.height;
                }
            }

            const availableUpward = stageCenterY - titleBottom - safePaddingY - compHalfH;
            const availableDownward = vh - stageCenterY - compHalfH - safePaddingY;

            const perspectiveFactorX = (vw > 768) ? 1.09 : 1.03;
            const maxRx = Math.max(90, ((vw * 0.5 - safePaddingX) / perspectiveFactorX) - compHalfW);
            const maxRy = Math.max(70, Math.min(availableUpward, availableDownward));

            const rxStage3 = maxRx;
            const ryStage3 = maxRy;
            const rxStage2 = maxRx * (vw <= 768 ? 0.90 : 0.88);
            const ryStage2 = maxRy * (vw <= 768 ? 0.88 : 0.86);

            layoutRef.current = {
                vw,
                vh,
                isMobile,
                sectionTop,
                sectionHeight,
                scrollLength,
                startX,
                startY,
                slotDocY,
                circleCenterY,
                rxStage2,
                ryStage2,
                rxStage3,
                ryStage3
            };

            // MOBILE: Calculate static positions once for lightweight, smooth rendering
            if (isMobile) {
                const rxStatic = Math.max(65, Math.min((vw * 0.5) - safePaddingX - compHalfW, vw <= 450 ? 135 : 220));
                const ryStatic = Math.max(65, Math.min(availableUpward, availableDownward, vw <= 450 ? 125 : 160));
                const numParts = partRefs.current.length || 10;

                partRefs.current.forEach((part, index) => {
                    if (!part) return;
                    const baseAngle = (index / numParts) * 2 * Math.PI - (Math.PI / 2);
                    const staticX = rxStatic * Math.cos(baseAngle);
                    const staticY = ryStatic * Math.sin(baseAngle);

                    part.style.transform = `translate(-50%, -50%) translate3d(${staticX.toFixed(1)}px, ${staticY.toFixed(1)}px, 0)`;
                    part.style.opacity = '1';
                    part.style.visibility = 'visible';
                });

                if (partsStageRef.current) {
                    partsStageRef.current.style.transform = 'translate(-50%, -50%)';
                    partsStageRef.current.style.top = '58%';
                    partsStageRef.current.style.perspective = 'none';
                }
            } else {
                // Desktop: reset stage properties for 3D rotation loop
                if (partsStageRef.current) {
                    partsStageRef.current.style.opacity = '1';
                    partsStageRef.current.style.visibility = 'visible';
                    partsStageRef.current.style.pointerEvents = 'none';
                    partsStageRef.current.style.perspective = '1400px';
                    partsStageRef.current.style.top = '57%';
                }
            }
        };

        const startTyping = () => {
            if (typingStartedRef.current || !typingTextRef.current) return;
            typingStartedRef.current = true;
            typingTextRef.current.innerHTML = "";
            let i = 0;
            const typingMessage = "Technology\nFrom The Inside.";

            const typeNext = () => {
                if (!typingTextRef.current) return;
                if (i >= typingMessage.length) return;
                const char = typingMessage[i++];
                typingTextRef.current.innerHTML += char === "\n" ? "<br>" : char;
                const delay = char === "." ? 140 : char === " " ? 25 : 35;
                typingTimerRef.current = setTimeout(typeNext, delay);
            };
            typeNext();
        };

        const resetTyping = () => {
            if (typingStartedRef.current) {
                typingStartedRef.current = false;
                if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
                if (typingTextRef.current) typingTextRef.current.innerHTML = "";
            }
        };

        const update = (now = performance.now()) => {
            const scroll = window.scrollY;
            const {
                vw,
                vh,
                isMobile,
                sectionTop,
                sectionHeight,
                scrollLength,
                startX,
                startY,
                slotDocY,
                circleCenterY,
                rxStage2,
                ryStage2,
                rxStage3,
                ryStage3
            } = layoutRef.current;

            /* ==========================================
               SECTION PROGRESS TIMELINE (ZERO LAYOUT READS)
               ========================================== */
            const rectTop = sectionTop - scroll;
            const p = clamp(-rectTop / scrollLength, 0, 1);

            if (progressBarRef.current) {
                if (Math.abs(p - lastProgressRef.current) > 0.002) {
                    lastProgressRef.current = p;
                    progressBarRef.current.style.height = `${(p * 100).toFixed(1)}%`;
                }
            }

            /* STAGE 4 EXIT FACTOR: (0.88 -> 0.98) */
            const exitProgress = smooth(range(p, 0.88, 0.98));
            const fadeExit = 1 - exitProgress;

            /* ==========================================
               STAGE 2 & 3: ORBIT COMPONENTS
               ========================================== */
            const orbitEnter = smooth(range(p, 0.02, 0.16));
            const orbitOpacity = orbitEnter * fadeExit;
            const expandProgress = smooth(range(p, 0.22, 0.64));

            if (isMobile) {
                /* MOBILE: Zero per-frame trigonometry writes */
                if (orbitOpacity <= 0.001) {
                    if (!partsHiddenRef.current) {
                        partsHiddenRef.current = true;
                        if (partsStageRef.current) {
                            partsStageRef.current.style.opacity = '0';
                            partsStageRef.current.style.visibility = 'hidden';
                            partsStageRef.current.style.pointerEvents = 'none';
                        }
                    }
                } else {
                    partsHiddenRef.current = false;
                    if (Math.abs(orbitOpacity - lastOrbitOpacityRef.current) > 0.004) {
                        lastOrbitOpacityRef.current = orbitOpacity;
                        if (partsStageRef.current) {
                            partsStageRef.current.style.opacity = orbitOpacity.toFixed(3);
                            partsStageRef.current.style.visibility = 'visible';
                            partsStageRef.current.style.pointerEvents = orbitOpacity > 0.5 ? 'auto' : 'none';
                        }
                    }
                }
            } else {
                /* DESKTOP: FULL 3D ROTATING ORBIT ANIMATION */
                let currentRadiusX = lerp(rxStage2, rxStage3, expandProgress);
                let currentRadiusY = lerp(ryStage2, ryStage3, expandProgress);

                if (exitProgress > 0) {
                    currentRadiusX *= lerp(1, 1.05, exitProgress);
                    currentRadiusY *= lerp(1, 1.05, exitProgress);
                }

                const continuousRot = prefersReducedMotion ? 0 : (now * 0.00018) % (2 * Math.PI);
                const numParts = partRefs.current.length || 10;

                if (orbitOpacity <= 0.001) {
                    if (!partsHiddenRef.current) {
                        partsHiddenRef.current = true;
                        partRefs.current.forEach((part) => {
                            if (part) {
                                part.style.opacity = '0';
                                part.style.visibility = 'hidden';
                                part.style.pointerEvents = 'none';
                            }
                        });
                    }
                } else {
                    partsHiddenRef.current = false;
                    const partScale = lerp(0.65, 1, orbitEnter);
                    const scaleStr = partScale.toFixed(3);
                    const opStr = orbitOpacity.toFixed(3);
                    const ptrEvt = orbitOpacity > 0.5 ? 'auto' : 'none';

                    partRefs.current.forEach((part, index) => {
                        if (!part) return;

                        const baseAngle = (index / numParts) * 2 * Math.PI - (Math.PI / 2);
                        const currentAngle = baseAngle + continuousRot;

                        const x = currentRadiusX * Math.cos(currentAngle);
                        const y = currentRadiusY * Math.sin(currentAngle);
                        const z = lerp(-25, 18, Math.sin(currentAngle));

                        part.style.visibility = 'visible';
                        part.style.opacity = opStr;
                        part.style.pointerEvents = ptrEvt;
                        part.style.transform = `
                            translate(-50%, -50%)
                            translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px)
                            scale(${scaleStr})
                        `;
                    });
                }

                /* STAGE 3D PERSPECTIVE (Desktop only) */
                if (partsStageRef.current) {
                    const stageRotX = lerp(5, -4, expandProgress);
                    const stageRotY = lerp(-6, 8, expandProgress);
                    const mouseTiltX = (parallaxRef.current.y || 0) * -0.35;
                    const mouseTiltY = (parallaxRef.current.x || 0) * 0.45;
                    partsStageRef.current.style.transform = `
                        translate(-50%, -50%)
                        perspective(1400px)
                        rotateX(${(stageRotX + mouseTiltX).toFixed(2)}deg)
                        rotateY(${(stageRotY + mouseTiltY).toFixed(2)}deg)
                    `;
                }
            }

            /* RINGS & CENTER GLOW */
            const ringEnter = smooth(range(p, 0.03, 0.16));
            if (ringsRef.current) {
                const ringScale = lerp(0.85, 1.08, ringEnter) * lerp(1, 1.48, expandProgress);
                ringsRef.current.style.opacity = (ringEnter * fadeExit).toFixed(3);
                ringsRef.current.style.transform = `
                    translate(-50%, -50%)
                    scale(${ringScale.toFixed(3)})
                `;
            }

            if (centerGlowRef.current) {
                const glowScale = lerp(0.7, 1.25, expandProgress);
                centerGlowRef.current.style.opacity = (orbitEnter * fadeExit).toFixed(3);
                centerGlowRef.current.style.transform = `
                    translate(-50%, -50%)
                    scale(${glowScale.toFixed(3)})
                `;
            }

            /* TECHNOLOGY TITLE & BADGES */
            const titleEnter = smooth(range(p, 0.03, 0.14));
            const titleOpacity = titleEnter * fadeExit;
            const titleY = lerp(-20, 0, titleEnter);

            if (partsTitleRef.current) {
                partsTitleRef.current.style.opacity = titleOpacity.toFixed(3);
                partsTitleRef.current.style.transform = `translateX(-50%) translateY(${titleY.toFixed(1)}px)`;
            }

            /* CENTER INFO */
            const infoIn = smooth(range(p, 0.16, 0.32));
            const infoOut = smooth(range(p, 0.44, 0.56));
            const infoOpacity = infoIn * (1 - infoOut) * fadeExit;

            if (centerInfoRef.current) {
                centerInfoRef.current.style.opacity = infoOpacity.toFixed(3);

                if (infoIn > 0.15 && !infoOut) {
                    startTyping();
                } else if (p < 0.14) {
                    resetTyping();
                }

                const infoScale = lerp(0.85, 1, infoIn);
                centerInfoRef.current.style.transform = `
                    translate(-50%, -50%)
                    scale(${infoScale.toFixed(3)})
                `;
            }

            /* ==========================================
               MAIN COORDINATED AC ANIMATION (FLYING AC)
               Smooth flight from hero slot into technology showcase orbit,
               and graceful exit into Mosaic Services.
               ========================================== */
            const targetX = 50;
            const targetY = isMobile ? circleCenterY : 57;
            let acX = targetX;
            let acY = targetY;
            let acRX = 0;
            let acRY = 0;
            let acScale = 0.88;
            let acOpacity = 1;

            if (scroll < sectionTop) {
                // In Hero or transitioning from Hero into Parts
                if (isMobile) {
                    // Mobile: Continuous, clamped timeline
                    // Phase 1: Smooth handoff from hero starting slot to viewport center (50% vh)
                    // Phase 2: Hold at viewport center through remaining hero transition
                    const heroHandoffEnd = Math.max(120, Math.min(sectionTop * 0.70, vh * 0.55));
                    const toCenterProgress = smooth(range(scroll, 0, heroHandoffEnd));

                    acX = 50;
                    acY = lerp(startY, 50, toCenterProgress);
                    acScale = lerp(1.0, 0.90, toCenterProgress);
                    acOpacity = 1;

                    if (heroContentRef.current) {
                        heroContentRef.current.style.opacity = (1 - smooth(range(scroll, sectionTop * 0.55, sectionTop * 0.95))).toFixed(3);
                        heroContentRef.current.style.transform = 'none';
                    }
                } else {
                    // Desktop: full 3D arc flight from hero right column into center stage
                    const travel = ease(range(scroll, 0, sectionTop));
                    acX = lerp(startX, targetX, travel);
                    acY = lerp(startY, targetY, travel);
                    acRY = prefersReducedMotion ? 0 : Math.sin(travel * Math.PI) * 14;
                    acRX = prefersReducedMotion ? 0 : Math.sin(travel * Math.PI) * -5;
                    acScale = lerp(1, 0.88, travel);
                    acOpacity = 1;

                    if (heroContentRef.current) {
                        const heroMove = smooth(range(travel, 0.10, 1));
                        heroContentRef.current.style.transform = `
                            translate3d(${lerp(0, -45, heroMove).toFixed(1)}px, ${lerp(0, -25, heroMove).toFixed(1)}px, 0)
                            scale(${lerp(1, 0.96, heroMove).toFixed(3)})
                        `;
                        heroContentRef.current.style.opacity = (1 - smooth(range(travel, 0.65, 1))).toFixed(3);
                    }
                }
            } else {
                // Inside Parts section
                if (heroContentRef.current) {
                    heroContentRef.current.style.opacity = '0';
                }

                if (isMobile) {
                    // Mobile:
                    // Phase 3: Hold at viewport center (50% vh) while component separation & reassembly plays
                    // Phase 4: Smooth travel from viewport center (50% vh) into component circle (circleCenterY) only at p >= 0.65
                    const acFadeOut = smooth(range(p, 0.16, 0.32));
                    const acReturn = smooth(range(p, 0.46, 0.64));

                    acOpacity = clamp(1 - acFadeOut + acReturn, 0, 1);
                    acScale = lerp(0.90, 0.55, acFadeOut);
                    if (p > 0.40) {
                        acScale = lerp(0.55, 0.90, acReturn);
                    }

                    // Travel into component circle only after component animation finishes reassembly
                    const circleHandoff = smooth(range(p, 0.65, 0.85));
                    acX = 50;
                    acY = lerp(50, circleCenterY, circleHandoff);
                    if (circleHandoff > 0) {
                        acScale = lerp(0.90, 0.85, circleHandoff);
                    }
                } else {
                    const acFadeOut = smooth(range(p, 0.16, 0.32));
                    const acReturn = smooth(range(p, 0.46, 0.64));

                    acOpacity = clamp(1 - acFadeOut + acReturn, 0, 1);
                    acScale = lerp(0.88, 0.52, acFadeOut);
                    if (p > 0.40) {
                        acScale = lerp(0.52, 1.0, acReturn);
                    }

                    if (!prefersReducedMotion) {
                        acRX = lerp(0, -3, acFadeOut);
                        acRY = Math.sin(acFadeOut * Math.PI) * 6;
                    }
                }
            }

            // Exit into Mosaic Services (fadeExit: 0.88 -> 0.98)
            acOpacity *= fadeExit;
            if (p >= 0.88) {
                acScale *= lerp(1, 0.90, exitProgress);
            }

            const isPastSection = p >= 1 || (rectTop + sectionHeight) <= 0;
            if (isPastSection) {
                acOpacity = 0;
            }

            if (flyingACRef.current) {
                if (isPastSection || acOpacity <= 0.001) {
                    if (!flyingAcHiddenRef.current) {
                        flyingAcHiddenRef.current = true;
                        flyingACRef.current.style.opacity = '0';
                        flyingACRef.current.style.visibility = 'hidden';
                    }
                } else {
                    flyingAcHiddenRef.current = false;
                    const posX = (acX / 100) * vw;
                    const posY = (acY / 100) * vh;

                    flyingACRef.current.style.opacity = acOpacity.toFixed(3);
                    flyingACRef.current.style.visibility = 'visible';

                    if (isMobile) {
                        flyingACRef.current.style.transform = `
                            translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0)
                            translate(-50%, -50%)
                            scale(${acScale.toFixed(3)})
                        `;
                    } else {
                        flyingACRef.current.style.transform = `
                            translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0)
                            translate(-50%, -50%)
                            rotateX(${acRX.toFixed(2)}deg)
                            rotateY(${acRY.toFixed(2)}deg)
                            scale(${acScale.toFixed(3)})
                        `;
                    }
                }
            }
        };

        recalculateLayout();
        update(performance.now());

        let isSectionVisible = true;
        let isHeroVisible = true;
        let animId = null;

        // Efficient loop: continuous RAF runs ONLY when desktop parts 3D orbit is active
        const tick = (now) => {
            const { isMobile, sectionTop, scrollLength } = layoutRef.current;
            const scroll = window.scrollY;

            // If past section or offscreen, cancel animation loop
            if (!isSectionVisible && scroll > sectionTop + layoutRef.current.sectionHeight + 100) {
                animId = null;
                return;
            }

            update(now);

            const p = clamp((scroll - sectionTop) / scrollLength, 0, 1);
            // Continuous RAF loop is ONLY necessary for desktop 3D orbit rotation between p: 0.02 and 0.95
            if (!isMobile && !prefersReducedMotion && p > 0.02 && p < 0.95 && isSectionVisible) {
                animId = requestAnimationFrame(tick);
            } else {
                animId = null;
            }
        };

        const scheduleFrame = () => {
            if (!animId) {
                animId = requestAnimationFrame(tick);
            }
        };

        const stopAnimationLoop = () => {
            if (animId) {
                cancelAnimationFrame(animId);
                animId = null;
            }
        };

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.target === partsSectionRef.current) {
                        isSectionVisible = entry.isIntersecting;
                    }
                    if (entry.target === heroSectionRef.current) {
                        isHeroVisible = entry.isIntersecting;
                    }
                });

                if (isSectionVisible || isHeroVisible) {
                    scheduleFrame();
                } else {
                    stopAnimationLoop();
                }
            },
            { rootMargin: '150px 0px 150px 0px', threshold: 0 }
        );

        if (partsSectionRef.current) observer.observe(partsSectionRef.current);
        if (heroSectionRef.current) observer.observe(heroSectionRef.current);

        // Initial render frame
        scheduleFrame();

        let lastScroll = -1;
        const handleScroll = () => {
            const currentScroll = window.scrollY;
            if (Math.abs(currentScroll - lastScroll) > 0.5) {
                lastScroll = currentScroll;
                scheduleFrame();
            }
        };

        let resizeTimer = null;
        const handleResizeOrOrientation = () => {
            if (resizeTimer) clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                recalculateLayout();
                scheduleFrame();
            }, 60);
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                stopAnimationLoop();
            } else {
                recalculateLayout();
                scheduleFrame();
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("resize", handleResizeOrOrientation, { passive: true });
        window.addEventListener("orientationchange", handleResizeOrOrientation, { passive: true });
        document.addEventListener("visibilitychange", handleVisibilityChange);

        const handlePointerMove = (e) => {
            if (window.innerWidth <= 991) return;
            const x = ((e.clientX / window.innerWidth) - 0.5) * 12;
            const y = ((e.clientY / window.innerHeight) - 0.5) * 12;
            parallaxRef.current = { x, y };
        };
        window.addEventListener("pointermove", handlePointerMove, { passive: true });

        return () => {
            stopAnimationLoop();
            observer.disconnect();
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleResizeOrOrientation);
            window.removeEventListener("orientationchange", handleResizeOrOrientation);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("pointermove", handlePointerMove);
            if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
            if (resizeTimer) clearTimeout(resizeTimer);
        };
    }, []);

    useEffect(() => {
        // When hero typing stages complete and DOM heights stabilize, refresh slot measurements
        if (heroAcSlotRef.current) {
            const slotRect = heroAcSlotRef.current.getBoundingClientRect();
            if (slotRect.width > 0 && slotRect.height > 0) {
                const vw = window.innerWidth || 1200;
                const vh = window.innerHeight || 800;
                layoutRef.current.slotDocY = slotRect.top + window.scrollY + slotRect.height / 2;
                layoutRef.current.startX = layoutRef.current.isMobile ? 50 : ((slotRect.left + slotRect.width / 2) / vw) * 100;
                layoutRef.current.startY = (layoutRef.current.slotDocY / vh) * 100;
                if (window.scrollY === 0 && flyingACRef.current) {
                    const posX = (layoutRef.current.startX / 100) * vw;
                    const posY = (layoutRef.current.startY / 100) * vh;
                    flyingACRef.current.style.transform = `
                        translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0)
                        translate(-50%, -50%)
                        scale(1.000)
                    `;
                }
            }
        }
    }, [activeStage]);

    return (
        <>
            {/* HERO SECTION */}
            <section
                className="hero"
                id="hero"
                ref={heroSectionRef}
            >
                <div className="hero-grid"></div>
                <div className="hero-glow"></div>
                <div className="hero-circle"></div>
                <div className="hero-dot one"></div>
                <div className="hero-dot two"></div>

                <div className="hero-container">
                    <div
                        className="hero-content"
                        id="heroContent"
                        ref={heroContentRef}
                    >
                        <div className="hero-text-block">
                            <h1 className="hero-title">
                                <span className="title-line">
                                    <span className="title-word">{titleLine1}</span>
                                    {activeStage === 1 && <span className="title-cursor"></span>}
                                </span>
                                <span className="title-line title-accent">
                                    <span className="title-word">{titleLine2}</span>
                                    {activeStage === 2 && <span className="title-cursor"></span>}
                                </span>
                            </h1>

                            <p className="hero-description">
                                <span>{descText}</span>
                                {activeStage === 3 && <span className="title-cursor desc-cursor"></span>}
                            </p>
                        </div>

                        {/* HERO AC SLOT: Dedicated layout slot preventing overlap on all screen widths */}
                        <div className="hero-ac-slot" ref={heroAcSlotRef} aria-hidden="true">
                            <div className="hero-ac-slot-glow"></div>
                        </div>

                        <div className={`hero-features ${activeStage >= 2 ? 'active-reveal' : ''}`}>
                            <div className="hero-feature">
                                <div className="feature-dot"></div> Powerful Cooling
                            </div>
                            <div className="hero-feature">
                                <div className="feature-dot"></div> Intelligent Airflow
                            </div>
                            <div className="hero-feature">
                                <div className="feature-dot"></div> Energy Efficient
                            </div>
                            <div className="hero-feature">
                                <div className="feature-dot"></div> Genuine Spare Parts
                            </div>
                        </div>

                        <div className={`hero-stats ${activeStage >= 2 ? 'active-reveal' : ''}`}>
                            <div className="hero-stat">
                                <strong>100%</strong>
                                <span>Genuine Parts</span>
                            </div>
                            <div className="hero-stat">
                                <strong>10+</strong>
                                <span>Core Components</span>
                            </div>
                            <div className="hero-stat">
                                <strong>24/7</strong>
                                <span>Cooling Comfort</span>
                            </div>
                        </div>

                        <div className={`hero-buttons-wrap ${activeStage >= 2 ? 'active-reveal' : ''}`}>
                            <Link to="/about" className="hero-button primary-hero-btn">
                                <span>About Us</span>
                                <svg className="hero-btn-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M5 12h14"></path>
                                    <path d="M12 5l7 7-7 7"></path>
                                </svg>
                            </Link>
                            <Link to="/book-service" className="hero-button secondary-hero-btn">
                                <span>Book AC Service</span>
                                <svg className="hero-btn-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                                </svg>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* FLYING MAIN AC: COORDINATED SCROLL ANIMATION FROM HERO TO TECHNOLOGY */}
            <div className="flying-ac" id="flyingAC" ref={flyingACRef}>
                <picture>
                    <source srcSet={heroAcWebp} type="image/webp" />
                    <img
                        src={heroAcImg}
                        alt="Prince AC Air Conditioner"
                        className="flying-ac-img"
                        width="700"
                        height="250"
                        loading="eager"
                        fetchPriority="high"
                        decoding="async"
                    />
                </picture>
            </div>

            {/* PARTS SECTION */}
            <section className="parts-section" id="partsSection" ref={partsSectionRef}>
                <div className="parts-sticky">
                    <div className="parts-grid"></div>
                    <div className="bg-word">AIRFLOW</div>
                    <div className="center-glow" id="centerGlow" ref={centerGlowRef}></div>

                    <div className="rings" id="rings" ref={ringsRef}>
                        <div className="ring-dot"></div>
                        <div className="parts-radar-outer"></div>
                        <div className="parts-radar-inner"></div>
                        <div className="hologram-ring-3d"></div>
                        <div className="hologram-ring-3d secondary"></div>
                    </div>

                    {/* TECHNOLOGY SECTION HEADING & BADGES: Cleanly above the orbit */}
                    <div className="parts-title" id="partsTitle" ref={partsTitleRef}>
                        <div className="parts-title-small">
                            Inside The Technology
                        </div>
                        <h2>Every Detail. Engineered.</h2>
                        <div className="parts-tech-badges">
                            <span className="tech-badge"><span className="badge-bullet"></span> 100% Genuine OEM</span>
                            <span className="tech-badge"><span className="badge-bullet"></span> Precision Airflow</span>
                            <span className="tech-badge"><span className="badge-bullet"></span> Smart Inverter PCB</span>
                            <span className="tech-badge"><span className="badge-bullet"></span> Thermal Sensors</span>
                        </div>
                    </div>

                    <div className="parts-stage" id="partsStage" ref={partsStageRef}>
                        {partsData.map((part, index) => (
                            <div
                                className="part"
                                id={part.id}
                                key={part.id}
                                ref={(el) => (partRefs.current[index] = el)}
                            >
                                <div className="part-inner">
                                    <picture>
                                        <source srcSet={part.src} type="image/webp" />
                                        <img
                                            src={part.fallbackSrc}
                                            alt={part.alt}
                                            width="80"
                                            height="70"
                                            loading="lazy"
                                            decoding="async"
                                            onError={(e) => {
                                                if (e.currentTarget.src !== part.fallbackSrc) {
                                                    e.currentTarget.src = part.fallbackSrc;
                                                }
                                            }}
                                        />
                                    </picture>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="center-info" id="centerInfo" ref={centerInfoRef}>
                        <div className="center-info-line"></div>
                        <span>Precision Engineering</span>
                        <h3>
                            <span className="typing-text" id="typingText" ref={typingTextRef}></span>
                            <span className="typing-cursor"></span>
                        </h3>
                    </div>

                    <div className="progress">
                        <div className="progress-bar" id="progressBar" ref={progressBarRef}></div>
                    </div>
                </div>
            </section>
        </>
    );
}


// ==========================================
// UNIQUE INTERACTIVE MOSAIC SERVICES SECTION
// ==========================================
function MosaicServicesSection() {
    const handleBlockMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        e.currentTarget.style.setProperty('--x', `${x}px`);
        e.currentTarget.style.setProperty('--y', `${y}px`);
    };

    const handleCardClick = () => {
        window.location.href = '/services';
    };

    return (
        <section className="mosaic-services-section">
            <div className="mosaic-wrapper">
                {/* HEADER */}
                <header className="mosaic-header">
                    <div>
                        <div className="mosaic-small-title">PRINCE AC CAPABILITIES</div>
                        <h2 className="mosaic-title">
                            COOLING SERVICES &<br />
                            HVAC SOLUTIONS
                        </h2>
                    </div>
                    <p className="mosaic-description">
                        Engineering precision, advanced HVAC technology, and 24/7 climate solutions across Gujarat.
                    </p>
                </header>

                {/* MOSAIC GRID */}
                <div className="mosaic">

                    {/* BLOCK 01 */}
                    <div
                        className="block block-a"
                        onClick={handleCardClick}
                        onMouseMove={handleBlockMouseMove}
                    >
                        <div className="vertical-word">COOLING</div>
                        <span className="index">01 / CORE SYSTEMS</span>

                        <div>
                            <h2>VRF & CENTRAL<br />HVAC PLANTS</h2>
                            <p>
                                Multi-split VRV platforms & commercial chiller plant installations.
                            </p>
                        </div>

                        <div className="circle-button" aria-label="Explore VRF Systems">
                            <ArrowUpRight className="arrow-icon" size={36} strokeWidth={2.2} />
                        </div>
                    </div>

                    {/* BLOCK 02 */}
                    <div
                        className="block block-b"
                        onClick={handleCardClick}
                        onMouseMove={handleBlockMouseMove}
                    >
                        <div className="b-index">02</div>

                        <div className="b-content">
                            <span>RAPID RESPONSE</span>
                            <h2>24/7 Rapid AC Repair</h2>
                            <p>
                                Emergency diagnostics, PCB circuit fix & gas leak refilling.
                            </p>
                        </div>

                        <div className="b-side">
                            <div className="cross"></div>
                            <span>Explore</span>
                        </div>
                    </div>

                    {/* BLOCK 03 */}
                    <div
                        className="block block-c"
                        onClick={handleCardClick}
                        onMouseMove={handleBlockMouseMove}
                    >
                        <div className="block-c-top">
                            <span className="index">03 / MAINTENANCE</span>
                            <span className="symbol">+</span>
                        </div>

                        <div>
                            <h2>ANNUAL AMC<br />CARE PACKAGES</h2>
                            <p>
                                Foam-jet filter washing & 365-day breakdown protection.
                            </p>
                        </div>
                    </div>

                    {/* BLOCK 04 */}
                    <div
                        className="block block-d"
                        onClick={handleCardClick}
                        onMouseMove={handleBlockMouseMove}
                    >
                        <div className="d-main">
                            <span className="index">04 / GENUINE PARTS</span>
                            <div>
                                <h2>OEM Genuine<br />Spare Parts</h2>
                                <p>
                                    Factory compressors, copper coils & digital thermostats.
                                </p>
                            </div>
                        </div>

                        <div className="d-line">
                            <span>PRECISION / WARRANTY</span>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}

// ==========================================
// 2. BLUE STAR FEATURED PARTNER SECTION (CLEAN NARRATIVE STORY)
// ==========================================
function BlueStarSection() {
    return (
        <section className="bluestar-section" id="blue-star">
            <div className="bluestar-container">
                
                {/* SECTION HEADER */}
                <div className="bluestar-header">
                    <div className="bluestar-badge-pill">
                        <span className="bluestar-pulse"></span>
                        <span>EXPERT BLUE STAR HVAC PARTNERSHIP</span>
                    </div>
                    <h2 className="bluestar-title">
                        POWERED BY <span>BLUE STAR</span>
                    </h2>
                </div>

                {/* 3-COLUMN LAYOUT (LEFT STORY CONTENT - CENTER LOGO - RIGHT STORY CONTENT) */}
                <div className="bluestar-narrative-grid">
                    
                    {/* LEFT SIDE STORY CONTENT */}
                    <div className="bluestar-story-col">
                        <div className="bluestar-story-block">
                            <p className="bluestar-story-text">
                                Our journey began back in school days, where our founder and his close school friend built a lifelong bond rooted in trust, technical curiosity, and shared ambition. Over the years, that friendship grew into a professional partnership dedicated to mastering Blue Star air conditioning and central HVAC systems across Gujarat.
                            </p>
                        </div>

                        <div className="bluestar-story-block">
                            <p className="bluestar-story-text">
                                Working directly with Blue Star products for over a decade, we specialize in high-efficiency Inverter Split ACs, Cassette units, Multi-VRF commercial plants, and ducted systems. Every installation is personally supervised by our leadership to ensure factory-grade copper piping, zero vibration, and optimal airflow.
                            </p>
                        </div>
                    </div>

                    {/* CENTER LOGO SPOTLIGHT */}
                    <div className="bluestar-center-col">
                        <div className="bluestar-spotlight-stage">
                            {/* LOGO DISPLAY - CLEAN LARGE LOGO */}
                            <div className="bluestar-logo-standalone">
                                <img 
                                    src={blueStarImg} 
                                    alt="Blue Star Official Logo" 
                                    className="bluestar-hero-logo"
                                />
                            </div>
                        </div>
                    </div>

                    {/* RIGHT SIDE STORY CONTENT */}
                    <div className="bluestar-story-col">
                        <div className="bluestar-story-block">
                            <p className="bluestar-story-text">
                                Driven by our focus on Blue Star equipment, we supply 100% authentic factory units, original inverter compressors, digital PCB boards, and anti-corrosive copper heat exchangers, guaranteeing long-lasting cooling performance and maximum energy efficiency.
                            </p>
                        </div>

                        <div className="bluestar-story-block">
                            <p className="bluestar-story-text">
                                Our business is built on personal accountability and genuine friendship. Supported by our expert emergency technical team, we provide 24/7 priority support, rapid gas refilling, and comprehensive annual maintenance contracts to ensure guaranteed 365-day cooling uptime for your home or business.
                            </p>
                        </div>
                    </div>

                </div>

                {/* PROMINENT CENTERED BOTTOM CTA BUTTON POSITION */}
                <div className="bluestar-bottom-cta">
                    <Link 
                        to="/products" 
                        className="bluestar-action-btn"
                        onClick={() => window.scrollTo(0, 0)}
                    >
                        <span>View All Products</span>
                        <span className="bluestar-btn-arrow">↗</span>
                    </Link>
                </div>

            </div>
        </section>
    );
}



// ==========================================
// SMOOTH DOUBLE MARQUEE SECTION
// ==========================================
function DoubleMarqueeSection() {
    const sectionRef = useRef(null);
    const marquee1Ref = useRef(null);
    const marquee2Ref = useRef(null);

    useEffect(() => {
        let isMarqueeVisible = false;
        let startAnimate1 = null;
        let startAnimate2 = null;

        const observer = new IntersectionObserver(
            (entries) => {
                isMarqueeVisible = entries[0].isIntersecting;
                if (isMarqueeVisible) {
                    if (startAnimate1) startAnimate1();
                    if (startAnimate2) startAnimate2();
                }
            },
            { rootMargin: '100px 0px 100px 0px', threshold: 0 }
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }

        const setupMarquee = (el, direction = 'left', speed = 85) => {
            if (!el) return { start: null, cleanup: null };
            const track = el.querySelector('.marquee-track');
            const original = el.querySelector('.marquee-group');
            if (!track || !original) return { start: null, cleanup: null };

            // Remove old clones
            track.querySelectorAll('.clone').forEach(c => c.remove());

            const originalWidth = original.offsetWidth || 300;
            const screenWidth = el.offsetWidth || window.innerWidth;
            const copies = Math.max(6, Math.ceil(screenWidth / originalWidth) + 5);

            for (let i = 0; i < copies; i++) {
                const clone = original.cloneNode(true);
                clone.classList.add('clone');
                clone.setAttribute('aria-hidden', 'true');
                track.appendChild(clone);
            }

            let position = direction === 'right' ? -originalWidth : 0;
            let lastTime = null;
            let animId = null;

            const animate = (time) => {
                if (!isMarqueeVisible) {
                    lastTime = null;
                    animId = null;
                    return;
                }

                if (lastTime === null) lastTime = time;
                let delta = (time - lastTime) / 1000;
                delta = Math.min(delta, 0.05);
                lastTime = time;

                const movement = speed * delta;

                if (direction === 'left') {
                    position -= movement;
                    if (position <= -originalWidth) {
                        position += originalWidth;
                    }
                } else {
                    position += movement;
                    if (position >= 0) {
                        position -= originalWidth;
                    }
                }

                track.style.transform = `translate3d(${position}px,0,0)`;
                animId = requestAnimationFrame(animate);
            };

            const start = () => {
                if (!animId && isMarqueeVisible) {
                    lastTime = null;
                    animId = requestAnimationFrame(animate);
                }
            };

            const cleanup = () => {
                if (animId) {
                    cancelAnimationFrame(animId);
                    animId = null;
                }
            };

            return { start, cleanup };
        };

        const m1 = setupMarquee(marquee1Ref.current, 'left', 85);
        const m2 = setupMarquee(marquee2Ref.current, 'right', 70);
        startAnimate1 = m1.start;
        startAnimate2 = m2.start;

        return () => {
            observer.disconnect();
            if (m1.cleanup) m1.cleanup();
            if (m2.cleanup) m2.cleanup();
        };
    }, []);

    return (
        <section className="marquee-section" ref={sectionRef}>
            {/* FIRST LINE RIGHT TO LEFT */}
            <div className="marquee marquee-one" ref={marquee1Ref} data-direction="left" data-speed="85">
                <div className="marquee-track">
                    <div className="marquee-group">
                        <div className="marquee-item">
                            HVAC SOLUTIONS <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            SMART COOLING <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            PRECISION AIR <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            ENERGY EFFICIENT <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            CLIMATE CONTROL <span className="dot"></span>
                        </div>
                    </div>
                </div>
            </div>

            {/* SECOND LINE LEFT TO RIGHT */}
            <div className="marquee marquee-two" ref={marquee2Ref} data-direction="right" data-speed="70">
                <div className="marquee-track">
                    <div className="marquee-group">
                        <div className="marquee-item">
                            AIR CONDITIONING <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            VRF SYSTEMS <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            COMMERCIAL HVAC <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            COOLING TECHNOLOGY <span className="dot"></span>
                        </div>
                        <div className="marquee-item">
                            ENGINEERED COMFORT <span className="dot"></span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}



// ==========================================
// 3.5 AC SERVICE COUNTER SECTION
// ==========================================
function AcStatsSection() {
    const sectionRef = useRef(null);
    const hasAnimatedRef = useRef(false);
    const [counts, setCounts] = useState([0, 0, 0, 0]);

    const statsData = [
        {
            index: '01',
            target: 850,
            symbol: '+',
            title: 'AC Installations',
            text: 'Residential and commercial cooling systems successfully installed.'
        },
        {
            index: '02',
            target: 1200,
            symbol: '+',
            title: 'Services Completed',
            text: 'Preventive maintenance, servicing and system optimization.'
        },
        {
            index: '03',
            target: 98,
            symbol: '%',
            title: 'Client Satisfaction',
            text: 'Built through dependable service and consistent cooling performance.'
        },
        {
            index: '04',
            target: 12,
            symbol: '+',
            title: 'Years Experience',
            text: 'Years of hands-on HVAC installation, repair and engineering.'
        }
    ];

    useEffect(() => {
        if (hasAnimatedRef.current) {
            setCounts([850, 1200, 98, 12]);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const [entry] = entries;
                if (entry.isIntersecting && !hasAnimatedRef.current) {
                    hasAnimatedRef.current = true;
                    if (sectionRef.current) {
                        observer.unobserve(sectionRef.current);
                    }

                    const duration = 2000;
                    const startTime = performance.now();

                    const animateCounters = (currentTime) => {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        const ease = 1 - Math.pow(1 - progress, 4);

                        const currentValues = statsData.map((stat) =>
                            Math.floor(stat.target * ease)
                        );
                        setCounts(currentValues);

                        if (progress < 1) {
                            requestAnimationFrame(animateCounters);
                        } else {
                            setCounts([850, 1200, 98, 12]);
                        }
                    };

                    requestAnimationFrame(animateCounters);
                }
            },
            { threshold: 0.2 }
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }

        return () => {
            if (sectionRef.current) {
                observer.unobserve(sectionRef.current);
            }
        };
    }, []);

    return (
        <section className="ac-stats" id="acStats" ref={sectionRef}>
            <div className="circle circle-one"></div>
            <div className="circle circle-two"></div>

            <div className="ac-stats-container">
                {/* HEADER */}
                <div className="stats-header">
                    <div>
                        <span className="stats-tag">Performance in Numbers</span>
                        <h2>
                            Cooling spaces.<br />
                            <span>Building trust.</span>
                        </h2>
                    </div>

                    <p className="stats-description">
                        From precision AC installation to preventive maintenance,
                        our numbers represent years of reliable HVAC service,
                        engineering and customer satisfaction.
                    </p>
                </div>

                {/* COUNTERS */}
                <div className="stats-grid">
                    {statsData.map((stat, idx) => (
                        <div className="stat-item" key={idx}>
                            <div className="stat-top">
                                <span className="stat-index">{stat.index}</span>
                            </div>

                            <div className="stat-bottom">
                                <div className="stat-number-wrap">
                                    <span className="stat-number">
                                        {counts[idx].toLocaleString()}
                                    </span>
                                    <span className="stat-symbol">{stat.symbol}</span>
                                </div>

                                <h3 className="stat-title">{stat.title}</h3>
                                <p className="stat-text">{stat.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ==========================================
// 4. PROJECTS SECTION
// ==========================================
function ProjectsSection() {
    const projectList = [
        {
            title: 'Rajkot Commercial Complex HVAC',
            category: 'COMMERCIAL INSTALLATION',
            description: 'Multi-zone VRF system with central airflow ducting for 50,000 sq ft office space.',
            image: '/images/1.jpeg'
        },
        {
            title: 'Luxury Villa Central Cooling',
            category: 'RESIDENTIAL CASSETTE AC',
            description: 'Inverter-driven multi-split AC setup engineered for zero-noise ambient cooling.',
            image: '/images/AC_repering.png'
        },
        {
            title: 'Industrial Cold Storage Unit',
            category: 'PRECISION TEMPERATURE CONTROL',
            description: 'High-capacity industrial chilling engine with automated thermal monitoring.',
            image: '/images/modern_ac_hero.png'
        }
    ];

    return (
        <section className="projects-section" id="projects">
            <div className="projects-header">
                <span className="projects-tag">COMPLETED PROJECTS / 2026</span>
                <h2>FEATURED INSTALLATIONS.</h2>
            </div>

            <div className="projects-grid">
                {projectList.map((item, idx) => (
                    <div key={idx} className="project-card">
                        <div className="project-preview">
                            <img
                                src={item.image}
                                alt={item.title}
                                className="project-img"
                                width="400"
                                height="260"
                                loading="lazy"
                                decoding="async"
                            />
                        </div>
                        <div className="project-content">
                            <span className="project-cat">{item.category}</span>
                            <h3 className="project-title">{item.title}</h3>
                            <p className="project-desc">{item.description}</p>
                            <a href="/contact" className="project-link">
                                Request Details <span>↗</span>
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

// ==========================================
// 4.5 CUSTOMER REVIEWS SECTION (CLEAN & SIMPLE)
// ==========================================
function CustomerReviewsSection() {
    const [current, setCurrent] = useState(0);

    const reviewsData = [
        {
            text: "“The entire space now feels consistently comfortable. Quiet, efficient and exactly what we needed.”",
            name: "Aarav Mehta",
            role: "Commercial Workspace",
            rating: "★ ★ ★ ★ ★"
        },
        {
            text: "“We noticed the difference immediately. Better airflow, lower energy usage and almost silent operation.”",
            name: "Rohan Patel",
            role: "Manufacturing Facility",
            rating: "★ ★ ★ ★ ★"
        },
        {
            text: "“From planning to installation, everything was handled with precision and incredible attention to detail.”",
            name: "Neha Shah",
            role: "Hospitality Project",
            rating: "★ ★ ★ ★ ★"
        },
        {
            text: "“The cooling feels balanced everywhere now. No noisy airflow and no uncomfortable temperature zones.”",
            name: "Vikram Joshi",
            role: "Premium Residence",
            rating: "★ ★ ★ ★ ★"
        },
        {
            text: "“Reliable performance, thoughtful engineering and a system that simply works beautifully every day.”",
            name: "Dev Sharma",
            role: "Retail Infrastructure",
            rating: "★ ★ ★ ★ ★"
        }
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % reviewsData.length);
        }, 5000);

        return () => clearInterval(timer);
    }, [reviewsData.length]);

    return (
        <section className="reviews" id="reviews">
            <div className="review-container">
                <div className="review-header">
                    <span className="review-tag">CLIENT TESTIMONIALS</span>
                    <h2 className="label">WHAT OUR CUSTOMERS SAY.</h2>
                </div>

                <div className="review-stage">
                    {reviewsData.map((item, index) => (
                        <div
                            key={index}
                            className={`review ${index === current ? 'active' : ''}`}
                        >
                            <p className="review-text">{item.text}</p>

                            <div className="customer">
                                <div className="customer-name">{item.name}</div>
                                <div className="customer-role">{item.role}</div>
                                <div className="rating">{item.rating}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* DOT NAVIGATION */}
                <div className="review-navigation">
                    {reviewsData.map((_, idx) => (
                        <button
                            key={idx}
                            className={`dot ${idx === current ? 'active' : ''}`}
                            onClick={() => setCurrent(idx)}
                            aria-label={`Go to review ${idx + 1}`}
                        />
                    ))}
                </div>

                <div className="status">
                    <span className="status-text">CUSTOMER EXPERIENCE</span>
                </div>
            </div>
        </section>
    );
}

// ==========================================
// 5. CRT (CLIMATE RESPONSE TEAM) & INTERACTIVE CTA
// ==========================================
function CrtSection() {
    const { user } = useAuth();
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

    const handleBookingClick = () => {
        if (!user) {
            setIsLoginModalOpen(true);
            return;
        }
        window.location.href = '/book-service';
    };

    return (
        <section
            className="crt-section interactive-crt"
            id="crt"
        >
            <div className="crt-container">

                {/* CRT BADGE */}
                <div className="crt-badge">
                    <span className="crt-pulse-dot"></span>
                    24/7 CLIMATE RESPONSE TEAM (CRT)
                </div>

                {/* CRT HEADLINE */}
                <h2 className="crt-title">
                    INSTANT AC SERVICE DISPATCH.<br />
                    <span>ENGINEER AT YOUR DOORSTEP.</span>
                </h2>

                <p className="crt-description">
                    Need emergency AC repair, deep foam washing, or VRF diagnostic?
                    Our Certified Climate Response Team (CRT) delivers rapid 30-minute
                    on-site technician dispatch across Rajkot & Gujarat.
                </p>

                {/* CRT ACTIONS - TWO CLEAN INTERACTIVE BUTTONS */}
                <div className="crt-actions">
                    <Link 
                        to="/services" 
                        className="crt-btn-primary"
                        onClick={() => window.scrollTo(0, 0)}
                    >
                        Explore All Services ↗
                    </Link>

                    <button 
                        onClick={handleBookingClick} 
                        className="crt-btn-secondary-action"
                    >
                        {user ? 'Book Rapid AC Service ⚡' : 'Log In to Book Service 🔒'}
                    </button>
                    <a href="tel:+919876543210" className="crt-btn-secondary">
                        📞 Call 24/7 Hotline: +91 98765 43210
                    </a>
                </div>

                {/* CRT FOOTNOTE */}
                <div className="crt-footnote">
                    <span>📍 RAJKOT / AHMEDABAD / GUJARAT</span>
                    <span>⚡ AVERAGE RESPONSE TIME: 24 MINUTES</span>
                </div>

            </div>

            {/* POPUP LOGIN MODAL IF UNAUTHENTICATED USER CLICKS */}
            <LoginModal
                isOpen={isLoginModalOpen}
                onClose={() => setIsLoginModalOpen(false)}
                title="LOGIN TO BOOK AC SERVICE"
                onSuccess={() => window.location.href = '/book-service'}
            />
        </section>
    );
}

// ==========================================
// MAIN HOME PAGE COMPONENT
// ==========================================
export default function Home() {
    return (
        <div className="page-home">
            <AcTechnologyExperience />
            <MosaicServicesSection />
            <BlueStarSection />
            <DoubleMarqueeSection />
            <AcStatsSection />
            <CustomerReviewsSection />
            <CrtSection />
        </div>
    );
}
