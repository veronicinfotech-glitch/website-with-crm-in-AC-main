import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoginModal from './LoginModal';
import blueStarImg from '../images/blue_star.png';
import heroAcImg from '../images/heroAC.png';

import './Home.css';
import './Auth.css';

// ==========================================
// 1. HERO & AC TECHNOLOGY EXPERIENCE SECTION
// ==========================================
function AcTechnologyExperience() {
    const flyingACRef = useRef(null);
    const heroContentRef = useRef(null);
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
    const [parallax, setParallax] = useState({ x: 0, y: 0 });

    const handleMouseMove = (e) => {
        const { clientX, clientY } = e;
        const { innerWidth, innerHeight } = window;
        const x = ((clientX / innerWidth) - 0.5) * 14;
        const y = ((clientY / innerHeight) - 0.5) * 14;
        setParallax({ x, y });
    };

    const handleMouseLeave = () => {
        setParallax({ x: 0, y: 0 });
    };

    useEffect(() => {
        const text1 = "Cooling That";
        const text2 = "Works Smarter.";
        const fullDesc = "Precision climate engineering delivering powerful cooling, intelligent airflow, and 100% genuine component care.";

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
                        }, 22);
                    }
                }, 50);
            }
        }, 50);

        return () => {
            clearInterval(timer1);
            if (timer2) clearInterval(timer2);
            if (timer3) clearInterval(timer3);
        };
    }, []);

    const positions = [
        { x: -500, y: -125, z: 30, r: -8, rx: 22, ry: -28 },
        { x: -330, y: -245, z: 80, r: -5, rx: -18, ry: 24 },
        { x: -100, y: -285, z: 125, r: -2, rx: 28, ry: -14 },
        { x: 155, y: -270, z: 110, r: 4, rx: -24, ry: 18 },
        { x: 420, y: -175, z: 60, r: 8, rx: 18, ry: -22 },
        { x: 500, y: 115, z: 30, r: -8, rx: -22, ry: 28 },
        { x: 330, y: 245, z: 80, r: -5, rx: 25, ry: -18 },
        { x: 70, y: 290, z: 125, r: 2, rx: -28, ry: 14 },
        { x: -210, y: 265, z: 100, r: 5, rx: 24, ry: -20 },
        { x: -440, y: 145, z: 50, r: 8, rx: -18, ry: 25 }
    ];

    const partsData = [
        { id: "part1", name: "AC Copper Coil", desc: "High efficiency heat transfer", src: "/images/1.jpeg", alt: "AC Spare Part" },
        { id: "part2", name: "Run Capacitor", desc: "Heavy duty motor start & run", src: "/images/ac-capacitor.png", alt: "AC Capacitor" },
        { id: "part3", name: "Rotary Compressor", desc: "High torque chilling engine", src: "/images/ac-compressor.png", alt: "AC Compressor" },
        { id: "part4", name: "Power Contactor", desc: "Surge-protected heavy relay", src: "/images/ac-contactor.png", alt: "AC Contactor" },
        { id: "part5", name: "Electrical Wiring", desc: "Fire-retardant copper harness", src: "/images/ac-electrical-components.png", alt: "AC Electrical Components" },
        { id: "part6", name: "Air Filter", desc: "Anti-bacterial micro filtration", src: "/images/ac-filter.png", alt: "AC Filter" },
        { id: "part7", name: "Blower Motor", desc: "Whisper-quiet airflow drive", src: "/images/ac-motor.png", alt: "AC Motor" },
        { id: "part8", name: "Inverter PCB Board", desc: "Smart PID climate control logic", src: "/images/ac-pcb-board.png", alt: "AC PCB Board" },
        { id: "part9", name: "Refrigerant Valves", desc: "R32/R410a precision brass fittings", src: "/images/ac-refrigerant-accessories.png", alt: "AC Refrigerant Accessories" },
        { id: "part10", name: "Thermal Sensor", desc: "Digital micro-temp monitoring", src: "/images/ac-sensor.png", alt: "AC Sensor" }
    ];

    useEffect(() => {
        const clamp = (val, min = 0, max = 1) => Math.min(Math.max(val, min), max);
        const range = (val, start, end) => clamp((val - start) / (end - start));
        const lerp = (start, end, amount) => start + (end - start) * amount;
        const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
        const ease = (t) => { t = clamp(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
        const backEase = (t) => {
            t = clamp(t);
            const c1 = 1.70158;
            const c3 = c1 + 1;
            return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
        };

        const distanceScale = () => {
            const w = window.innerWidth;
            if (w <= 450) return 0.35;
            if (w <= 760) return 0.49;
            if (w <= 1000) return 0.68;
            if (w <= 1250) return 0.84;
            return 1;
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
                const delay = char === "." ? 260 : char === " " ? 45 : 68;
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

        let ticking = false;

        const update = () => {
            const scroll = window.scrollY;
            const vh = window.innerHeight;

            /* HERO AC TRAVEL */
            const travel = ease(range(scroll, 0, vh));
            let startX = 74;
            let startY = 50;

            if (window.innerWidth <= 760) {
                startX = 66;
                startY = 79;
            }

            const acX = lerp(startX, 50, travel);
            const acY = lerp(startY, 55, travel);

            const heroRY = Math.sin(travel * Math.PI) * 18;
            const heroRX = Math.sin(travel * Math.PI) * -6;

            /* HERO CONTENT */
            const heroMove = smooth(range(travel, 0.10, 1));
            if (heroContentRef.current) {
                heroContentRef.current.style.transform = `
                    translate3d(${lerp(0, -55, heroMove)}px, ${lerp(0, -28, heroMove)}px, 0)
                    scale(${lerp(1, 0.96, heroMove)})
                `;
                heroContentRef.current.style.opacity = 1 - smooth(range(travel, 0.67, 1));
            }

            /* SECTION PROGRESS */
            if (!partsSectionRef.current) return;
            const rect = partsSectionRef.current.getBoundingClientRect();
            const length = partsSectionRef.current.offsetHeight - vh;
            const p = clamp(-rect.top / length);

            if (progressBarRef.current) {
                progressBarRef.current.style.height = `${p * 100}%`;
            }

            /* TITLE TIMELINE */
            const titleEnter = smooth(range(p, 0.01, 0.09));
            const titleHide = smooth(range(p, 0.14, 0.22));
            const titleReturn = smooth(range(p, 0.90, 0.98));

            let titleOpacity = titleEnter * (1 - titleHide);
            let titleY = lerp(-25, 0, titleEnter);

            if (p > 0.14) {
                titleY = lerp(0, -35, titleHide);
            }
            if (p > 0.90) {
                titleOpacity = titleReturn;
                titleY = lerp(25, 0, titleReturn);
            }

            if (partsTitleRef.current) {
                partsTitleRef.current.style.opacity = titleOpacity;
                partsTitleRef.current.style.transform = `
                    translateX(-50%)
                    translateY(${titleY}px)
                    scale(${lerp(0.96, 1, titleOpacity)})
                `;
            }

            /* PART OPENING */
            const open = ease(range(p, 0.20, 0.43));
            const rotationZone = p >= 0.42 && p <= 0.75;

            partRefs.current.forEach((part) => {
                if (part) {
                    if (rotationZone) {
                        part.classList.add("rotation-active");
                    } else {
                        part.classList.remove("rotation-active");
                    }
                }
            });

            /* CLOSING */
            const close = ease(range(p, 0.75, 0.91));

            /* MAIN AC */
            let acScale = lerp(1, 0.92, travel);
            let acOpacity = 1;
            let acRX = heroRX;
            let acRY = heroRY;

            if (scroll >= vh) {
                acScale = lerp(0.92, 0.48, open);
                acOpacity = lerp(1, 0.15, open);
                acRX = lerp(0, -3, open);
                acRY = Math.sin(open * Math.PI) * 8;
            }

            if (p >= 0.75) {
                acScale = lerp(0.48, 1, close);
                acOpacity = lerp(0.15, 1, close);
                acRX = lerp(-3, 0, close);
                acRY = lerp(8, 0, close);
            }

            // Hide flying AC when user scrolls past parts section
            if (rect.bottom < vh * 0.5) {
                acOpacity = 0;
            }

            if (flyingACRef.current) {
                flyingACRef.current.style.left = `${acX}%`;
                flyingACRef.current.style.top = `${acY}%`;
                flyingACRef.current.style.opacity = acOpacity;
                flyingACRef.current.style.transform = `
                    translate(-50%, -50%)
                    scale(${acScale})
                `;
            }

            /* PART VISIBILITY */
            const fadeIn = smooth(range(p, 0.20, 0.29));
            const fadeOut = smooth(range(p, 0.82, 0.92));
            const opacity = fadeIn * (1 - fadeOut);
            const dist = distanceScale();

            partRefs.current.forEach((part, index) => {
                if (!part) return;
                const target = positions[index];
                const delay = index * 0.006;

                let local = backEase(range(p, 0.20 + delay, 0.43 + delay));

                if (p >= 0.75) {
                    local = 1 - ease(range(p, 0.75 + delay * 0.15, 0.90 + delay * 0.15));
                }

                local = clamp(local, 0, 1.06);

                const x = lerp(0, target.x * dist, local);
                const y = lerp(0, target.y * dist, local);
                const z = lerp(-130, target.z, local);

                const rx = lerp(0, target.rx || 15, clamp(local));
                const ry = lerp(0, target.ry || -15, clamp(local));
                const rz = lerp(0, target.r * 2.5, clamp(local));
                const partScale = lerp(0.85, 1, clamp(local));

                part.style.opacity = opacity;
                part.style.transform = `
                    translate(-50%, -50%)
                    translate3d(${x}px, ${y}px, ${z}px)
                    rotateX(${rx}deg)
                    rotateY(${ry}deg)
                    rotateZ(${rz}deg)
                    scale(${partScale})
                `;
            });

            /* STAGE 3D PERSPECTIVE & ORBIT TILT WITH SMOOTH MOUSE PARALLAX */
            const stageRotX = lerp(14, -10, ease(range(p, 0.22, 0.78)));
            const stageRotY = lerp(-18, 22, ease(range(p, 0.22, 0.78)));

            const mouseTiltX = (parallax.y || 0) * -0.65;
            const mouseTiltY = (parallax.x || 0) * 0.95;

            if (partsStageRef.current) {
                partsStageRef.current.style.transform = `
                    translate(-50%, -50%)
                    perspective(1100px)
                    rotateX(${stageRotX + mouseTiltX}deg)
                    rotateY(${stageRotY + mouseTiltY}deg)
                `;
            }

            /* RINGS */
            const ringIn = smooth(range(p, 0.28, 0.43));
            const ringOut = smooth(range(p, 0.74, 0.86));

            if (ringsRef.current) {
                ringsRef.current.style.opacity = ringIn * (1 - ringOut);
                ringsRef.current.style.transform = `
                    translate(-50%, -50%)
                    scale(${lerp(0.7, 1, ringIn)})
                `;
            }

            /* CENTER GLOW */
            let glowAmount = open;
            if (p >= 0.75) {
                glowAmount = 1 - close;
            }

            if (centerGlowRef.current) {
                centerGlowRef.current.style.transform = `
                    translate(-50%, -50%)
                    scale(${lerp(0.70, 1.28, glowAmount)})
                `;
            }

            /* CENTER INFO */
            const infoIn = smooth(range(p, 0.44, 0.50));
            const infoOut = smooth(range(p, 0.68, 0.75));

            if (centerInfoRef.current) {
                centerInfoRef.current.style.opacity = infoIn * (1 - infoOut);

                if (infoIn > 0.12) {
                    startTyping();
                } else if (p < 0.2) {
                    resetTyping();
                }

                centerInfoRef.current.style.transform = `
                    translate(-50%, -50%)
                    translateY(${lerp(18, 0, infoIn)}px)
                    scale(${lerp(0.82, 1, infoIn)})
                `;
            }
        };

        const requestUpdate = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                update();
                ticking = false;
            });
        };

        window.addEventListener("scroll", requestUpdate, { passive: true });
        window.addEventListener("resize", requestUpdate);

        update();

        return () => {
            window.removeEventListener("scroll", requestUpdate);
            window.removeEventListener("resize", requestUpdate);
            if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
        };
    }, []);

    const handleExploreClick = () => {
        window.scrollTo({
            top: window.innerHeight * 1.25,
            behavior: 'smooth'
        });
    };

    return (
        <>
            {/* HERO SECTION */}
            <section
                className="hero"
                id="hero"
            >
                <div className="hero-grid"></div>
                <div className="hero-glow"></div>
                <div className="hero-circle"></div>
                <div className="hero-dot one"></div>
                <div className="hero-dot two"></div>

                <div
                    className="hero-content"
                    id="heroContent"
                    ref={heroContentRef}
                >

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

                    <div className={`hero-features ${activeStage >= 3 ? 'active-reveal' : ''}`}>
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

                    <div className={`hero-stats ${activeStage >= 3 ? 'active-reveal' : ''}`}>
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

                    <div className={`hero-buttons-wrap ${activeStage >= 3 ? 'active-reveal' : ''}`}>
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
            </section>

            {/* FLYING MAIN AC */}
            <div className="flying-ac" id="flyingAC" ref={flyingACRef}>
                <img src={heroAcImg} alt="Air Conditioner" />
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
                                    <img src={part.src} alt={part.alt} />
                                    <div className="part-hover-card">
                                        <div className="part-card-title">{part.name}</div>
                                        <div className="part-card-desc">{part.desc}</div>
                                        <div className="part-card-tag">100% Genuine Component</div>
                                    </div>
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
    const marquee1Ref = useRef(null);
    const marquee2Ref = useRef(null);

    useEffect(() => {
        const setupMarquee = (el, direction = 'left', speed = 85) => {
            if (!el) return;
            const track = el.querySelector('.marquee-track');
            const original = el.querySelector('.marquee-group');
            if (!track || !original) return;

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

            animId = requestAnimationFrame(animate);

            return () => {
                if (animId) cancelAnimationFrame(animId);
            };
        };

        const cleanup1 = setupMarquee(marquee1Ref.current, 'left', 85);
        const cleanup2 = setupMarquee(marquee2Ref.current, 'right', 70);

        return () => {
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
        };
    }, []);

    return (
        <section className="marquee-section">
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
                            <img src={item.image} alt={item.title} className="project-img" />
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
