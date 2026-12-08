<?php
require_once __DIR__ . '/../config/db.php';

try {
    $db = Database::getConnection();

    $sql = "CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_code VARCHAR(50) NULL,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100) DEFAULT 'VRF Systems',
        badge VARCHAR(100) NULL,
        rating DECIMAL(3,2) DEFAULT 4.90,
        reviews_count INT DEFAULT 50,
        image LONGTEXT NULL,
        pdf LONGTEXT NULL,
        price DECIMAL(12,2) NULL,
        mrp DECIMAL(12,2) NULL,
        discount VARCHAR(50) NULL,
        theme_bg VARCHAR(100) DEFAULT 'theme-light-mint',
        specs LONGTEXT NULL,
        features LONGTEXT NULL,
        description TEXT NULL,
        is_active TINYINT(1) DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_products_category (category),
        INDEX idx_products_active (is_active)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";

    $db->exec($sql);
    echo "Table 'products' created or already exists.\n";

    // Check if products exist
    $countStmt = $db->query("SELECT COUNT(*) AS total FROM products");
    $total = (int)$countStmt->fetch()['total'];

    if ($total === 0) {
        $initialProducts = [
            [
                'product_code' => 'PRD-VRF-01',
                'name' => 'Blue Star VRF V S Side Discharge VRF System',
                'category' => 'VRF Systems',
                'badge' => 'SIDE DISCHARGE VRF',
                'rating' => 4.95,
                'reviews_count' => 72,
                'image' => '/uploads/products/images/Blue Star VRF V S Side Discharge VRF System.jpeg',
                'pdf' => '/uploads/products/pdfs/vrf-v-s.pdf',
                'price' => 215000,
                'mrp' => 250000,
                'discount' => '14% OFF',
                'theme_bg' => 'theme-light-mint',
                'specs' => json_encode([
                    'Capacity' => '4 HP – 16 HP',
                    'Compressor' => 'DC Inverter Compressor',
                    'Max. Ambient' => 'Up to 56°C',
                    'Total Pipe Length' => 'Up to 300 m',
                    'Height Difference' => 'Up to 50 m',
                    'COP' => 'Up to 3.8'
                ]),
                'features' => json_encode([
                    'Compact side-discharge design for space saving',
                    'Efficient DC inverter compressor with precise temperature control',
                    'Supports multiple indoor unit configurations',
                    'Heat Pump option for year-round operation',
                    'Advanced Wi-Fi, BMS & home automation control'
                ]),
                'description' => 'Sleek and compact inverter VRF system designed for efficient cooling, flexible installation, and reliable performance in residential and commercial spaces.'
            ],
            [
                'product_code' => 'PRD-VRF-02',
                'name' => 'Blue Star VRF V Plus Commercial System',
                'category' => 'VRF Systems',
                'badge' => '100% INVERTER TECH',
                'rating' => 4.98,
                'reviews_count' => 95,
                'image' => '/uploads/products/images/Blue Star VRF V Plus Commercial System.jpg',
                'pdf' => '/uploads/products/pdfs/VRF V Plus Catalogue.pdf',
                'price' => 285000,
                'mrp' => 330000,
                'discount' => '14% OFF',
                'theme_bg' => 'theme-deep-teal',
                'specs' => json_encode([
                    'Capacity' => 'Up to 112 HP Combinable',
                    'Compressor' => 'Next-Gen DC Inverter Scroll',
                    'Efficiency' => 'Industry Leading COP 4.6',
                    'Operating Range' => '-5°C to 52°C Ambient'
                ]),
                'features' => json_encode([
                    'High efficiency full-inverter commercial system',
                    'Intelligent electronic expansion valve control',
                    'Long piping design up to 1000m total equivalent',
                    'Low noise operation with night quiet mode',
                    'Centralized touch-screen and BMS integration'
                ]),
                'description' => 'Heavy-duty commercial VRF system designed for large commercial spaces, hotels, hospitals, and multi-story corporate towers.'
            ],
            [
                'product_code' => 'PRD-CAS-01',
                'name' => 'Blue Star 4-Way Inverter Cassette AC',
                'category' => 'Cassette AC',
                'badge' => '360° SURROUND AIRFLOW',
                'rating' => 4.92,
                'reviews_count' => 110,
                'image' => '/uploads/products/images/Blue Star 4-Way Inverter Cassette AC.png',
                'pdf' => '/uploads/products/pdfs/BSL inverter-cassette.pdf',
                'price' => 64990,
                'mrp' => 79990,
                'discount' => '18% OFF',
                'theme_bg' => 'theme-emerald-dark',
                'specs' => json_encode([
                    'Capacity' => '1.5 – 4.0 TR',
                    'Compressor' => 'Inverter Rotary Compressor',
                    'Refrigerant' => 'R-32 Eco',
                    'Airflow' => '360° Uniform Airflow'
                ]),
                'features' => json_encode([
                    'Elegant 4-Way Cassette Design',
                    'Inverter Technology for Efficient Performance',
                    'Super Silent BLDC Motor',
                    '360° Airflow for Uniform Cooling',
                    'Precise Temperature Control',
                    'Fresh Air Intake Provision',
                    'ON/OFF Timer & Self-Clean Technology',
                    'Turbo Cool & Multi-Speed Airflow'
                ]),
                'description' => 'Elegant ceiling-mounted cassette AC designed to blend seamlessly with modern interiors while delivering efficient, uniform 360° cooling.'
            ],
            [
                'product_code' => 'PRD-CAS-02',
                'name' => 'Blue Star One Way Cassette AC',
                'category' => 'Cassette AC',
                'badge' => 'ONE WAY CASSETTE AC',
                'rating' => 4.94,
                'reviews_count' => 64,
                'image' => '/uploads/products/images/Blue Star One Way Cassette AC.png',
                'pdf' => '/uploads/products/pdfs/1 Way CAC.pdf',
                'price' => 58500,
                'mrp' => 69900,
                'discount' => '16% OFF',
                'theme_bg' => 'theme-light-mint',
                'specs' => json_encode([
                    'Capacity' => '2 – 4 TR',
                    'Type' => 'Inverter Cassette',
                    'Refrigerant' => 'R-32',
                    'Airflow' => '4-Way Swing'
                ]),
                'features' => json_encode([
                    'Elegant & Compact Design',
                    'Inverter Rotary Compressor',
                    'Low Noise BLDC Motor',
                    'Precise Temperature Control',
                    'Turbo Cool',
                    'Fresh Air Intake',
                    'Blue Fin Protection',
                    'Smart Control',
                    'Self Clean Technology'
                ]),
                'description' => 'Elegant and compact inverter cassette AC designed for quiet, efficient and uniform cooling while blending seamlessly with modern interiors.'
            ],
            [
                'product_code' => 'PRD-SPL-01',
                'name' => 'Blue Star Next-Gen Inverter Split AC',
                'category' => 'Split AC',
                'badge' => '5-IN-1 CONVERTIBLE',
                'rating' => 4.90,
                'reviews_count' => 185,
                'image' => '/uploads/products/images/Blue Star Next-Gen Inverter Split AC.jpg',
                'pdf' => '/uploads/products/pdfs/BSL Split RAC_Brochure_SS.pdf',
                'price' => 37990,
                'mrp' => 48990,
                'discount' => '22% OFF',
                'theme_bg' => 'theme-deep-teal',
                'specs' => json_encode([
                    'Capacity' => '1.5 & 2.5 & 3 TR',
                    'Technology' => 'Smart Inverter',
                    'Refrigerant' => 'R-32 Eco',
                    'Max Cooling' => 'Up to 56°C Ambient'
                ]),
                'features' => json_encode([
                    '5-in-1 / 6-in-1 Convertible Cooling',
                    '100% Cooling Capacity at 43°C',
                    'Turbo Cool for Fast Cooling',
                    'Smart Wi-Fi & Voice Control',
                    'Precision Cooling Technology',
                    'Anti-Virus & PM2.5 Filtration',
                    'Self-Clean & Defrost Technology',
                    'Nano BluProtect Anti-Corrosion Protection'
                ]),
                'description' => 'Next-gen inverter split AC delivering fast, efficient and precise cooling with advanced smart features and reliable high-temperature performance up to 56°C.'
            ],
            [
                'product_code' => 'PRD-SPL-02',
                'name' => 'Blue Star Ducted And Packaged ACs',
                'category' => 'Split AC',
                'badge' => 'COMMERCIAL G-SERIES',
                'rating' => 4.91,
                'reviews_count' => 79,
                'image' => '/uploads/products/images/Blue Star G Series Commercial Split AC.jpg',
                'pdf' => '/uploads/products/pdfs/BSL Tower ac commercial-g-series-ac.pdf',
                'price' => 46500,
                'mrp' => 56000,
                'discount' => '17% OFF',
                'theme_bg' => 'theme-pure-white',
                'specs' => json_encode([
                    'Capacity' => '3.0 to 16.5 TR',
                    'Compressor' => 'Heavy-Duty Scroll Compressor',
                    'Air Throw' => 'Long Distance High Static Duct',
                    'Condenser' => 'Hydrophilic Blue Fin Copper'
                ]),
                'features' => json_encode([
                    'Heavy-duty continuous cooling performance',
                    'Robust scroll compressor built for commercial loads',
                    'Microprocessor-based temperature governance',
                    'Flexible return and supply air duct configurations',
                    'Phase preventer and comprehensive electrical protections'
                ]),
                'description' => 'Commercial grade split and packaged ducted air conditioners engineered for gyms, retail showrooms, banquet halls, and open office spaces.'
            ],
            [
                'product_code' => 'PRD-DUC-01',
                'name' => 'Blue Star Air Cooled Ducted Split AC',
                'category' => 'Ductable AC',
                'badge' => 'COMMERCIAL DUCTABLE',
                'rating' => 4.93,
                'reviews_count' => 54,
                'image' => '/uploads/products/images/Blue Star Air Cooled Ducted Split AC.jpg',
                'pdf' => '/uploads/products/pdfs/Packaged & Ducted Catalogue.pdf',
                'price' => 128000,
                'mrp' => 155000,
                'discount' => '17% OFF',
                'theme_bg' => 'theme-emerald-dark',
                'specs' => json_encode([
                    'Capacity' => '3.0 to 16.5 TR',
                    'Static Pressure' => 'High External Static Pressure',
                    'Refrigerant' => 'Eco-friendly R-410A',
                    'Drive' => 'Direct / Belt Drive Blower'
                ]),
                'features' => json_encode([
                    'Concealed ceiling mounting preserving architectural aesthetics',
                    'Uniform duct airflow distribution across multi-room zones',
                    'Low indoor noise profile with aerodynamically designed blower',
                    'Wide operating voltage tolerance and safety cutoffs',
                    'Easy filter slide-out and preventive maintenance access'
                ]),
                'description' => 'Concealed ceiling ducted HVAC solution delivering powerful uniform cooling across spacious architectural layouts without visible indoor machinery.'
            ],
            [
                'product_code' => 'PRD-CHL-01',
                'name' => 'Blue Star High-Efficiency Air Cooled Screw Chiller',
                'category' => 'Chiller Systems',
                'badge' => 'VFD SCREW CHILLER',
                'rating' => 4.97,
                'reviews_count' => 38,
                'image' => '/uploads/products/images/Blue Star High-Efficiency Air Cooled Screw Chiller.avif',
                'pdf' => '/uploads/products/pdfs/BSL screw-chiller.pdf',
                'price' => 650000,
                'mrp' => 780000,
                'discount' => '16% OFF',
                'theme_bg' => 'theme-pure-white',
                'specs' => json_encode([
                    'Capacity' => '50 TR to 400 TR',
                    'Compressor' => 'Semi-Hermetic Twin Screw',
                    'Refrigerant' => 'R-134a Zero ODP',
                    'Evaporator' => 'Flooded Shell & Tube Exchanger'
                ]),
                'features' => json_encode([
                    'Stepless capacity control from 25% to 100% with VFD',
                    'Touchscreen PLC controller with Modbus/BACnet BMS output',
                    'Microchannel condenser coils delivering high heat rejection',
                    'High reliability with independent dual refrigeration circuits',
                    'Certified AHRI performance compliance and low water head loss'
                ]),
                'description' => 'Industrial-grade central chilled water plant for hospitals, pharma cleanrooms, industrial processes, and large multi-story institutions.'
            ]
        ];

        $insertStmt = $db->prepare("INSERT INTO products 
            (product_code, name, category, badge, rating, reviews_count, image, pdf, price, mrp, discount, theme_bg, specs, features, description, is_active)
            VALUES 
            (:product_code, :name, :category, :badge, :rating, :reviews_count, :image, :pdf, :price, :mrp, :discount, :theme_bg, :specs, :features, :description, 1)");

        foreach ($initialProducts as $p) {
            $insertStmt->execute($p);
        }
        echo "Seeded " . count($initialProducts) . " initial products.\n";
    } else {
        echo "Products table already has $total records.\n";
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
