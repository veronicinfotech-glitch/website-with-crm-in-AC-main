import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Award, ShieldCheck, Star, Building2, Factory, Stethoscope, 
    Hotel, Home, CheckCircle2, Phone, MapPin, ArrowRight, Search, 
    Users, ChevronRight, Zap, ChevronLeft, X, Sparkles, Snowflake, Filter, ExternalLink,
    Activity, Cpu, ShieldAlert, CheckCircle, Flame
} from 'lucide-react';
import clintHeroImg from '../images/clint_hero.jpg';
import './ClientsPage.css';

export default function ClientsPage() {
    const navigate = useNavigate();
    const [activeModalClient, setActiveModalClient] = useState(null);
    const [activeTabCapability, setActiveTabCapability] = useState('all');

    // COMPLETE 65 CLIENTS DATASET - EXACT MATCH TO DOCUMENT IMAGES
    const clientsList = [
        // 1 - 5: Schools
        { id: 1, name: 'SN Kansagara School', category: 'School', location: 'Rajkot', systemDeployed: 'Multi-Split Inverter ACs & Cassette Units', avatarMonogram: 'SN', statsHighlight: '18 Classrooms Cooled', rating: 4.95, year: '2022 - Present' },
        { id: 2, name: 'MV DHULESHIYA SCHOOL', category: 'School', location: 'Rajkot', systemDeployed: '4-Way Inverter Cassettes & Hall AC', avatarMonogram: 'MV', statsHighlight: '1200+ Student Comfort', rating: 4.98, year: '2023 - Present' },
        { id: 3, name: 'The Galaxy School Wadi', category: 'School', location: 'Rajkot', systemDeployed: 'VRF Multi-Zone Central System', avatarMonogram: 'GS', statsHighlight: 'Full Campus HVAC', rating: 5.0, year: '2021 - Present' },
        { id: 4, name: 'SNK Savani Hall', category: 'School', location: 'Rajkot', systemDeployed: 'Package Ductable AC System (20 Ton)', avatarMonogram: 'SH', statsHighlight: 'Auditorium Climate', rating: 4.9, year: '2024 - Present' },
        { id: 5, name: 'Carrier Craft', category: 'School', location: 'Rajkot', systemDeployed: 'High Ambient Inverter AC Units', avatarMonogram: 'CC', statsHighlight: 'Training Center HVAC', rating: 4.88, year: '2023 - Present' },

        // 6 - 18: National Accounts
        { id: 6, name: 'Avenue Supermart Ltd | DMART', category: 'National Account', location: 'Rajkot', systemDeployed: 'Heavy Industrial Package ACs & Ducting', avatarMonogram: 'DM', statsHighlight: '24/7 Retail Chillers', rating: 5.0, year: '2020 - Present' },
        { id: 7, name: 'V Mart Retail', category: 'National Account', location: 'Morbi', systemDeployed: 'Central VRF Air Conditioning & Cassettes', avatarMonogram: 'VM', statsHighlight: 'Hypermarket Cooling', rating: 4.92, year: '2022 - Present' },
        { id: 8, name: 'ICICI Bank Ltd', category: 'National Account', location: 'Rajkot & Morbi District', systemDeployed: 'Precision Inverter ACs & AMC Across 14 Branches', avatarMonogram: 'IC', statsHighlight: '14 District Branches', rating: 4.97, year: '2019 - Present' },
        { id: 9, name: 'Axis Bank Ltd', category: 'National Account', location: 'Rajkot & Morbi District', systemDeployed: 'Ductable Cassette & 24/7 Server Room Cooling', avatarMonogram: 'AX', statsHighlight: '99.9% Server Uptime', rating: 4.96, year: '2020 - Present' },
        { id: 10, name: 'HDFC Life Ins', category: 'National Account', location: 'Rajkot', systemDeployed: 'VRF 32 HP System & Fresh Air AHU', avatarMonogram: 'HD', statsHighlight: 'Regional HQ Building', rating: 4.91, year: '2023 - Present' },
        { id: 11, name: 'ICICI Pru Life Ins', category: 'National Account', location: 'Rajkot', systemDeployed: 'Inverter Cassette Units & Constant Temp Control', avatarMonogram: 'IP', statsHighlight: 'Corporate Branch', rating: 4.93, year: '2022 - Present' },
        { id: 12, name: 'Radio Mirchi', category: 'National Account', location: 'Rajkot', systemDeployed: 'Acoustic Noise-Isolated Ductable AC', avatarMonogram: 'RM', statsHighlight: 'Zero-Vibration Studio', rating: 5.0, year: '2021 - Present' },
        { id: 13, name: 'Sify Technologies', category: 'National Account', location: 'Rajkot', systemDeployed: 'Precision Data Center Cooling & N+1 Redundancy', avatarMonogram: 'ST', statsHighlight: 'Data Center Chillers', rating: 4.99, year: '2022 - Present' },
        { id: 14, name: 'Kalyan Jewellers', category: 'National Account', location: 'Rajkot', systemDeployed: '360° Surround Cassette AC & Dehumidifier', avatarMonogram: 'KJ', statsHighlight: 'Luxury Showroom Air', rating: 4.95, year: '2023 - Present' },
        { id: 15, name: 'Reliance Retail', category: 'National Account', location: 'Rajkot', systemDeployed: 'Multi-Ton Package Air Conditioners', avatarMonogram: 'RR', statsHighlight: 'Superstore Climate', rating: 4.94, year: '2020 - Present' },
        { id: 16, name: 'Metro Brands', category: 'National Account', location: 'Rajkot', systemDeployed: 'Slim Inverter Cassette AC Units', avatarMonogram: 'MB', statsHighlight: 'Retail Store Cooling', rating: 4.90, year: '2023 - Present' },
        { id: 17, name: 'Crocs Rajkot', category: 'National Account', location: 'Rajkot', systemDeployed: 'High-Efficiency Inverter Split ACs', avatarMonogram: 'CR', statsHighlight: 'Premium Outlet Air', rating: 4.89, year: '2024 - Present' },
        { id: 18, name: 'Bharat Petroleum Corporation Ltd', category: 'National Account', location: 'Rajkot', systemDeployed: 'Flameproof Hazardous Area HVAC & Package AC', avatarMonogram: 'BP', statsHighlight: 'Depot Control Room', rating: 5.0, year: '2019 - Present' },

        // 19 - 26: Government
        { id: 19, name: 'Suprident Of Police (Netram Branch)', category: 'Government', location: 'Rajkot', systemDeployed: '24/7 Mission-Critical Command Center VRF', avatarMonogram: 'SP', statsHighlight: '24/7 Netram Control', rating: 5.0, year: '2021 - Present' },
        { id: 20, name: 'Suprident Of Police (Netram Branch)', category: 'Government', location: 'Junagadh', systemDeployed: 'Heavy-Duty Inverter Cassettes & Backup Chillers', avatarMonogram: 'SP', statsHighlight: 'Junagadh Police HQ', rating: 4.96, year: '2022 - Present' },
        { id: 21, name: 'Suprident Of Police (Netram Branch)', category: 'Government', location: 'Jamnagar', systemDeployed: 'Precision Command Center HVAC & AMC', avatarMonogram: 'SP', statsHighlight: 'Jamnagar Police HQ', rating: 4.97, year: '2022 - Present' },
        { id: 22, name: 'Suprident Of Police (Netram Branch)', category: 'Government', location: 'Porbandar', systemDeployed: 'Corrosion-Proof Anti-Coastal VRF Units', avatarMonogram: 'SP', statsHighlight: 'Coastal Command HQ', rating: 4.95, year: '2023 - Present' },
        { id: 23, name: 'Jamnagar Municipal Corporation', category: 'Government', location: 'Jamnagar', systemDeployed: 'Central Ductable Chiller System (50 Ton)', avatarMonogram: 'JM', statsHighlight: 'Civic Center HVAC', rating: 4.92, year: '2020 - Present' },
        { id: 24, name: 'Medical Collage', category: 'Government', location: 'Junagadh', systemDeployed: 'Sterile HEPA Air Handling Units & Chiller', avatarMonogram: 'MC', statsHighlight: 'Auditorium & Labs', rating: 4.98, year: '2021 - Present' },
        { id: 25, name: 'CIVIL Hospital', category: 'Government', location: 'Junagadh', systemDeployed: 'ISO Cleanroom HVAC & ICU Positive Pressure', avatarMonogram: 'CH', statsHighlight: 'ICU & Operation Theaters', rating: 5.0, year: '2022 - Present' },
        { id: 26, name: 'PDU Medical Building', category: 'Government', location: 'Rajkot', systemDeployed: 'Centralized Chilled Water HVAC Plant', avatarMonogram: 'PD', statsHighlight: 'Medical Complex', rating: 4.96, year: '2021 - Present' },

        // 27 - 48: Manufacturing
        { id: 27, name: 'Rajoo Engineers', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Industrial Package ACs & Heavy Ducting', avatarMonogram: 'RE', statsHighlight: 'Machinery Plant', rating: 4.98, year: '2019 - Present' },
        { id: 28, name: 'Renova Life', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Pharma-Grade Cleanroom HVAC System', avatarMonogram: 'RL', statsHighlight: 'Pharma Cleanrooms', rating: 5.0, year: '2022 - Present' },
        { id: 29, name: 'Hi-Technocast pvt ltd', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'High Ambient Industrial Heat Exchangers', avatarMonogram: 'HT', statsHighlight: 'Foundry Control', rating: 4.93, year: '2021 - Present' },
        { id: 30, name: 'Sterling Technocast pvt ltd', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Heavy Industrial Package ACs (35 Ton)', avatarMonogram: 'ST', statsHighlight: 'Casting Facility', rating: 4.94, year: '2020 - Present' },
        { id: 31, name: 'Utkarsh TMT Bar & LLP', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Heavy-Duty Heat-Resistant Air Conditioners', avatarMonogram: 'UT', statsHighlight: 'Steel Rolling Mill', rating: 4.91, year: '2022 - Present' },
        { id: 32, name: 'Innovel Technocats Pvt Ltd', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Industrial Air Conditioning & Exhaust Balancing', avatarMonogram: 'IT', statsHighlight: 'Automotive Casting', rating: 4.90, year: '2023 - Present' },
        { id: 33, name: 'Universal Technocast Pvt Ltd', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Package Air Conditioning & Heavy Cooling', avatarMonogram: 'UT', statsHighlight: 'CNC Workshop', rating: 4.92, year: '2021 - Present' },
        { id: 34, name: 'Delta Technocast', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Multi-Zone Ductable Inverter AC Units', avatarMonogram: 'DT', statsHighlight: 'Foundry Operations', rating: 4.89, year: '2024 - Present' },
        { id: 35, name: 'Ferocent Private Ltd', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Heavy-Duty Industrial Cooling Package', avatarMonogram: 'FP', statsHighlight: 'Ferrous Casting', rating: 4.95, year: '2022 - Present' },
        { id: 36, name: 'Ganga Technocast', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Dust-Proof Sealed Air Handling Units', avatarMonogram: 'GT', statsHighlight: 'Metal Plant Air', rating: 4.88, year: '2023 - Present' },
        { id: 37, name: 'Fusion Technocast', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Precision Industrial Ducting & Cassettes', avatarMonogram: 'FT', statsHighlight: 'Testing Lab HVAC', rating: 4.93, year: '2022 - Present' },
        { id: 38, name: 'Ironix Technocast', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Industrial Package Units (25 Ton Load)', avatarMonogram: 'IT', statsHighlight: 'Iron Casting Plant', rating: 4.91, year: '2023 - Present' },
        { id: 39, name: 'Refine Technocast', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Controlled Humidity Industrial HVAC', avatarMonogram: 'RT', statsHighlight: 'Refinement Unit', rating: 4.90, year: '2024 - Present' },
        { id: 40, name: 'Subhmangal Casting', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'High Ambient Air Conditioners (52°C Rated)', avatarMonogram: 'SC', statsHighlight: 'Casting Floor HVAC', rating: 4.89, year: '2023 - Present' },
        { id: 41, name: 'Alfa Technocast', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'VRF Industrial Multi-Zone System', avatarMonogram: 'AT', statsHighlight: 'Engineering Division', rating: 4.94, year: '2021 - Present' },
        { id: 42, name: 'Achive Technocast', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Heavy Duty Ductable AC & Ventilation', avatarMonogram: 'AT', statsHighlight: 'Industrial Shed', rating: 4.87, year: '2023 - Present' },
        { id: 43, name: 'Prozon Technocast', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Industrial Package Chiller & Cassettes', avatarMonogram: 'PT', statsHighlight: 'Auto Components', rating: 4.92, year: '2022 - Present' },
        { id: 44, name: 'Shashwat Technocast', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'High-Temperature Industrial Air Scrubbers', avatarMonogram: 'ST', statsHighlight: 'Industrial Unit', rating: 4.88, year: '2024 - Present' },
        { id: 45, name: 'Iceberg Technocast', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Precision Air Cooling & Filter Maintenance', avatarMonogram: 'IT', statsHighlight: 'Cold-Cast Workshop', rating: 4.95, year: '2023 - Present' },
        { id: 46, name: 'Satyay Technocast', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Heavy-Duty Inverter Ductable Units', avatarMonogram: 'ST', statsHighlight: 'Tooling Division', rating: 4.90, year: '2022 - Present' },
        { id: 47, name: 'Luster Technocast', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Industrial Multi-Split AC Installation', avatarMonogram: 'LT', statsHighlight: 'Surface Finish Unit', rating: 4.89, year: '2023 - Present' },
        { id: 48, name: 'Meltwell Casting', category: 'Manufacturing', location: 'Rajkot', systemDeployed: 'Heat Shielded Control Room AC Systems', avatarMonogram: 'MC', statsHighlight: 'Furnace Room AC', rating: 4.91, year: '2022 - Present' },

        // 49: Party Plot
        { id: 49, name: 'Delight Party Plot', category: 'Party Plot', location: 'Rajkot', systemDeployed: 'High-Capacity Ductable & Portable ACs (60 Ton)', avatarMonogram: 'DP', statsHighlight: 'Grand Banquet AC', rating: 4.96, year: '2021 - Present' },

        // 50 - 54: Hospitals
        { id: 50, name: 'Civil Hospital Upleta', category: 'Hospital', location: 'Upleta', systemDeployed: 'Medical-Grade HEPA Filtered Cassette AC', avatarMonogram: 'CH', statsHighlight: 'Trauma Center HVAC', rating: 4.93, year: '2022 - Present' },
        { id: 51, name: 'Wockhardt Hospital', category: 'Hospital', location: 'Rajkot', systemDeployed: 'Sterile OT Air Filtration & Cleanroom HVAC', avatarMonogram: 'WH', statsHighlight: 'Multi-Specialty OT', rating: 5.0, year: '2019 - Present' },
        { id: 52, name: 'Wings IVF Center', category: 'Hospital', location: 'Rajkot', systemDeployed: 'Ultra-Clean Humidity Controlled IVF Lab HVAC', avatarMonogram: 'WI', statsHighlight: 'Cleanroom IVF Lab', rating: 4.99, year: '2023 - Present' },
        { id: 53, name: 'Avadh Multispeciality Hospital', category: 'Hospital', location: 'Jamnagar', systemDeployed: 'Central VRF Air Conditioning & ICU Ventilation', avatarMonogram: 'AH', statsHighlight: '100-Bed Hospital', rating: 4.97, year: '2021 - Present' },
        { id: 54, name: 'KJ Multispeciality Hospital', category: 'Hospital', location: 'Junagadh', systemDeployed: 'Chilled Water Air Handling System', avatarMonogram: 'KH', statsHighlight: 'Surgical Center', rating: 4.94, year: '2022 - Present' },

        // 55: Café
        { id: 55, name: 'TATA Starbucks', category: 'Café', location: 'Rajkot', systemDeployed: 'Stealth Black Cassette AC & Fresh Air System', avatarMonogram: 'SB', statsHighlight: 'Premium Café Ambience', rating: 4.98, year: '2023 - Present' },

        // 56 - 62: Hotels
        { id: 56, name: 'OYO Hotel', category: 'Hotel', location: 'Morbi', systemDeployed: 'Multi-Split Silent Inverter ACs (40 Rooms)', avatarMonogram: 'OH', statsHighlight: '40 Guest Rooms', rating: 4.88, year: '2022 - Present' },
        { id: 57, name: 'Hotel Lord Inn', category: 'Hotel', location: 'Somnath', systemDeployed: 'Coastal Anti-Corrosive VRF System', avatarMonogram: 'LI', statsHighlight: 'Beachfront Resort', rating: 4.96, year: '2021 - Present' },
        { id: 58, name: 'Holiday Inn Hotel', category: 'Hotel', location: 'Somnath', systemDeployed: 'Package Chiller Plant & Cassette Units', avatarMonogram: 'HI', statsHighlight: 'Pilgrimage Resort', rating: 4.97, year: '2020 - Present' },
        { id: 59, name: 'Hotel Maharaja Inn', category: 'Hotel', location: 'Somnath', systemDeployed: 'Ductable Air Conditioning & Multi-Split AC', avatarMonogram: 'MI', statsHighlight: 'Deluxe Suites HVAC', rating: 4.91, year: '2023 - Present' },
        { id: 60, name: 'Hotel Fortune', category: 'Hotel', location: 'Jamnagar', systemDeployed: 'Centralized VRF 48 HP System', avatarMonogram: 'HF', statsHighlight: 'Executive Hotel Air', rating: 4.95, year: '2022 - Present' },
        { id: 61, name: 'Hotel 7 Seasons Resorts', category: 'Hotel', location: 'Jamnagar', systemDeployed: 'Resort-Wide Inverter Multi-Split & Villas', avatarMonogram: 'SR', statsHighlight: 'Luxury Villa Resort', rating: 4.98, year: '2021 - Present' },
        { id: 62, name: 'The Second Wife', category: 'Hotel', location: 'Rajkot', systemDeployed: 'Ductable Dining Room AC & Kitchen Hoods', avatarMonogram: 'SW', statsHighlight: 'Fine Dining Air', rating: 4.92, year: '2023 - Present' },

        // 63 - 64: Multiplex
        { id: 63, name: 'Cosmoplex Cinema', category: 'Multiplex', location: 'Rajkot', systemDeployed: 'High-Static Pressure Ductable Units (80 Ton)', avatarMonogram: 'CC', statsHighlight: '3 Screen Multiplex', rating: 4.99, year: '2019 - Present' },
        { id: 64, name: 'Suraj Multiplex', category: 'Multiplex', location: 'Junagadh', systemDeployed: 'Heavy Commercial Package Chillers', avatarMonogram: 'SM', statsHighlight: 'Theater Climate', rating: 4.93, year: '2021 - Present' },

        // 65: Tiles
        { id: 65, name: 'Land Decore Tiles', category: 'Tiles', location: 'Morbi', systemDeployed: 'Dust-Proof Showroom VRF & Cassette AC', avatarMonogram: 'LD', statsHighlight: 'Tiles Experience Center', rating: 4.94, year: '2022 - Present' },

        // 66: Banking
        { id: 66, name: 'IDBI Bank Ltd', category: 'Banking', location: 'Rajkot', systemDeployed: 'Energy-Star Inverter Cassette AC & AMC', avatarMonogram: 'ID', statsHighlight: 'Main Regional Branch', rating: 4.95, year: '2020 - Present' }
    ];

    const regionalDistricts = [
        { key: 'Rajkot', label: 'Rajkot City & Industrial Hubs' },
        { key: 'Morbi', label: 'Morbi Industrial & Tiles Zone' },
        { key: 'Rajkot & Morbi District', label: 'Rajkot & Morbi District Network' },
        { key: 'Junagadh', label: 'Junagadh Civic & Healthcare Facilities' },
        { key: 'Jamnagar', label: 'Jamnagar Urban & Hospitality Sector' },
        { key: 'Porbandar', label: 'Porbandar Coastal Infrastructure' },
        { key: 'Somnath', label: 'Somnath Pilgrimage & Luxury Resorts' }
    ];

    // Capabilities Matrix Data
    const capabilities = [
        { 
            id: 'vrf', 
            icon: Cpu, 
            title: 'VRF & Central HVAC Plants', 
            count: '28+ Major Systems',
            desc: 'Multi-VRV inverter systems delivering continuous, independent climate control for multi-floor corporate towers and banking networks across Gujarat.',
            highlight: '99.98% Uptime SLA'
        },
        { 
            id: 'pharma', 
            icon: Stethoscope, 
            title: 'Pharma & Cleanroom HVAC', 
            count: '14 Healthcare OTs',
            desc: 'Medical-grade positive pressure airflow with certified HEPA filtration for hospital operation theaters, IVF labs, and pharmaceutical manufacturing.',
            highlight: 'ISO Cleanroom Certified'
        },
        { 
            id: 'industrial', 
            icon: Factory, 
            title: 'Heavy Industrial Cooling', 
            count: '24 Casting Plants',
            desc: 'Heavy-duty 52°C ambient rated package AC chillers engineered for foundry sheds, steel rolling mills, and high-heat casting environments in Rajkot & Morbi.',
            highlight: 'High-Temp Heat Shield'
        },
        { 
            id: 'coastal', 
            icon: Snowflake, 
            title: 'Coastal Anti-Corrosive VRF', 
            count: '12 Beachfront Resorts',
            desc: 'Specialized Blue Fin anti-saline treated outdoor condenser units built for coastal hotels and government command centers in Somnath & Porbandar.',
            highlight: 'Corrosion Shield Gold'
        }
    ];

    // Horizontal Scroll Handler (Left to Right)
    const handleScrollRow = (locationKey, direction = 'right') => {
        const track = document.getElementById(`scroll-track-${locationKey.replace(/[^a-zA-Z0-9]/g, '-')}`);
        if (track) {
            const scrollAmount = direction === 'right' ? 420 : -420;
            track.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <div className="clients-page-wrapper">
            
            {/* HERO SECTION - FULL WIDTH WITH PROMINENT CLINT_HERO.JPG BACKGROUND & MEDIUM BLUR */}
            <header className="clients-hero-section-white">
                
                {/* Background image overlay using clint_hero.jpg with medium blur and clear visibility */}
                <div 
                    className="hero-bg-image-overlay" 
                    style={{ backgroundImage: `url(${clintHeroImg})` }}
                />

                <div className="clients-hero-container">
                    
                    {/* TOP BADGE */}
                    <div className="hero-badge-pill">
                        <Award size={15} className="badge-icon-sparkle" />
                        <span>GUJARAT'S PREMIER HVAC INFRASTRUCTURE NETWORK</span>
                    </div>

                    {/* MAIN BOLD TITLE */}
                    <h1 className="clients-hero-title">
                        65+ Businesses Powered by <br />
                        <span className="hero-title-teal">
                            Precision Cooling & Commercial HVAC Excellence
                        </span>
                    </h1>

                    {/* SUBTITLE */}
                    <p className="clients-hero-subtitle">
                        From multi-story corporate towers, national banking networks, and sterile hospital OTs to heavy manufacturing plants and coastal luxury resorts across Saurashtra.
                    </p>

                    {/* HERO STAT CHIPS */}
                    <div className="clients-stats-grid">
                        <div className="client-stat-card">
                            <strong>65+</strong>
                            <span>Enterprise Clients</span>
                        </div>
                        <div className="client-stat-card">
                            <strong>8</strong>
                            <span>Districts Covered</span>
                        </div>
                        <div className="client-stat-card">
                            <strong>100%</strong>
                            <span>SLA Guarantee</span>
                        </div>
                        <div className="client-stat-card">
                            <strong>24/7</strong>
                            <span>Emergency Support</span>
                        </div>
                    </div>

                    {/* HERO ACTIONS */}
                    <div className="hero-actions-row">
                        <button 
                            className="btn-explore-network"
                            onClick={() => {
                                const target = document.getElementById('regional-district-section');
                                if (target) target.scrollIntoView({ behavior: 'smooth' });
                            }}
                        >
                            <span>Explore District Clients ↓</span>
                        </button>
                        <button className="btn-survey-cta" onClick={() => navigate('/contact')}>
                            <span>Schedule Site Survey</span>
                        </button>
                    </div>

                </div>
            </header>

            {/* 100% FULL-WIDTH INTERACTIVE ENGINEERING CAPABILITY MATRIX */}
            <section className="client-capability-interactive-section">
                <div className="full-width-container">
                    
                    <div className="capability-section-header">
                        <div className="capability-header-text">
                            <span className="section-kicker">COMMERCIAL HVAC ENGINEERING</span>
                            <h2>PROVEN INFRASTRUCTURE CAPABILITIES ACROSS GUJARAT</h2>
                            <p>
                                Engineering precision, heavy-duty Blue Star climate systems, and 24/7 dispatch SLAs tailored for institutional infrastructure.
                            </p>
                        </div>

                        <div className="capability-header-metrics">
                            <div className="metric-badge-chip">
                                <Activity size={18} color="#0F6A67" />
                                <span>65+ Enterprise Accounts</span>
                            </div>
                            <div className="metric-badge-chip">
                                <ShieldCheck size={18} color="#0F6A67" />
                                <span>24/7 SLA Response</span>
                            </div>
                        </div>
                    </div>

                    {/* 4 INTERACTIVE CAPABILITY TILES */}
                    <div className="capabilities-interactive-grid">
                        {capabilities.map((cap) => {
                            const IconComponent = cap.icon;
                            return (
                                <div 
                                    key={cap.id}
                                    className={`capability-glass-card ${activeTabCapability === cap.id ? 'active-highlight' : ''}`}
                                    onMouseEnter={() => setActiveTabCapability(cap.id)}
                                >
                                    <div className="cap-card-top">
                                        <div className="cap-icon-box">
                                            <IconComponent size={26} color="#0F6A67" />
                                        </div>
                                        <span className="cap-count-tag">{cap.count}</span>
                                    </div>

                                    <h3 className="cap-title">{cap.title}</h3>
                                    <p className="cap-desc">{cap.desc}</p>

                                    <div className="cap-card-footer">
                                        <CheckCircle size={14} color="#0F6A67" />
                                        <span>{cap.highlight}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                </div>
            </section>

            {/* CLIENTS BY DISTRICT & LOCATION SECTION (100% FULL-WIDTH, ALL CLIENT CARDS SHOWN DIRECTLY) */}
            <section className="regional-rows-section" id="regional-district-section">
                <div className="full-width-container">
                    
                    <div className="section-header-block text-center" style={{ marginBottom: 45 }}>
                        <span className="section-kicker">DISTRICT ECOSYSTEM</span>
                        <h2>CLIENTS BY DISTRICT & LOCATION</h2>
                        <p>Browse all institutional clients across Saurashtra district by district.</p>
                    </div>

                    {/* RENDER EACH REGION HORIZONTAL SCROLL ROW (ALL CLIENT CARDS DIRECTLY, NO 'VIEW ALL CLIENTS' CARD) */}
                    {regionalDistricts.map((region) => {
                        const regionClients = clientsList.filter(c => c.location === region.key);
                        if (regionClients.length === 0) return null;

                        const trackId = `scroll-track-${region.key.replace(/[^a-zA-Z0-9]/g, '-')}`;

                        return (
                            <div key={region.key} className="region-horizontal-row-block">
                                
                                <div className="region-row-header">
                                    <div className="region-heading-lockup">
                                        <MapPin size={18} className="region-map-pin" color="#0F6A67" />
                                        <h3 className="region-heading-title">{region.label}</h3>
                                    </div>

                                    <div className="region-header-actions">
                                        <span className="region-count-badge">{regionClients.length} Clients</span>
                                        <div className="region-scroll-controls">
                                            <button 
                                                className="row-scroll-btn" 
                                                onClick={() => handleScrollRow(region.key, 'left')}
                                                title="Scroll Left"
                                                aria-label={`Scroll ${region.label} clients left`}
                                            >
                                                <ChevronLeft size={18} />
                                            </button>
                                            <button 
                                                className="row-scroll-btn" 
                                                onClick={() => handleScrollRow(region.key, 'right')}
                                                title="Scroll Right"
                                                aria-label={`Scroll ${region.label} clients right`}
                                            >
                                                <ChevronRight size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* HORIZONTAL SCROLL TRACK FEATURING ALL CLIENT CARDS FOR THIS REGION */}
                                <div className="horizontal-scroll-track" id={trackId}>
                                    
                                    {regionClients.map((client) => (
                                        <div key={client.id} className="client-horizontal-card">
                                            <div className="h-card-header">
                                                <div className="client-avatar-monogram small">
                                                    <span>{client.avatarMonogram}</span>
                                                </div>
                                                <div>
                                                    <span className="h-cat">{client.category}</span>
                                                    <h4 className="h-name">{client.name}</h4>
                                                </div>
                                            </div>
                                            <div className="h-system-box">
                                                <span>{client.systemDeployed}</span>
                                            </div>
                                            <div className="h-card-footer">
                                                <span className="h-loc"><MapPin size={12} /> {client.location}</span>
                                                <button className="h-view-btn" onClick={() => setActiveModalClient(client)}>
                                                    View →
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                </div>

                            </div>
                        );
                    })}

                </div>
            </section>

            {/* PARTNERSHIP CTA BANNER */}
            <section className="clients-cta-section">
                <div className="full-width-container">
                    <div className="cta-banner-card">
                        
                        <div className="cta-left-content">
                            <span className="cta-badge">BECOME A PRINCE AC CLIENT</span>
                            <h2>Partner with Gujarat’s Most Reliable HVAC Team</h2>
                            <p>Whether you need VRF system installation for a new commercial tower or an Annual Maintenance Contract (AMC) for your facilities, we provide priority service SLA and dedicated key account managers.</p>
                            
                            <div className="cta-hotline-pills">
                                <a href="tel:+917990326270" className="cta-hotline-btn">
                                    <Phone size={16} /> +91 79903 26270
                                </a>
                                <a href="tel:+918347446858" className="cta-hotline-btn">
                                    <Phone size={16} /> +91 83474 46858
                                </a>
                            </div>
                        </div>

                        <div className="cta-right-action">
                            <button className="btn-join-clients" onClick={() => navigate('/contact')}>
                                <span>Get Corporate Proposal</span>
                                <ArrowRight size={18} />
                            </button>
                        </div>

                    </div>
                </div>
            </section>

            {/* CLIENT DETAILS MODAL POPUP */}
            <AnimatePresence>
                {activeModalClient && (
                    <motion.div 
                        className="client-modal-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setActiveModalClient(null)}
                    >
                        <motion.div 
                            className="client-modal-dialog"
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button className="modal-close-btn" onClick={() => setActiveModalClient(null)}>
                                <X size={20} />
                            </button>

                            <div className="modal-header-block">
                                <div className="client-avatar-monogram modal-monogram">
                                    <span>{activeModalClient.avatarMonogram}</span>
                                </div>
                                <div>
                                    <span className="modal-category-pill">{activeModalClient.category}</span>
                                    <h2 className="modal-client-title">{activeModalClient.name}</h2>
                                    <div className="modal-location">
                                        <MapPin size={14} color="#0F6A67" />
                                        <span>{activeModalClient.location}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-body-content">
                                <div className="modal-info-row">
                                    <div className="info-box">
                                        <small>HVAC Solution Installed</small>
                                        <strong>{activeModalClient.systemDeployed}</strong>
                                    </div>
                                    <div className="info-box">
                                        <small>Service Period</small>
                                        <strong>{activeModalClient.year}</strong>
                                    </div>
                                </div>

                                <div className="modal-info-row">
                                    <div className="info-box">
                                        <small>Status & Highlight</small>
                                        <strong style={{ color: '#0F6A67' }}>{activeModalClient.statsHighlight}</strong>
                                    </div>
                                    <div className="info-box">
                                        <small>Service SLA Rating</small>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                            <Star size={14} fill="#F59E0B" color="#F59E0B" />
                                            <strong>{activeModalClient.rating} / 5.0 (Verified)</strong>
                                        </div>
                                    </div>
                                </div>

                                <div className="modal-guarantee-box">
                                    <CheckCircle2 size={18} color="#0F6A67" />
                                    <span>Certified Genuine Blue Star HVAC Installation & 24/7 SLA Support</span>
                                </div>
                            </div>

                            <div className="modal-footer-actions">
                                <button className="btn-modal-contact" onClick={() => { setActiveModalClient(null); navigate('/contact'); }}>
                                    <span>Request Similar System Quote</span>
                                    <ArrowRight size={16} />
                                </button>
                                <a href="tel:+917990326270" className="btn-modal-call">
                                    <Phone size={16} />
                                    <span>Call Support</span>
                                </a>
                            </div>

                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}
