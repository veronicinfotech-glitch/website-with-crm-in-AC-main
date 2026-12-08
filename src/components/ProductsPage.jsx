import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Zap, ShieldCheck, Download, ArrowRight, CheckCircle2, Star,
    Search, Phone, MapPin, ChevronRight, MessageSquare, Sparkles, SlidersHorizontal, Info, Award, ThermometerSun,
    Wind, Layers, Grid, Cpu, Box, Snowflake, Fan
} from 'lucide-react';
import './ProductsPage.css';

// EXACT BLUE STAR PRODUCT IMAGES FROM src/images/
import vrfVsImg from '../images/Blue Star VRF V S Side Discharge VRF System.jpeg';
import vrfVplusImg from '../images/Blue Star VRF V Plus Commercial System.jpg';
import screwChillerImg from '../images/Blue Star High-Efficiency Air Cooled Screw Chiller.avif';
import cassette4WayImg from '../images/Blue Star 4-Way Inverter Cassette AC.png';
import cassette1WayImg from '../images/Blue Star One Way Cassette AC.png';
import splitRacImg from '../images/Blue Star Next-Gen Inverter Split AC.jpg';
import gSeriesSplitImg from '../images/Blue Star G Series Commercial Split AC.jpg';
import ductedSplitImg from '../images/Blue Star Air Cooled Ducted Split AC.jpg';

// EXACT BLUE STAR PRODUCT PDF BROCHURES FROM src/PDF/
import vrfVsPdf from '../PDF/vrf-v-s.pdf';
import vrfVplusPdf from '../PDF/VRF V Plus Catalogue.pdf';
import screwChillerPdf from '../PDF/BSL screw-chiller.pdf';
import cassette4WayPdf from '../PDF/BSL inverter-cassette.pdf';
import cassette1WayPdf from '../PDF/1 Way CAC.pdf';
import splitRacPdf from '../PDF/BSL Split RAC_Brochure_SS.pdf';
import gSeriesSplitPdf from '../PDF/BSL Tower ac commercial-g-series-ac.pdf';
import ductedSplitPdf from '../PDF/Packaged & Ducted Catalogue.pdf';
import api, { getApiAssetUrl } from '../services/api';

const localImageMap = {
    'Blue Star VRF V S Side Discharge VRF System': vrfVsImg,
    'Blue Star VRF V Plus Commercial System': vrfVplusImg,
    'Blue Star 4-Way Inverter Cassette AC': cassette4WayImg,
    'Blue Star One Way Cassette AC': cassette1WayImg,
    'Blue Star Next-Gen Inverter Split AC': splitRacImg,
    'Blue Star Ducted And Packaged ACs': gSeriesSplitImg,
    'Blue Star Air Cooled Ducted Split AC': ductedSplitImg,
    'Blue Star High-Efficiency Air Cooled Screw Chiller': screwChillerImg
};

const localPdfMap = {
    'Blue Star VRF V S Side Discharge VRF System': vrfVsPdf,
    'Blue Star VRF V Plus Commercial System': vrfVplusPdf,
    'Blue Star 4-Way Inverter Cassette AC': cassette4WayPdf,
    'Blue Star One Way Cassette AC': cassette1WayPdf,
    'Blue Star Next-Gen Inverter Split AC': splitRacPdf,
    'Blue Star Ducted And Packaged ACs': gSeriesSplitPdf,
    'Blue Star Air Cooled Ducted Split AC': ductedSplitPdf,
    'Blue Star High-Efficiency Air Cooled Screw Chiller': screwChillerPdf
};

// 4 Repeating alternating background theme classes: 1st, 2nd, 3rd, 4th step-by-step
const websiteThemeCycle = [
    'theme-light-mint',   // 1st color (Fresh Light Mint)
    'theme-deep-teal',    // 2nd color (Rich Deep Ocean Teal)
    'theme-pure-white',   // 3rd color (Pure Soft White)
    'theme-emerald-dark'  // 4th color (Luxurious Dark Emerald Teal)
];

const originalProductThemes = {
    'Blue Star VRF V S Side Discharge VRF System': 'theme-light-mint',   // 1st color
    'Blue Star VRF V Plus Commercial System': 'theme-deep-teal',          // 2nd color
    'Blue Star High-Efficiency Air Cooled Screw Chiller': 'theme-pure-white', // 3rd color
    'Blue Star 4-Way Inverter Cassette AC': 'theme-emerald-dark',         // 4th color
    'Blue Star One Way Cassette AC': 'theme-light-mint',                  // 1st color (repeated)
    'Blue Star Next-Gen Inverter Split AC': 'theme-deep-teal',            // 2nd color (repeated)
    'Blue Star Ducted And Packaged ACs': 'theme-pure-white',              // 3rd color (repeated)
    'Blue Star Air Cooled Ducted Split AC': 'theme-emerald-dark'          // 4th color (repeated)
};

const originalProductOrder = [
    'Blue Star VRF V S Side Discharge VRF System',
    'Blue Star VRF V Plus Commercial System',
    'Blue Star High-Efficiency Air Cooled Screw Chiller',
    'Blue Star 4-Way Inverter Cassette AC',
    'Blue Star One Way Cassette AC',
    'Blue Star Next-Gen Inverter Split AC',
    'Blue Star Ducted And Packaged ACs',
];

function ProductCardImage({ product }) {
    const [hasError, setHasError] = useState(false);
    const [triedLocalFallback, setTriedLocalFallback] = useState(false);

    useEffect(() => {
        setHasError(false);
        setTriedLocalFallback(false);
    }, [product.id, product.image]);

    // Primary image source
    const primarySrc = product.image;
    // Canonical validated fallback for the 8 official Blue Star products only
    const canonicalLocalSrc = (product.name && localImageMap[product.name]) || null;
    const currentSrc = !triedLocalFallback ? primarySrc : canonicalLocalSrc;

    const handleError = () => {
        if (!triedLocalFallback && canonicalLocalSrc && primarySrc !== canonicalLocalSrc) {
            setTriedLocalFallback(true);
        } else {
            setHasError(true);
        }
    };

    if (hasError || !currentSrc) {
        return (
            <div
                className="product-image-fallback-placeholder"
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px',
                    color: '#94a3b8',
                    width: '100%',
                    height: '100%',
                    textAlign: 'center',
                    padding: '24px'
                }}
            >
                <svg
                    width="48"
                    height="48"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                </svg>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748b' }}>
                    Image unavailable
                </span>
            </div>
        );
    }

    return (
        <img
            src={currentSrc}
            alt={product.name || 'Product'}
            loading="lazy"
            onError={handleError}
        />
    );
}

export default function ProductsPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [downloadingId, setDownloadingId] = useState(null);
    const canvasRef = useRef(null);
    const heroRef = useRef(null);

    // SINGLE WORD TYPEWRITER ANIMATION
    const phrases = [
        "Offices",
        "Hotels",
        "Factories",
        "Hospitals",
        "Showrooms",
        "Efficiency"
    ];
    const [typedText, setTypedText] = useState('');
    const [phraseIndex, setPhraseIndex] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);
    const [typingSpeed, setTypingSpeed] = useState(90);

    useEffect(() => {
        const currentPhrase = phrases[phraseIndex];

        const timer = setTimeout(() => {
            if (!isDeleting) {
                setTypedText(currentPhrase.substring(0, typedText.length + 1));
                setTypingSpeed(80);

                if (typedText === currentPhrase) {
                    setTimeout(() => setIsDeleting(true), 1600);
                }
            } else {
                setTypedText(currentPhrase.substring(0, typedText.length - 1));
                setTypingSpeed(40);

                if (typedText === '') {
                    setIsDeleting(false);
                    setPhraseIndex((prev) => (prev + 1) % phrases.length);
                }
            }
        }, typingSpeed);

        return () => clearTimeout(timer);
    }, [typedText, isDeleting, phraseIndex, typingSpeed]);

    // MOUSE PARALLAX 3D TILT EFFECT FOR GEOMETRIC RADAR ART
    const [tilt, setTilt] = useState({ x: 0, y: 0 });

    const handleHeroMouseMove = (e) => {
        if (!heroRef.current) return;
        const rect = heroRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const rotateX = ((e.clientY - centerY) / rect.height) * -14;
        const rotateY = ((e.clientX - centerX) / rect.width) * 14;
        setTilt({ x: rotateX, y: rotateY });
    };

    const handleHeroMouseLeave = () => {
        setTilt({ x: 0, y: 0 });
    };

    // INTERACTIVE CANVAS BACKGROUND ANIMATION (SMOOTH AMBIENT BREEZE WAVES)
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let animationFrameId;

        let width = (canvas.width = canvas.parentElement.offsetWidth);
        let height = (canvas.height = canvas.parentElement.offsetHeight);

        const handleResize = () => {
            if (!canvas || !canvas.parentElement) return;
            width = canvas.width = canvas.parentElement.offsetWidth;
            height = canvas.height = canvas.parentElement.offsetHeight;
        };

        window.addEventListener('resize', handleResize);

        let mouse = {
            x: null,
            y: null,
            radius: 200
        };

        const handleMouseMove = (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        };

        const handleMouseLeave = () => {
            mouse.x = null;
            mouse.y = null;
        };

        const parent = canvas.parentElement;
        if (parent) {
            parent.addEventListener('mousemove', handleMouseMove);
            parent.addEventListener('mouseleave', handleMouseLeave);
        }

        let step = 0;

        const animate = () => {
            ctx.clearRect(0, 0, width, height);
            step += 0.012;

            // Ambient Cool Breeze Wave Line 1
            ctx.beginPath();
            ctx.moveTo(0, height * 0.32 + Math.sin(step) * 18);
            for (let x = 0; x <= width; x += 30) {
                ctx.lineTo(x, height * 0.32 + Math.sin(step + x * 0.0035) * 22);
            }
            ctx.strokeStyle = 'rgba(45, 212, 191, 0.15)';
            ctx.lineWidth = 2.2;
            ctx.stroke();

            // Ambient Cool Breeze Wave Line 2
            ctx.beginPath();
            ctx.moveTo(0, height * 0.52 + Math.cos(step * 0.85) * 15);
            for (let x = 0; x <= width; x += 30) {
                ctx.lineTo(x, height * 0.52 + Math.cos(step * 0.85 + x * 0.004) * 24);
            }
            ctx.strokeStyle = 'rgba(15, 106, 103, 0.10)';
            ctx.lineWidth = 2.8;
            ctx.stroke();

            // Ambient Cool Breeze Wave Line 3
            ctx.beginPath();
            ctx.moveTo(0, height * 0.72 + Math.sin(step * 0.6) * 12);
            for (let x = 0; x <= width; x += 30) {
                ctx.lineTo(x, height * 0.72 + Math.sin(step * 0.6 + x * 0.003) * 18);
            }
            ctx.strokeStyle = 'rgba(45, 212, 191, 0.08)';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Subtle Interactive Mouse Glow Aura
            if (mouse.x !== null && mouse.y !== null) {
                const grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, mouse.radius);
                grad.addColorStop(0, 'rgba(45, 212, 191, 0.14)');
                grad.addColorStop(0.6, 'rgba(15, 106, 103, 0.04)');
                grad.addColorStop(1, 'rgba(15, 106, 103, 0)');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, width, height);
            }

            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', handleResize);
            if (parent) {
                parent.removeEventListener('mousemove', handleMouseMove);
                parent.removeEventListener('mouseleave', handleMouseLeave);
            }
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    // Read category from URL state or query param on load
    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const catParam = queryParams.get('category');
        if (catParam) {
            setSelectedCategory(catParam);
        } else if (location.state?.category) {
            setSelectedCategory(location.state.category);
        }
    }, [location]);

    // 8 EXACT BLUE STAR PRODUCTS matching PDF brochure specifications
    const initialProducts = [
        {
            id: 'bluestar-vrf-v-s',
            name: 'Blue Star VRF V S Side Discharge VRF System',
            category: 'VRF Systems',
            badge: 'SIDE DISCHARGE VRF',
            rating: 4.95,
            reviewsCount: 72,
            image: vrfVsImg,
            price: 215000,
            mrp: 250000,
            discount: '14% OFF',
            themeBg: 'theme-light-mint',
            specs: {
                'Capacity': '4 HP – 16 HP',
                'Compressor': 'DC Inverter Compressor',
                'Max. Ambient': 'Up to 56°C',
                'Total Pipe Length': 'Up to 300 m',
                'Height Difference': 'Up to 50 m',
                'COP': 'Up to 3.8'
            },
            features: [
                'Compact side-discharge design for space saving',
                'Efficient DC inverter compressor with precise temperature control',
                'Supports multiple indoor unit configurations',
                'Heat Pump option for year-round operation',
                'Advanced Wi-Fi, BMS & home automation control'
            ],
            pdf: vrfVsPdf,
            description: 'Sleek and compact inverter VRF system designed for efficient cooling, flexible installation, and reliable performance in residential and commercial spaces.'
        },
        {
            id: 'bluestar-vrf-v-plus',
            name: 'Blue Star VRF V Plus Commercial System',
            category: 'VRF Systems',
            badge: '100% INVERTER TECH',
            rating: 4.98,
            reviewsCount: 95,
            image: vrfVplusImg,
            pdf: vrfVplusPdf,
            price: 285000,
            mrp: 330000,
            discount: '14% OFF',
            themeBg: 'theme-deep-teal',
            specs: {
                'Technology': '100% Inverter Technology',
                'Full Capacity': '100% Capacity at 43°C',
                'Cooling Range': 'Non-Stop Cooling up to 56°C',
                'Operating Range': 'Wide Range & Long Piping'
            },
            features: [
                '100% Inverter Technology for maximum energy efficiency',
                'High Efficiency at High Ambient Conditions',
                'Wide Operating Range & Precise Temperature Control',
                'Flexible Operation Under Diverse Loads',
                'Wide Range of Indoor & Outdoor Units',
                'Advanced & Intelligent BMS Controllers'
            ],
            description: 'Next-Generation Commercial Cooling: Experience powerful, efficient and reliable climate control with 100% inverter technology designed for demanding commercial spaces.'
        },
        {
            id: 'bluestar-screw-chiller',
            name: 'Blue Star High-Efficiency Air Cooled Screw Chiller',
            category: 'Chiller Systems',
            badge: 'AHRI CERTIFIED CHILLER',
            rating: 4.97,
            reviewsCount: 41,
            image: screwChillerImg,
            pdf: screwChillerPdf,
            price: 420000,
            mrp: 490000,
            discount: '14% OFF',
            themeBg: 'theme-pure-white',
            specs: {
                'Capacity': '100–400 TR',
                'Compressor': 'Single / Twin Screw',
                'Power Supply': '415V • 50Hz • 3 Phase',
                'Certification': 'AHRI Certified'
            },
            features: [
                'High Energy Efficiency with twin-rotor screw technology',
                'Project-Specific Configuration for flexible installation',
                'Low Noise & Vibration engineered design',
                'Compact & Lightweight Design',
                'Easy Installation & Maintenance access',
                'Reliable Twin-Rotor Screw Compressor'
            ],
            description: 'High-performance air-cooled screw chiller engineered for energy efficiency, reliable operation, low noise, and project-specific flexibility in demanding commercial applications.'
        },
        {
            id: 'bluestar-4way-cassette',
            name: 'Blue Star 4-Way Inverter Cassette AC',
            category: 'Cassette AC',
            badge: '360° SURROUND AIRFLOW',
            rating: 4.92,
            reviewsCount: 110,
            image: cassette4WayImg,
            pdf: cassette4WayPdf,
            price: 64990,
            mrp: 79990,
            discount: '18% OFF',
            themeBg: 'theme-emerald-dark',
            specs: {
                'Capacity': '1.5 – 4.0 TR',
                'Compressor': 'Inverter Rotary Compressor',
                'Refrigerant': 'R-32 Eco',
                'Airflow': '360° Uniform Airflow'
            },
            features: [
                'Elegant 4-Way Cassette Design',
                'Inverter Technology for Efficient Performance',
                'Super Silent BLDC Motor',
                '360° Airflow for Uniform Cooling',
                'Precise Temperature Control',
                'Fresh Air Intake Provision',
                'ON/OFF Timer & Self-Clean Technology',
                'Turbo Cool & Multi-Speed Airflow'
            ],
            description: 'Elegant ceiling-mounted cassette AC designed to blend seamlessly with modern interiors while delivering efficient, uniform 360° cooling.'
        },
        {
            id: 'bluestar-oneway-cassette',
            name: 'Blue Star One Way Cassette AC',
            category: 'Cassette AC',
            badge: 'ONE WAY CASSETTE AC',
            rating: 4.94,
            reviewsCount: 64,
            image: cassette1WayImg,
            pdf: cassette1WayPdf,
            price: 58500,
            mrp: 69900,
            discount: '16% OFF',
            themeBg: 'theme-light-mint',
            specs: {
                'Capacity': '2 – 4 TR',
                'Type': 'Inverter Cassette',
                'Refrigerant': 'R-32',
                'Airflow': '4-Way Swing'
            },
            features: [
                'Elegant & Compact Design',
                'Inverter Rotary Compressor',
                'Low Noise BLDC Motor',
                'Precise Temperature Control',
                'Turbo Cool',
                'Fresh Air Intake',
                'Blue Fin Protection',
                'Smart Control',
                'Self Clean Technology'
            ],
            description: 'Elegant and compact inverter cassette AC designed for quiet, efficient and uniform cooling while blending seamlessly with modern interiors.'
        },
        {
            id: 'bluestar-split-rac',
            name: 'Blue Star Next-Gen Inverter Split AC',
            category: 'Split AC',
            badge: '5-IN-1 CONVERTIBLE',
            rating: 4.90,
            reviewsCount: 185,
            image: splitRacImg,
            pdf: splitRacPdf,
            price: 37990,
            mrp: 48990,
            discount: '22% OFF',
            themeBg: 'theme-deep-teal',
            specs: {
                'Capacity': '1.5 & 2.5 & 3 TR',
                'Technology': 'Smart Inverter',
                'Refrigerant': 'R-32 Eco',
                'Max Cooling': 'Up to 56°C Ambient'
            },
            features: [
                '5-in-1 / 6-in-1 Convertible Cooling',
                '100% Cooling Capacity at 43°C',
                'Turbo Cool for Fast Cooling',
                'Smart Wi-Fi & Voice Control',
                'Precision Cooling Technology',
                'Anti-Virus & PM2.5 Filtration',
                'Self-Clean & Defrost Technology',
                'Nano BluProtect Anti-Corrosion Protection'
            ],
            description: 'Next-gen inverter split AC delivering fast, efficient and precise cooling with advanced smart features and reliable high-temperature performance up to 56°C.'
        },
        {
            id: 'bluestar-g-series-split',
            name: 'Blue Star Ducted And Packaged ACs',
            category: 'Split AC',
            badge: 'COMMERCIAL G-SERIES',
            rating: 4.91,
            reviewsCount: 79,
            image: gSeriesSplitImg,
            pdf: gSeriesSplitPdf,
            price: 54500,
            mrp: 66000,
            discount: '17% OFF',
            themeBg: 'theme-pure-white',
            specs: {
                'Capacity': '5.5 TR – 12 TR',
                'Compressor': 'Rotary / Dual Rotary',
                'Refrigerant': 'R410A Eco',
                'Max Cooling': 'Up to 52°C Ambient'
            },
            features: [
                'High-Efficiency Rotary Compressor',
                'Turbo Cool for fast cooling',
                'Wide-Angle Powerful Airflow',
                '2-Way Swing & iFeel Comfort',
                '100% Copper Heat Exchanger Coils',
                'Anti-Corrosive Blue & Gold Fins',
                'Self-Diagnosis & Comfort Sleep'
            ],
            description: 'Powerful commercial cooling engineered for high-performance operation, wide-angle airflow and reliable comfort in demanding environments up to 52°C.'
        },
        {
            id: 'bluestar-ducted-packaged',
            name: 'Blue Star Air Cooled Ducted Split AC',
            category: 'Ductable AC',
            badge: 'HIGH AMBIENT DUCTED',
            rating: 4.96,
            reviewsCount: 88,
            image: ductedSplitImg,
            pdf: ductedSplitPdf,
            price: 145000,
            mrp: 175000,
            discount: '17% OFF',
            themeBg: 'theme-emerald-dark',
            specs: {
                'Capacity': '3 – 22 TR',
                'Refrigerant': 'R410A Eco',
                'Ambient Operation': 'Up to 50°C',
                'Airflow': 'Up to 14,960 CMH'
            },
            features: [
                'High Ambient Cooling up to 50°C',
                'High-Efficiency Fans & Lower Running Costs',
                'Service-Friendly Design with Microprocessor Controller',
                'Blue Fin Corrosion Protection',
                'Wide Voltage Operation 360–440V',
                'Efficient DIDW Blower & Air Filters'
            ],
            description: 'High-performance ducted cooling built for demanding commercial spaces, delivering reliable operation, efficient airflow and easy maintenance.'
        }
    ];

    const [products, setProducts] = useState(initialProducts);

    // FETCH LIVE PRODUCTS FROM BACKEND (Dynamic CMS Connection)
    const fetchLiveProducts = useCallback(async () => {
        try {
            // Append timestamp to ensure browser/HTTP cache never returns stale products
            const res = await api.get(`/products/list?active_only=1&_t=${Date.now()}`);
            if (res.success && Array.isArray(res.data)) {
                if (res.data.length === 0) {
                    setProducts([]);
                    return;
                }

                // Preserve original 8 products in exact canonical order, with newly added products following
                const sorted = [...res.data].sort((a, b) => {
                    const idxA = originalProductOrder.indexOf(a.name);
                    const idxB = originalProductOrder.indexOf(b.name);
                    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
                    if (idxA !== -1) return -1;
                    if (idxB !== -1) return 1;
                    return (a.id || 0) - (b.id || 0);
                });

                const mapped = sorted.map((p, idx) => {
                    const localPdf = localPdfMap[p.name];

                    // Smart Image Resolver
                    let resolvedImg = null;
                    if (p.image) {
                        if (p.image.startsWith('http') || p.image.startsWith('data:') || p.image.startsWith('blob:')) {
                            resolvedImg = p.image;
                        } else if (p.name && localImageMap[p.name] && p.image.includes('/uploads/products/images/Blue Star')) {
                            resolvedImg = localImageMap[p.name];
                        } else {
                            resolvedImg = getApiAssetUrl(p.image);
                        }
                    }
                    if (!resolvedImg && p.name && localImageMap[p.name]) {
                        resolvedImg = localImageMap[p.name];
                    }

                    // Smart PDF Resolver
                    let resolvedPdf = null;
                    if (p.pdf && p.pdf.trim() !== '') {
                        if (p.pdf.startsWith('http') || p.pdf.startsWith('data:') || p.pdf.startsWith('blob:')) {
                            resolvedPdf = p.pdf;
                        } else if (p.name && localPdfMap[p.name] && !p.pdf.match(/\/uploads\/products\/pdfs\/\d+_/)) {
                            resolvedPdf = localPdfMap[p.name];
                        } else {
                            resolvedPdf = getApiAssetUrl(p.pdf);
                        }
                    }
                    if (!resolvedPdf && p.name && localPdfMap[p.name]) {
                        resolvedPdf = localPdfMap[p.name];
                    }

                    // Original 8 products ALWAYS retain their exact canonical theme
                    let resolvedTheme = originalProductThemes[p.name];
                    if (!resolvedTheme) {
                        if (p.theme_bg && websiteThemeCycle.includes(p.theme_bg)) {
                            resolvedTheme = p.theme_bg;
                        } else {
                            resolvedTheme = websiteThemeCycle[idx % websiteThemeCycle.length];
                        }
                    }

                    return {
                        id: p.id,
                        name: p.name,
                        category: p.category || 'VRF Systems',
                        badge: p.badge || '',
                        rating: p.rating ? Number(p.rating) : 4.90,
                        reviewsCount: p.reviews_count ? Number(p.reviews_count) : 50,
                        image: resolvedImg || localImageMap[p.name] || null,
                        pdf: resolvedPdf,
                        price: p.price,
                        mrp: p.mrp,
                        discount: p.discount || '',
                        themeBg: resolvedTheme,
                        specs: (p.specs && typeof p.specs === 'object') ? p.specs : {},
                        features: Array.isArray(p.features) ? p.features : [],
                        description: p.description || ''
                    };
                });
                setProducts(mapped);
            }
        } catch (err) {
            console.error('Failed to load live website products:', err);
        }
    }, []);

    useEffect(() => {
        fetchLiveProducts();

        // Listen for live updates dispatched when admin adds/edits/deletes products
        const handleUpdate = () => {
            fetchLiveProducts();
        };

        const handleStorage = (e) => {
            if (e.key === 'prince_ac_products_updated') {
                fetchLiveProducts();
            }
        };

        window.addEventListener('products_updated', handleUpdate);
        window.addEventListener('storage', handleStorage);
        window.addEventListener('focus', handleUpdate);

        return () => {
            window.removeEventListener('products_updated', handleUpdate);
            window.removeEventListener('storage', handleStorage);
            window.removeEventListener('focus', handleUpdate);
        };
    }, [fetchLiveProducts]);

    // REAL PDF BROCHURE DIRECT DOWNLOADER
    const handleDownloadBrochure = (product) => {
        if (!product) return;
        let targetPdf = product.pdf;
        if (!targetPdf && product.name && localPdfMap[product.name]) {
            targetPdf = localPdfMap[product.name];
        }
        if (!targetPdf) {
            handleWhatsAppInquiry(product.name);
            return;
        }
        if (typeof targetPdf === 'string' && targetPdf.startsWith('/uploads/')) {
            targetPdf = getApiAssetUrl(targetPdf);
        }
        setDownloadingId(product.id);

        const link = document.createElement('a');
        link.href = targetPdf;
        link.target = '_blank';
        link.download = `${product.name}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setTimeout(() => {
            setDownloadingId(null);
        }, 500);
    };

    // WHATSAPP INQUIRY
    const handleWhatsAppInquiry = (productName) => {
        const text = encodeURIComponent(`Hello Prince AC Team, I am interested in details and pricing for: ${productName}`);
        window.open(`https://wa.me/917990326270?text=${text}`, '_blank');
    };

    // FILTER LOGIC
    const filteredProducts = products.filter(p => {
        if (selectedCategory === 'All') return true;
        const cat = selectedCategory.toLowerCase();
        const pCat = p.category ? p.category.toLowerCase() : '';
        return pCat.includes(cat) || cat.includes(pCat);
    });

    const baseCategories = ['All', 'VRF Systems', 'Cassette AC', 'Split AC', 'Ductable AC', 'Chiller Systems'];
    const extraCategories = products.map(p => p.category).filter(c => c && !baseCategories.includes(c));
    const allCategoryNames = [...baseCategories, ...new Set(extraCategories)];

    const categoryList = allCategoryNames.map(cat => ({
        id: cat,
        label: cat === 'All' ? 'All Products' : (cat === 'Ductable AC' ? 'Ducted AC' : cat)
    }));

    return (
        <div className="products-page-wrapper">

            {/* INTERACTIVE HERO SECTION */}
            <header
                className="products-hero-section-white"
                ref={heroRef}
                onMouseMove={handleHeroMouseMove}
                onMouseLeave={handleHeroMouseLeave}
            >
                <canvas ref={canvasRef} className="products-hero-canvas" />

                <div className="products-hero-cap-container">

                    {/* CENTERED ANNOUNCEMENT PILL BADGE */}
                    <motion.div
                        className="cap-pill-badge-wrap"
                        initial={{ opacity: 0, y: -14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                        onClick={() => {
                            const targetEl = document.getElementById('products-showcase-start');
                            if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
                        }}
                    >
                        <span className="pill-launch-label">Launch Series 2026</span>
                        <span className="pill-divider">:</span>
                        <span className="pill-text-link">Commercial VRF & Ductable HVAC</span>
                        <ChevronRight size={14} className="pill-arrow-icon" />
                    </motion.div>

                    {/* TOP TAGLINE */}
                    <motion.div
                        className="cap-hero-tagline"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    >
                        Engineer. Cool. Protect.
                    </motion.div>

                    {/* BOLD MAIN HEADLINE */}
                    <motion.h1
                        className="cap-hero-main-title"
                        initial={{ opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <span>Beautiful climate control,</span>
                        <span className="cap-title-line-two">
                            engineered for <span className="typewriter-text-dynamic">{typedText}<span className="typewriter-cursor">|</span></span>
                        </span>
                    </motion.h1>

                    {/* DESCRIPTIVE SUBTITLE */}
                    <motion.p
                        className="cap-hero-description"
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    >
                        Prince AC is the open commercial alternative to conventional HVAC. Lightweight, powerful, and precision-engineered. Install and service in seconds with custom maintenance support.
                    </motion.p>

                    {/* DUAL ACTION BUTTONS */}
                    <motion.div
                        className="cap-hero-actions-row"
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <motion.button
                            whileHover={{ scale: 1.03, translateY: -2 }}
                            whileTap={{ scale: 0.97 }}
                            className="btn-cap-apple-pill"
                            onClick={() => {
                                const targetEl = document.getElementById('products-showcase-start');
                                if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
                            }}
                        >
                            <Wind size={18} className="cap-btn-apple-icon" />
                            <span>Explore Catalog Products</span>
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.03, translateY: -2 }}
                            whileTap={{ scale: 0.97 }}
                            className="btn-cap-pdf-download"
                            onClick={() => handleDownloadBrochure(products[0])}
                        >
                            <Download size={18} />
                            <span>Download PDF Catalog</span>
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.03, translateY: -2 }}
                            whileTap={{ scale: 0.97 }}
                            className="btn-cap-glow-blue"
                            onClick={() => navigate('/contact')}
                        >
                            <span>Schedule Site Survey</span>
                        </motion.button>
                    </motion.div>

                </div>
            </header>

            {/* CATEGORY FILTER TAB BAR */}
            <div className="products-category-filter-bar" id="products-showcase-start">
                <div className="filter-bar-inner">
                    {categoryList.map(cat => {
                        const count = cat.id === 'All'
                            ? products.length
                            : products.filter(p => {
                                const c = cat.id.toLowerCase();
                                const pc = p.category.toLowerCase();
                                return pc.includes(c) || c.includes(pc);
                            }).length;

                        const isActive = selectedCategory.toLowerCase() === cat.id.toLowerCase();

                        return (
                            <button
                                key={cat.id}
                                className={`cat-filter-btn ${isActive ? 'active' : ''}`}
                                onClick={() => setSelectedCategory(cat.id)}
                            >
                                {cat.label} ({count})
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* FULL BLEED SHOWCASE SECTIONS */}
            <main className="products-fullbody-showcase">

                {filteredProducts.length === 0 ? (
                    <div className="no-products-found-wrap">
                        <div className="no-products-found">
                            <h3>No matching products found in this category</h3>
                            <p>Select another category from the top bar or reset filters.</p>
                            <button className="btn-reset-filter" onClick={() => setSelectedCategory('All')}>
                                Show All Products
                            </button>
                        </div>
                    </div>
                ) : (
                    filteredProducts.map((product, index) => {
                        const isReverse = index % 2 !== 0;
                        const themeClass = websiteThemeCycle[index % websiteThemeCycle.length];

                        return (
                            <section
                                key={product.id}
                                className={`product-row-section ${themeClass}`}
                            >
                                <div className="product-row-container">
                                    <div className={`zigzag-item-content ${isReverse ? 'zigzag-reverse' : ''}`}>

                                        {/* PROMINENT BIG IMAGE SHOWCASE */}
                                        <div className="zigzag-image-side">
                                            <div className="image-frame-big">
                                                <ProductCardImage product={product} />
                                                {product.badge && (
                                                    <div className="image-badge-tag">
                                                        {product.badge}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* UNCLUTTERED SPACIOUS PRODUCT DETAILS */}
                                        <div className="zigzag-content-side">

                                            <div className="product-meta-header">
                                                <span className="product-category-label">{product.category}</span>
                                                <div className="product-rating-box">
                                                    <Star size={15} fill="#F59E0B" color="#F59E0B" />
                                                    <strong>{product.rating}</strong>
                                                    <span>({product.reviewsCount} verified reviews)</span>
                                                </div>
                                            </div>

                                            <h2 className="product-name">{product.name}</h2>

                                            {product.description && (
                                                <p className="product-desc">{product.description}</p>
                                            )}

                                            {/* PROMINENT TECHNICAL SPECS BLOCK */}
                                            {product.specs && Object.keys(product.specs).length > 0 && (
                                                <div className="specs-card-box">
                                                    <div className="specs-box-title">
                                                        <Info size={14} />
                                                        <span>TECHNICAL SPECIFICATIONS</span>
                                                    </div>
                                                    <div className="product-specs-grid">
                                                        {Object.entries(product.specs).map(([key, val]) => (
                                                            <div className="spec-chip" key={key}>
                                                                <small>{key}</small>
                                                                <strong>{val}</strong>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* KEY ENGINEERING HIGHLIGHTS */}
                                            {Array.isArray(product.features) && product.features.length > 0 && (
                                                <div className="features-checklist-wrap">
                                                    <span className="features-head">KEY HIGHLIGHTS:</span>
                                                    <ul className="features-checklist">
                                                        {product.features.map((feat, fIdx) => (
                                                            <li key={fIdx}>
                                                                <CheckCircle2 size={16} className="feat-check-icon" />
                                                                <span>{feat}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {/* ACTION BUTTONS */}
                                            <div className="product-card-footer">
                                                <div className="action-buttons-wrap">
                                                    <button
                                                        className="btn-order-product"
                                                        onClick={() => navigate(`/book-service?product=${encodeURIComponent(product.name)}`)}
                                                    >
                                                        <span>Book Service</span>
                                                        <ArrowRight size={16} />
                                                    </button>

                                                    {product.pdf && (
                                                        <button
                                                            className="btn-download-pdf"
                                                            onClick={() => handleDownloadBrochure(product)}
                                                            disabled={downloadingId === product.id}
                                                        >
                                                            <Download size={16} />
                                                            <span>{downloadingId === product.id ? 'PDF...' : 'PDF Catalog'}</span>
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                        </div>

                                    </div>
                                </div>
                            </section>
                        );
                    })
                )}

            </main>

            {/* BOTTOM HELP BANNER */}
            <section className="products-help-banner">
                <div className="section-container">
                    <div className="help-box-inner">
                        <div className="help-text">
                            <h3>Need Assistance Selecting the Right HVAC Capacity?</h3>
                            <p>Our senior HVAC engineers will perform a complimentary heat load calculation and site survey in Rajkot.</p>
                            <div className="contact-hotline-pills">
                                <a href="tel:+917990326270" className="hotline-pill">
                                    <Phone size={14} /> +91 79903 26270
                                </a>
                                <a href="tel:+918347446858" className="hotline-pill">
                                    <Phone size={14} /> +91 83474 46858
                                </a>
                            </div>
                        </div>
                        <button className="btn-request-consult" onClick={() => navigate('/contact')}>
                            <span>Schedule Site Survey</span>
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </section>

        </div>
    );
}
