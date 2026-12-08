import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import api, { getApiAssetUrl } from '../../services/api';
import {
    ShoppingBag,
    Plus,
    Search,
    Edit,
    Trash2,
    ExternalLink,
    FileText,
    Image as ImageIcon,
    Upload,
    CheckCircle2,
    AlertCircle,
    Star,
    X,
    RefreshCw,
    SlidersHorizontal,
    Eye,
    Layers,
    Tag,
    Info,
    Check
} from 'lucide-react';
import './ProductsModule.css';

// Bundled high-res product images
import vrfVsImg from '../../images/Blue Star VRF V S Side Discharge VRF System.jpeg';
import vrfVplusImg from '../../images/Blue Star VRF V Plus Commercial System.jpg';
import screwChillerImg from '../../images/Blue Star High-Efficiency Air Cooled Screw Chiller.avif';
import cassette4WayImg from '../../images/Blue Star 4-Way Inverter Cassette AC.png';
import cassette1WayImg from '../../images/Blue Star One Way Cassette AC.png';
import splitRacImg from '../../images/Blue Star Next-Gen Inverter Split AC.jpg';
import gSeriesSplitImg from '../../images/Blue Star G Series Commercial Split AC.jpg';
import ductedSplitImg from '../../images/Blue Star Air Cooled Ducted Split AC.jpg';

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

function ProductTableThumb({ product, imgSrc }) {
    const [hasError, setHasError] = useState(false);
    const [triedLocalFallback, setTriedLocalFallback] = useState(false);

    useEffect(() => {
        setHasError(false);
        setTriedLocalFallback(false);
    }, [product.id, imgSrc]);

    const canonicalLocalSrc = (product.name && localImageMap[product.name]) || null;
    const currentSrc = !triedLocalFallback ? imgSrc : canonicalLocalSrc;

    const handleError = () => {
        if (!triedLocalFallback && canonicalLocalSrc && imgSrc !== canonicalLocalSrc) {
            setTriedLocalFallback(true);
        } else {
            setHasError(true);
        }
    };

    return (
        <div className="product-thumb-frame">
            {(!hasError && currentSrc) ? (
                <img
                    src={currentSrc}
                    alt={product.name || 'Product thumbnail'}
                    className="product-thumb-img"
                    onError={handleError}
                />
            ) : (
                <div className="thumb-placeholder">
                    <ImageIcon size={20} className="text-gray-400" />
                </div>
            )}
            {product.badge && (
                <span className="thumb-badge-tag">{product.badge}</span>
            )}
        </div>
    );
}

function ModalImagePreview({ image, formData, getProductImageSrc, onRemove }) {
    const [loadFailed, setLoadFailed] = useState(false);

    useEffect(() => {
        setLoadFailed(false);
    }, [image]);

    const src = getProductImageSrc(image, formData);

    return (
        <div className="image-preview-chip">
            {!loadFailed && src ? (
                <img
                    src={src}
                    alt="Preview"
                    className="img-tiny-preview"
                    onError={() => setLoadFailed(true)}
                />
            ) : (
                <ImageIcon size={16} className="text-gray-400" />
            )}
            <span className="truncate text-xs text-gray-600">{image}</span>
            <button
                type="button"
                onClick={onRemove}
                className="text-red-500 hover:text-red-700"
                title="Remove image"
            >
                <X size={14} />
            </button>
        </div>
    );
}

export default function ProductsModule() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [actionMessage, setActionMessage] = useState('');

    // Add / Edit Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');
    const [formSuccess, setFormSuccess] = useState('');

    // Delete Confirmation Modal State
    const [productToDelete, setProductToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    // File Upload State
    const [uploadingImage, setUploadingImage] = useState(false);
    const [uploadingPdf, setUploadingPdf] = useState(false);
    const imageInputRef = useRef(null);
    const pdfInputRef = useRef(null);

    // Initial Form State - Clean & completely un-filled by default (All placeholders)
    const defaultForm = {
        product_code: '',
        name: '',
        category: '',
        badge: '',
        rating: '',
        reviews_count: '',
        image: '',
        pdf: '',
        price: '',
        mrp: '',
        discount: '',
        theme_bg: 'theme-light-mint',
        description: '',
        is_active: 1,
        // 6 Technical Specifications
        specs: {
            'Capacity': '',
            'Compressor': '',
            'Max. Ambient': '',
            'Total Pipe Length': '',
            'Height Difference': '',
            'COP': ''
        },
        // Custom Specs
        customSpecs: [],
        // Key Highlights - Clean single row with placeholder
        features: ['']
    };

    const [formData, setFormData] = useState(defaultForm);

    // Dynamically derive category pills from database products + standard categories
    const categories = useMemo(() => {
        const base = ['All', 'VRF Systems', 'Cassette AC', 'Split AC', 'Ductable AC', 'Chiller Systems'];
        const fromProducts = products.map(p => p.category).filter(Boolean);
        return Array.from(new Set([...base, ...fromProducts]));
    }, [products]);

    // Datalist suggestions for Category input (allows selecting or typing any new custom category)
    const categorySuggestions = useMemo(() => {
        const base = ['VRF Systems', 'Cassette AC', 'Split AC', 'Ductable AC', 'Chiller Systems', 'Window AC', 'Tower AC', 'Inverter Split AC'];
        const fromProducts = products.map(p => p.category).filter(Boolean);
        return Array.from(new Set([...base, ...fromProducts]));
    }, [products]);

    // 4 Step-by-step Repeating Themes matching website's product palette
    const websiteThemeCycle = [
        'theme-light-mint',   // 1st color (Fresh Light Mint)
        'theme-deep-teal',    // 2nd color (Rich Deep Ocean Teal)
        'theme-pure-white',   // 3rd color (Pure Soft White)
        'theme-emerald-dark'  // 4th color (Luxurious Dark Emerald Teal)
    ];

    const themeOptions = [
        { id: 'theme-light-mint', label: '1st Color: Light Mint (Fresh Light Mint)' },
        { id: 'theme-deep-teal', label: '2nd Color: Deep Teal (Rich Deep Ocean Teal)' },
        { id: 'theme-pure-white', label: '3rd Color: Pure White (Pure Soft White)' },
        { id: 'theme-emerald-dark', label: '4th Color: Emerald Dark (Luxurious Dark Teal)' }
    ];

    // Fetch Products from Backend API
    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get('/products/list');
            if (res.success && Array.isArray(res.data)) {
                setProducts(res.data);
            }
        } catch (err) {
            console.error('Fetch products error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    // Open Modal for Create (Repeatedly cycles through theme backgrounds for each new product)
    const handleOpenCreateModal = () => {
        setEditingProduct(null);
        const nextTheme = websiteThemeCycle[products.length % websiteThemeCycle.length];
        setFormData({
            ...defaultForm,
            theme_bg: nextTheme
        });
        setFormError('');
        setFormSuccess('');
        setIsModalOpen(true);
    };

    // Open Modal for Edit
    const handleOpenEditModal = (product) => {
        setEditingProduct(product);
        setFormError('');
        setFormSuccess('');

        // Parse Specs
        const existingSpecs = product.specs || {};
        const standardKeys = ['Capacity', 'Compressor', 'Max. Ambient', 'Total Pipe Length', 'Height Difference', 'COP'];
        const standardSpecs = {};
        const customSpecs = [];

        standardKeys.forEach(k => {
            standardSpecs[k] = existingSpecs[k] || '';
        });

        Object.entries(existingSpecs).forEach(([k, v]) => {
            if (!standardKeys.includes(k)) {
                customSpecs.push({ key: k, value: v });
            }
        });

        // Parse Features
        const existingFeatures = Array.isArray(product.features) ? product.features : [];

        setFormData({
            product_code: product.product_code || '',
            name: product.name || '',
            category: product.category || '',
            badge: product.badge || '',
            rating: (product.rating !== undefined && product.rating !== null) ? String(product.rating) : '',
            reviews_count: (product.reviews_count !== undefined && product.reviews_count !== null) ? String(product.reviews_count) : '',
            image: product.image || '',
            pdf: product.pdf || '',
            price: product.price ? String(product.price) : '',
            mrp: product.mrp ? String(product.mrp) : '',
            discount: product.discount || '',
            theme_bg: product.theme_bg || 'theme-light-mint',
            description: product.description || '',
            is_active: product.is_active === undefined ? 1 : Number(product.is_active),
            specs: standardSpecs,
            customSpecs: customSpecs,
            features: existingFeatures.length > 0 ? existingFeatures : ['']
        });

        setIsModalOpen(true);
    };

    // Handle Image Upload
    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) || file.size > 5 * 1024 * 1024) {
            setFormError('Choose a JPEG, PNG, WebP, or GIF image no larger than 5 MB.');
            e.target.value = '';
            return;
        }

        setUploadingImage(true);
        setFormError('');
        try {
            const uploadData = new FormData();
            uploadData.append('file', file);
            uploadData.append('type', 'image');

            const res = await api.post('/products/upload-media', uploadData);
            if (res.success && res.data?.url) {
                setFormData(prev => ({ ...prev, image: res.data.url }));
            } else {
                setFormError(res.message || 'Failed to upload image.');
            }
        } catch {
            setFormError('Server error uploading image.');
        } finally {
            setUploadingImage(false);
        }
    };

    // Handle PDF Upload
    const handlePdfUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.type !== 'application/pdf' || file.size > 20 * 1024 * 1024) {
            setFormError('Choose a PDF brochure no larger than 20 MB.');
            e.target.value = '';
            return;
        }

        setUploadingPdf(true);
        setFormError('');
        try {
            const uploadData = new FormData();
            uploadData.append('file', file);
            uploadData.append('type', 'pdf');

            const res = await api.post('/products/upload-media', uploadData);
            if (res.success && res.data?.url) {
                setFormData(prev => ({ ...prev, pdf: res.data.url }));
            } else {
                setFormError(res.message || 'Failed to upload PDF.');
            }
        } catch {
            setFormError('Server error uploading PDF brochure.');
        } finally {
            setUploadingPdf(false);
        }
    };

    // Spec Change Handler
    const handleSpecChange = (key, val) => {
        setFormData(prev => ({
            ...prev,
            specs: {
                ...prev.specs,
                [key]: val
            }
        }));
    };

    // Custom Spec Helpers
    const handleAddCustomSpec = () => {
        setFormData(prev => ({
            ...prev,
            customSpecs: [...prev.customSpecs, { key: '', value: '' }]
        }));
    };

    const handleCustomSpecChange = (index, field, val) => {
        setFormData(prev => {
            const updated = [...prev.customSpecs];
            updated[index][field] = val;
            return { ...prev, customSpecs: updated };
        });
    };

    const handleRemoveCustomSpec = (index) => {
        setFormData(prev => ({
            ...prev,
            customSpecs: prev.customSpecs.filter((_, i) => i !== index)
        }));
    };

    // Features Checklist Helpers
    const handleAddFeature = () => {
        setFormData(prev => ({
            ...prev,
            features: [...prev.features, '']
        }));
    };

    const handleFeatureChange = (index, val) => {
        setFormData(prev => {
            const updated = [...prev.features];
            updated[index] = val;
            return { ...prev, features: updated };
        });
    };

    const handleRemoveFeature = (index) => {
        setFormData(prev => ({
            ...prev,
            features: prev.features.filter((_, i) => i !== index)
        }));
    };

    // Handle form submission; the server requires a product name and category.
    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        setFormSuccess('');
        setSubmitting(true);

        try {
            // Combine standard specs + custom specs
            const combinedSpecs = {};
            Object.entries(formData.specs).forEach(([k, v]) => {
                if (v && v.trim()) {
                    combinedSpecs[k] = v.trim();
                }
            });
            formData.customSpecs.forEach(item => {
                if (item.key && item.key.trim() && item.value && item.value.trim()) {
                    combinedSpecs[item.key.trim()] = item.value.trim();
                }
            });

            // Filter non-empty features
            const cleanFeatures = formData.features.map(f => f.trim()).filter(Boolean);

            const payload = {
                product_code: formData.product_code.trim() || null,
                name: formData.name.trim() || 'Blue Star Commercial AC System',
                category: formData.category.trim() || 'Commercial AC',
                badge: formData.badge.trim() || null,
                rating: formData.rating ? Number(formData.rating) : 4.90,
                reviews_count: formData.reviews_count ? Number(formData.reviews_count) : 50,
                image: formData.image || null,
                pdf: formData.pdf || null,
                price: formData.price ? Number(formData.price) : null,
                mrp: formData.mrp ? Number(formData.mrp) : null,
                discount: formData.discount.trim() || null,
                theme_bg: formData.theme_bg || 'theme-light-mint',
                description: formData.description.trim() || null,
                is_active: Number(formData.is_active),
                specs: combinedSpecs,
                features: cleanFeatures
            };

            let res;
            if (editingProduct) {
                payload.id = editingProduct.id;
                res = await api.post('/products/update', payload);
            } else {
                res = await api.post('/products/create', payload);
            }

            if (res.success) {
                // Instantly notify website in all tabs
                try {
                    localStorage.setItem('prince_ac_products_updated', Date.now().toString());
                    window.dispatchEvent(new Event('products_updated'));
                } catch (e) {
                    // ignore
                }
                setFormSuccess(editingProduct ? 'Product updated successfully!' : 'Product added successfully!');
                setTimeout(() => {
                    setIsModalOpen(false);
                    setFormSuccess('');
                }, 800);
                await fetchProducts();
            } else {
                setFormError(res.message || 'Failed to save product.');
            }
        } catch {
            setFormError('Server error saving product.');
        } finally {
            setSubmitting(false);
        }
    };

    // Handle Genuine Delete
    const handleDeleteProduct = async () => {
        if (!productToDelete || deleting) return;
        setDeleting(true);
        setDeleteError('');
        setActionMessage('');
        try {
            const res = await api.post('/products/delete', { id: productToDelete.id });
            if (res.success) {
                // Instantly notify website in all tabs to remove product from catalog, categories, search
                try {
                    localStorage.setItem('prince_ac_products_updated', Date.now().toString());
                    window.dispatchEvent(new Event('products_updated'));
                } catch (e) {
                    // ignore
                }
                const deletedName = productToDelete.name;
                // Remove immediately from admin list
                setProducts(prev => prev.filter(p => p.id !== productToDelete.id));
                setActionMessage(`Product "${deletedName}" was deleted successfully.`);
                setProductToDelete(null);
                setDeleteError('');
            } else {
                const msg = res.message || 'Unable to delete this product.';
                setDeleteError(msg);
                setActionMessage(msg);
            }
        } catch (error) {
            console.error('Delete product error:', error);
            const msg = error?.response?.data?.message || error?.message || 'Server error while deleting the product.';
            setDeleteError(msg);
            setActionMessage(msg);
        } finally {
            setDeleting(false);
        }
    };

    const handleToggleActive = async (product) => {
        setActionMessage('');
        const nextStatus = Number(product.is_active) === 1 ? 0 : 1;
        try {
            const res = await api.post('/products/update', { id: product.id, is_active: nextStatus });
            if (!res.success) {
                setActionMessage(res.message || 'Unable to change product visibility.');
                return;
            }
            setProducts(prev => prev.map(item => item.id === product.id ? { ...item, is_active: nextStatus } : item));
            try {
                localStorage.setItem('prince_ac_products_updated', Date.now().toString());
                window.dispatchEvent(new Event('products_updated'));
            } catch {
                // Product visibility has already been updated by the API.
            }
            setActionMessage(`${product.name} is now ${nextStatus ? 'visible on' : 'hidden from'} the public website.`);
        } catch (error) {
            console.error('Change product visibility error:', error);
            setActionMessage('Server error while changing product visibility.');
        }
    };

    // Filtered Products
    const filteredProducts = products.filter(p => {
        const matchesCategory = categoryFilter === 'All' || p.category.toLowerCase().includes(categoryFilter.toLowerCase());
        const term = searchTerm.toLowerCase();
        const matchesSearch = !term ||
            p.name.toLowerCase().includes(term) ||
            (p.badge && p.badge.toLowerCase().includes(term)) ||
            p.category.toLowerCase().includes(term);
        return matchesCategory && matchesSearch;
    });

    // Helper to get image source
    const getProductImageSrc = (img, p) => {
        if (!img) {
            if (p && p.name && localImageMap[p.name]) return localImageMap[p.name];
            return null;
        }
        if (typeof img === 'string') {
            if (img.startsWith('http://') || img.startsWith('https://') || img.startsWith('data:') || img.startsWith('blob:')) {
                return img;
            }
            if (p && p.name && localImageMap[p.name] && img.includes('/uploads/products/images/Blue Star')) {
                return localImageMap[p.name];
            }
            return getApiAssetUrl(img);
        }
        return null;
    };

    return (
        <div className="products-module-container">

            {/* MODULE HEADER BAR */}
            <div className="module-header-bar">
                <div>
                    <div className="module-badge">
                        <ShoppingBag size={14} /> PRODUCT CATALOG & CMS
                    </div>
                    <h1 className="module-title">Website Products Catalog</h1>
                    <p className="module-subtitle">
                        Manage commercial & residential Blue Star AC systems connected dynamically to the public website.
                    </p>
                </div>

                <div className="header-actions-group">
                    <button
                        onClick={fetchProducts}
                        className="btn-icon-secondary"
                        title="Refresh Products"
                    >
                        <RefreshCw size={16} className={loading ? 'spin-icon' : ''} />
                    </button>
                    <button
                        className="btn-primary-action"
                        onClick={handleOpenCreateModal}
                    >
                        <Plus size={16} /> Add New Product
                    </button>
                </div>
            </div>

            {/* QUICK STATS CARDS */}
            <div className="products-stats-row">
                <div className="stat-card">
                    <span className="stat-label">TOTAL WEBSITE PRODUCTS</span>
                    <strong className="stat-value">{products.length}</strong>
                    <span className="stat-sub">Live in customer catalog</span>
                </div>
                <div className="stat-card">
                    <span className="stat-label">CATEGORIES ACTIVE</span>
                    <strong className="stat-value">
                        {new Set(products.map(p => p.category)).size}
                    </strong>
                    <span className="stat-sub">VRF, Cassette, Split & Chillers</span>
                </div>
                <div className="stat-card">
                    <span className="stat-label">PDF BROCHURES ATTACHED</span>
                    <strong className="stat-value">
                        {products.filter(p => p.pdf).length}
                    </strong>
                    <span className="stat-sub">Instant downloads enabled</span>
                </div>
                <div className="stat-card">
                    <span className="stat-label">AVERAGE RATING</span>
                    <strong className="stat-value text-amber-500 flex items-center gap-1">
                        ★ 4.94
                    </strong>
                    <span className="stat-sub">Verified customer reviews</span>
                </div>
            </div>

            {/* SEARCH & CATEGORY FILTER BAR */}
            <div className="products-controls-bar">
                <div className="search-input-wrap">
                    <Search size={16} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search products by title, category, or badge..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                    {searchTerm && (
                        <button onClick={() => setSearchTerm('')} className="search-clear-btn">
                            <X size={14} />
                        </button>
                    )}
                </div>

                <div className="category-filter-chips">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            className={`cat-pill ${categoryFilter === cat ? 'active' : ''}`}
                            onClick={() => setCategoryFilter(cat)}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* PRODUCTS LIST TABLE / CARDS */}
            <div className="products-catalog-card">
                <div className="catalog-card-header">
                    <h3>Commercial & Residential Product Showcase ({filteredProducts.length})</h3>
                    <a
                        href="/products"
                        target="_blank"
                        rel="noreferrer"
                        className="btn-view-live-site"
                    >
                        <ExternalLink size={14} /> View Live Website Catalog
                    </a>
                </div>

                {loading ? (
                    <div className="empty-catalog-box">
                        <RefreshCw size={24} className="spin-icon text-teal-600 mb-2" />
                        <span>Loading website products catalog...</span>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="empty-catalog-box">
                        <ShoppingBag size={32} className="text-gray-300 mb-2" />
                        <p className="font-semibold text-gray-700">No products match your search or filter.</p>
                        <button
                            onClick={() => { setSearchTerm(''); setCategoryFilter('All'); }}
                            className="btn-secondary-action mt-2"
                        >
                            Reset Filters
                        </button>
                    </div>
                ) : (
                    <div className="products-table-wrap">
                        {actionMessage && <p role="status" className="module-subtitle">{actionMessage}</p>}
                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>PRODUCT & IMAGE</th>
                                    <th>CATEGORY & BADGE</th>
                                    <th>SPECS & HIGHLIGHTS</th>
                                    <th>RATING</th>
                                    <th>VISIBILITY</th>
                                    <th>PDF CATALOG</th>
                                    <th className="text-right">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.map(p => {
                                    const imgSrc = getProductImageSrc(p.image, p);
                                    const specEntries = Object.entries(p.specs || {});

                                    return (
                                        <tr key={p.id}>
                                            <td className="product-col-main">
                                                <ProductTableThumb product={p} imgSrc={imgSrc} />
                                                <div className="product-info-wrap">
                                                    <span className="product-title font-bold text-gray-900">{p.name}</span>
                                                    <span className="product-code-sub text-gray-500 text-xs">
                                                        ID: #{p.id} {p.product_code ? `• ${p.product_code}` : ''}
                                                    </span>
                                                    {p.description && (
                                                        <p className="product-desc-snippet text-xs text-gray-600 line-clamp-1">
                                                            {p.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </td>

                                            <td>
                                                <span className="category-badge">{p.category}</span>
                                                {p.badge && (
                                                    <span className="tag-badge-soft mt-1 block w-fit">
                                                        <Tag size={10} /> {p.badge}
                                                    </span>
                                                )}
                                            </td>

                                            <td>
                                                <div className="table-specs-summary">
                                                    {specEntries.slice(0, 3).map(([k, v]) => (
                                                        <span key={k} className="table-spec-chip">
                                                            <strong>{k}:</strong> {v}
                                                        </span>
                                                    ))}
                                                    {specEntries.length > 3 && (
                                                        <span className="text-xs text-gray-400 font-semibold">
                                                            +{specEntries.length - 3} more specs
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            <td>
                                                <div className="flex items-center gap-1 font-bold text-sm text-gray-900">
                                                    <Star size={14} fill="#F59E0B" color="#F59E0B" />
                                                    <span>{p.rating || 4.90}</span>
                                                    <span className="text-xs text-gray-500 font-normal">
                                                        ({p.reviews_count || 50})
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleActive(p)}
                                                    className="btn-secondary-action"
                                                    aria-label={`${Number(p.is_active) === 1 ? 'Deactivate' : 'Activate'} ${p.name}`}
                                                >
                                                    {Number(p.is_active) === 1 ? 'Active · Hide' : 'Inactive · Show'}
                                                </button>
                                            </td>

                                            <td>
                                                {p.pdf ? (
                                                    <a
                                                        href={getApiAssetUrl(p.pdf)}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="pdf-link-badge"
                                                    >
                                                        <FileText size={13} /> PDF Attached
                                                    </a>
                                                ) : (
                                                    <span className="text-xs text-gray-400 italic">No PDF</span>
                                                )}
                                            </td>

                                            <td className="text-right">
                                                <div className="action-buttons-cell">
                                                    <a
                                                        href={`/products?category=${encodeURIComponent(p.category)}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="btn-action-icon text-blue-600 hover:bg-blue-50"
                                                        title="Preview on Website"
                                                    >
                                                        <Eye size={15} />
                                                    </a>
                                                    <button
                                                        onClick={() => handleOpenEditModal(p)}
                                                        className="btn-action-icon text-amber-600 hover:bg-amber-50"
                                                        title="Edit Product"
                                                    >
                                                        <Edit size={15} />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setDeleteError('');
                                                            setProductToDelete(p);
                                                        }}
                                                        className="btn-action-icon text-red-600 hover:bg-red-50"
                                                        title="Delete Product"
                                                        aria-label={`Delete ${p.name}`}
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* MODAL: ADD / EDIT PRODUCT */}
            {isModalOpen && (
                <div className="drawer-overlay" onClick={() => setIsModalOpen(false)}>
                    <div className="lead-modal-box modal-product-wide" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">
                                    {editingProduct ? 'EDIT WEBSITE PRODUCT' : 'ADD WEBSITE PRODUCT'}
                                </span>
                                <h2>{editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Commercial Product'}</h2>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Name and category have defaults; other catalogue details are optional.
                                </p>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {formError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {formError}
                            </div>
                        )}

                        {formSuccess && (
                            <div className="modal-success-banner">
                                <CheckCircle2 size={16} /> {formSuccess}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="modal-form">
                            {/* SECTION 1: BASIC DETAILS */}
                            <div className="form-section-box">
                                <h4 className="section-title">
                                    <ShoppingBag size={15} /> Basic Product Details
                                </h4>
                                <div className="form-row-3">
                                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                        <label>PRODUCT NAME</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Blue Star VRF V S Side Discharge VRF System"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="modal-input"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>PRODUCT CODE</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. PRD-101"
                                            value={formData.product_code}
                                            onChange={(e) => setFormData({ ...formData, product_code: e.target.value })}
                                            className="modal-input"
                                        />
                                    </div>
                                </div>

                                <div className="form-row-2">
                                    <div className="form-group">
                                        <label>CATEGORY (TYPE CUSTOM OR SELECT SUGGESTION)</label>
                                        <input
                                            type="text"
                                            list="product-category-datalist"
                                            placeholder="e.g. VRF Systems, Split AC, Window AC..."
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            className="modal-input"
                                        />
                                        <datalist id="product-category-datalist">
                                            {categorySuggestions.map(cat => (
                                                <option key={cat} value={cat} />
                                            ))}
                                        </datalist>
                                    </div>

                                    <div className="form-group">
                                        <label>BADGE / TAG (OVERLAY ON IMAGE)</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. SIDE DISCHARGE VRF"
                                            value={formData.badge}
                                            onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                                            className="modal-input"
                                        />
                                    </div>
                                </div>

                                <div className="form-row-2">
                                    <div className="form-group">
                                        <label>STAR RATING (e.g. 4.95)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="1"
                                            max="5"
                                            placeholder="4.95"
                                            value={formData.rating}
                                            onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                                            className="modal-input"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>VERIFIED REVIEWS COUNT</label>
                                        <input
                                            type="number"
                                            placeholder="72"
                                            value={formData.reviews_count}
                                            onChange={(e) => setFormData({ ...formData, reviews_count: e.target.value })}
                                            className="modal-input"
                                        />
                                    </div>
                                </div>

                                <div className="form-row-2">
                                    <div className="form-group">
                                        <label>THEME BACKGROUND STYLE</label>
                                        <select
                                            value={formData.theme_bg}
                                            onChange={(e) => setFormData({ ...formData, theme_bg: e.target.value })}
                                            className="modal-select"
                                        >
                                            {themeOptions.map(t => (
                                                <option key={t.id} value={t.id}>{t.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>PRICING / DISCOUNT (OPTIONAL)</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. ₹2,15,000 (14% OFF)"
                                            value={formData.discount}
                                            onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                                            className="modal-input"
                                        />
                                    </div>
                                </div>
                                <label className="form-group flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={Number(formData.is_active) === 1}
                                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked ? 1 : 0 })}
                                    />
                                    <span>Show this product on the public website</span>
                                </label>
                            </div>

                            {/* SECTION 2: MEDIA ATTACHMENTS (IMAGE & PDF) */}
                            <div className="form-section-box">
                                <h4 className="section-title">
                                    <ImageIcon size={15} /> Product Image & PDF Brochure
                                </h4>

                                <div className="form-row-2">
                                    {/* PRODUCT IMAGE INPUT */}
                                    <div className="form-group">
                                        <label>PRODUCT IMAGE</label>
                                        <div className="media-upload-area">
                                            <input
                                                type="file"
                                                ref={imageInputRef}
                                                accept=".jpg,.jpeg,.png,.webp,.gif"
                                                onChange={handleImageUpload}
                                                style={{ display: 'none' }}
                                            />
                                            <button
                                                type="button"
                                                className="btn-upload-file"
                                                onClick={() => imageInputRef.current?.click()}
                                                disabled={uploadingImage}
                                            >
                                                <Upload size={14} />
                                                <span>{uploadingImage ? 'Uploading Image...' : 'Upload Image File'}</span>
                                            </button>
                                            <input
                                                type="text"
                                                placeholder="Or paste image URL (e.g. /uploads/products/...)"
                                                value={formData.image}
                                                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                                className="modal-input"
                                                style={{ fontSize: '0.8rem' }}
                                            />
                                        </div>

                                        {formData.image && (
                                            <ModalImagePreview
                                                image={formData.image}
                                                formData={formData}
                                                getProductImageSrc={getProductImageSrc}
                                                onRemove={() => setFormData({ ...formData, image: '' })}
                                            />
                                        )}
                                    </div>

                                    {/* PDF BROCHURE INPUT */}
                                    <div className="form-group">
                                        <label>PDF CATALOG BROCHURE</label>
                                        <div className="media-upload-area">
                                            <input
                                                type="file"
                                                ref={pdfInputRef}
                                                accept=".pdf"
                                                onChange={handlePdfUpload}
                                                style={{ display: 'none' }}
                                            />
                                            <button
                                                type="button"
                                                className="btn-upload-file"
                                                onClick={() => pdfInputRef.current?.click()}
                                                disabled={uploadingPdf}
                                            >
                                                <FileText size={14} />
                                                <span>{uploadingPdf ? 'Uploading PDF...' : 'Upload PDF Brochure'}</span>
                                            </button>
                                            <input
                                                type="text"
                                                placeholder="Or paste PDF URL (e.g. /uploads/products/pdfs/...)"
                                                value={formData.pdf}
                                                onChange={(e) => setFormData({ ...formData, pdf: e.target.value })}
                                                className="modal-input"
                                                style={{ fontSize: '0.8rem' }}
                                            />
                                        </div>

                                        {formData.pdf && (
                                            <div className="pdf-preview-chip">
                                                <FileText size={14} className="text-red-500" />
                                                <span className="truncate text-xs text-gray-700 font-semibold">{formData.pdf}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, pdf: '' })}
                                                    className="text-red-500 hover:text-red-700 ml-auto"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* SECTION 3: DESCRIPTION */}
                            <div className="form-section-box">
                                <h4 className="section-title">
                                    <FileText size={15} /> Product Description
                                </h4>
                                <div className="form-group">
                                    <textarea
                                        rows={3}
                                        placeholder="Sleek and compact inverter VRF system designed for efficient cooling, flexible installation, and reliable performance in residential and commercial spaces."
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="modal-textarea"
                                    />
                                </div>
                            </div>

                            {/* SECTION 4: TECHNICAL SPECIFICATIONS (Image 2 Specifications) */}
                            <div className="form-section-box">
                                <div className="flex justify-between items-center mb-2">
                                    <h4 className="section-title mb-0">
                                        <SlidersHorizontal size={15} /> Technical Specifications
                                    </h4>
                                    <button
                                        type="button"
                                        className="btn-add-item-small"
                                        onClick={handleAddCustomSpec}
                                    >
                                        <Plus size={13} /> + Add Custom Spec
                                    </button>
                                </div>

                                <div className="form-row-3">
                                    <div className="form-group">
                                        <label>CAPACITY</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. 4 HP – 16 HP"
                                            value={formData.specs['Capacity'] || ''}
                                            onChange={(e) => handleSpecChange('Capacity', e.target.value)}
                                            className="modal-input"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>COMPRESSOR</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. DC Inverter Compressor"
                                            value={formData.specs['Compressor'] || ''}
                                            onChange={(e) => handleSpecChange('Compressor', e.target.value)}
                                            className="modal-input"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>MAX. AMBIENT</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Up to 56°C"
                                            value={formData.specs['Max. Ambient'] || ''}
                                            onChange={(e) => handleSpecChange('Max. Ambient', e.target.value)}
                                            className="modal-input"
                                        />
                                    </div>
                                </div>

                                <div className="form-row-3 mt-3">
                                    <div className="form-group">
                                        <label>TOTAL PIPE LENGTH</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Up to 300 m"
                                            value={formData.specs['Total Pipe Length'] || ''}
                                            onChange={(e) => handleSpecChange('Total Pipe Length', e.target.value)}
                                            className="modal-input"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>HEIGHT DIFFERENCE</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Up to 50 m"
                                            value={formData.specs['Height Difference'] || ''}
                                            onChange={(e) => handleSpecChange('Height Difference', e.target.value)}
                                            className="modal-input"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>COP (COEFF. OF PERFORMANCE)</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Up to 3.8"
                                            value={formData.specs['COP'] || ''}
                                            onChange={(e) => handleSpecChange('COP', e.target.value)}
                                            className="modal-input"
                                        />
                                    </div>
                                </div>

                                {/* Custom Specifications List */}
                                {formData.customSpecs.length > 0 && (
                                    <div className="custom-specs-list mt-3">
                                        <span className="text-xs font-bold text-gray-500 uppercase">Additional Custom Specs:</span>
                                        {formData.customSpecs.map((item, idx) => (
                                            <div key={idx} className="custom-spec-row">
                                                <input
                                                    type="text"
                                                    placeholder="Spec Label (e.g. Refrigerant)"
                                                    value={item.key}
                                                    onChange={(e) => handleCustomSpecChange(idx, 'key', e.target.value)}
                                                    className="modal-input flex-1"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Spec Value (e.g. R-32 Eco)"
                                                    value={item.value}
                                                    onChange={(e) => handleCustomSpecChange(idx, 'value', e.target.value)}
                                                    className="modal-input flex-1"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveCustomSpec(idx)}
                                                    className="btn-remove-item"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* SECTION 5: KEY HIGHLIGHTS (Checklist in Image 2) */}
                            <div className="form-section-box">
                                <div className="flex justify-between items-center mb-2">
                                    <h4 className="section-title mb-0">
                                        <CheckCircle2 size={15} /> Key Engineering Highlights
                                    </h4>
                                    <button
                                        type="button"
                                        className="btn-add-item-small"
                                        onClick={handleAddFeature}
                                    >
                                        <Plus size={13} /> + Add Highlight
                                    </button>
                                </div>

                                <div className="features-inputs-list">
                                    {formData.features.map((feat, idx) => (
                                        <div key={idx} className="feature-input-row">
                                            <Check size={16} className="text-teal-600 shrink-0" />
                                            <input
                                                type="text"
                                                placeholder={`Highlight #${idx + 1} (e.g. Compact side-discharge design for space saving)`}
                                                value={feat}
                                                onChange={(e) => handleFeatureChange(idx, e.target.value)}
                                                className="modal-input flex-1"
                                            />
                                            {formData.features.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveFeature(idx)}
                                                    className="btn-remove-item"
                                                >
                                                    <X size={16} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* MODAL ACTIONS */}
                            <div className="modal-actions-row">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="btn-modal-cancel"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="btn-modal-submit"
                                >
                                    {submitting ? 'Saving...' : editingProduct ? 'Save Changes' : '+ Add Product to Website'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* CONFIRM PERMANENT DELETE MODAL */}
            {productToDelete && (
                <div
                    className="drawer-overlay"
                    onClick={() => {
                        if (!deleting) {
                            setProductToDelete(null);
                            setDeleteError('');
                        }
                    }}
                >
                    <div className="lead-modal-box confirm-delete-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge text-red-600 font-bold tracking-wider">CONFIRM DELETION</span>
                                <h2 className="text-xl font-bold text-gray-900 mt-1">Delete Product?</h2>
                            </div>
                            <button
                                className="btn-close-modal"
                                onClick={() => {
                                    if (!deleting) {
                                        setProductToDelete(null);
                                        setDeleteError('');
                                    }
                                }}
                                disabled={deleting}
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="mt-3">
                            <p className="text-sm text-gray-700 leading-normal">
                                Are you sure you want to delete <strong>"{productToDelete.name}"</strong>
                                {productToDelete.product_code ? ` (Code: ${productToDelete.product_code})` : ''}?
                            </p>
                            <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                                This will permanently remove the product from the catalog. If this product has linked historical sales invoices, purchase orders, or inventory records, deletion will be blocked to maintain business records integrity.
                            </p>
                        </div>

                        {deleteError && (
                            <div className="delete-error-alert mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex flex-col gap-2 text-xs text-red-700">
                                <div className="flex items-start gap-2">
                                    <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
                                    <span className="leading-snug">{deleteError}</span>
                                </div>
                                {Number(productToDelete.is_active) === 1 && (
                                    <div className="pt-2 border-t border-red-100 flex items-center justify-between">
                                        <span className="text-gray-600">Want to remove it from customer view?</span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const target = productToDelete;
                                                setProductToDelete(null);
                                                setDeleteError('');
                                                handleToggleActive(target);
                                            }}
                                            className="btn-hide-instead text-blue-600 hover:text-blue-800 font-semibold underline text-xs"
                                        >
                                            Hide from Website Instead
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="modal-actions-row mt-5">
                            <button
                                type="button"
                                onClick={() => {
                                    if (!deleting) {
                                        setProductToDelete(null);
                                        setDeleteError('');
                                    }
                                }}
                                disabled={deleting}
                                className="btn-modal-cancel"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteProduct}
                                disabled={deleting}
                                className="btn-modal-submit bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-lg flex items-center justify-center gap-2"
                            >
                                {deleting ? (
                                    <>
                                        <RefreshCw size={15} className="animate-spin" />
                                        <span>Deleting...</span>
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={15} />
                                        <span>Delete Product</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
