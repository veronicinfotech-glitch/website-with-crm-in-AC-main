import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import {
    Kanban,
    Plus,
    Search,
    Filter,
    Clock,
    Phone,
    Mail,
    UserCheck,
    Tag,
    X,
    ChevronRight,
    CheckCircle2,
    AlertCircle,
    Calendar,
    FileText,
    History,
    RefreshCw,
    MapPin,
    Edit2,
    Trash2
} from 'lucide-react';
import './LeadsPipeline.css';

const STAGES = [
    'New',
    'Contacted',
    'Follow-up',
    'Quotation Sent',
    'Won',
    'Lost'
];

const SOURCES = ['Phone Call', 'WhatsApp', 'Walk-in', 'Referral', 'Other'];

export default function LeadsPipeline() {
    const [pipelineData, setPipelineData] = useState({
        'New': [],
        'Contacted': [],
        'Follow-up': [],
        'Quotation Sent': [],
        'Won': [],
        'Lost': []
    });
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterOverdueOnly, setFilterOverdueOnly] = useState(false);
    const [staffList, setStaffList] = useState([]);

    // Modals & Drawers state
    const [selectedLead, setSelectedLead] = useState(null);
    const [leadHistory, setLeadHistory] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Form state for Manual Lead Entry
    const [newLeadForm, setNewLeadForm] = useState({
        customer_name: '',
        phone_number: '',
        source: 'Phone Call',
        email_address: '',
        service_type: '',
        notes: '',
        assigned_to: ''
    });
    const [submittingLead, setSubmittingLead] = useState(false);
    const [formError, setFormError] = useState('');

    // Edit Lead Modal State
    const [editingLead, setEditingLead] = useState(null);
    const [editForm, setEditForm] = useState({
        customer_name: '',
        phone_number: '',
        email_address: '',
        source: 'Phone Call',
        service_type: '',
        service_location_address: '',
        status: 'New',
        notes: ''
    });
    const [submittingEdit, setSubmittingEdit] = useState(false);
    const [editError, setEditError] = useState('');

    // Delete Lead State
    const [deletingLead, setDeletingLead] = useState(null);
    const [submittingDelete, setSubmittingDelete] = useState(false);

    const handleOpenEditModal = (lead) => {
        setEditingLead(lead);
        setEditForm({
            customer_name: lead.customer_name || '',
            phone_number: lead.phone_number || '',
            email_address: lead.email_address || '',
            source: lead.source || 'Phone Call',
            service_type: lead.service_type || '',
            service_location_address: lead.service_location_address || '',
            status: lead.status || 'New',
            notes: lead.notes || ''
        });
        setEditError('');
    };

    const handleUpdateLead = async (e) => {
        e.preventDefault();
        setEditError('');
        if (!editForm.customer_name.trim() || !editForm.phone_number.trim()) {
            setEditError('Customer Name and Phone Number are required.');
            return;
        }

        setSubmittingEdit(true);
        try {
            const res = await api.post('/leads/update', {
                id: editingLead.id,
                ...editForm
            });
            if (res.success) {
                setEditingLead(null);
                fetchPipeline();
                if (selectedLead && selectedLead.id === editingLead.id) {
                    setSelectedLead(prev => ({ ...prev, ...editForm }));
                }
                window.dispatchEvent(new CustomEvent('leadStatusChanged'));
            } else {
                setEditError(res.message || 'Failed to update lead');
            }
        } catch (err) {
            setEditError(err.response?.data?.message || err.message || 'Error updating lead');
        } finally {
            setSubmittingEdit(false);
        }
    };

    const handleDeleteLead = async () => {
        if (!deletingLead) return;
        setSubmittingDelete(true);
        try {
            const res = await api.post('/leads/delete', { id: deletingLead.id });
            if (res.success) {
                if (selectedLead && selectedLead.id === deletingLead.id) {
                    setSelectedLead(null);
                }
                setDeletingLead(null);
                fetchPipeline();
                window.dispatchEvent(new CustomEvent('leadStatusChanged'));
            } else {
                alert(res.message || 'Failed to delete lead');
            }
        } catch (err) {
            alert(err.response?.data?.message || err.message || 'Error deleting lead');
        } finally {
            setSubmittingDelete(false);
        }
    };

    // Fetch pipeline data
    const fetchPipeline = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get('/leads/pipeline');
            if (res.success && res.data) {
                // Ensure all 6 stages exist in pipeline state
                const defaultStages = {
                    'New': [],
                    'Contacted': [],
                    'Follow-up': [],
                    'Quotation Sent': [],
                    'Won': [],
                    'Lost': []
                };
                setPipelineData({ ...defaultStages, ...res.data });
            } else {
                // Fallback mock pipeline data for seamless client demo
                setPipelineData({
                    'New': [
                        { id: 101, customer_name: 'Rajesh Sharma', phone_number: '+919876543210', source: 'Website', service_type: 'Split AC Installation', follow_up_due: '2026-07-30T10:00:00', notes: 'Needs 2 units for new office.', assigned_to_name: 'Harshad Patel', created_at: '2026-07-30' },
                        { id: 102, customer_name: 'Sunita Menon', phone_number: '+919822001122', source: 'WhatsApp', service_type: 'Gas Leak & Refill', follow_up_due: '2026-07-29T14:00:00', notes: 'Master bedroom AC stopped cooling.', created_at: '2026-07-29' }
                    ],
                    'Contacted': [
                        { id: 103, customer_name: 'Anil Verma', phone_number: '+919988776655', source: 'Phone Call', service_type: 'Cassette AC Maintenance', follow_up_due: '2026-07-31T11:30:00', notes: 'Called customer, quote requested.', assigned_to_name: 'Office Staff', created_at: '2026-07-28' }
                    ],
                    'Follow-up': [
                        { id: 104, customer_name: 'Ketan Patel', phone_number: '+919712345678', source: 'Walk-in', service_type: 'VRF System Annual Contract', follow_up_due: '2026-07-28T09:00:00', notes: 'Follow up regarding 50 HP VRF quote.', assigned_to_name: 'Harshad Patel', created_at: '2026-07-27' }
                    ],
                    'Quotation Sent': [
                        { id: 105, customer_name: 'Apex Commercial Hub', phone_number: '+919879900112', source: 'Referral', service_type: 'Ductable AC Overhaul', follow_up_due: '2026-08-02T16:00:00', notes: 'Quote ₹1,45,000 sent via email.', created_at: '2026-07-26' }
                    ],
                    'Won': [
                        { id: 106, customer_name: 'Priya Desai', phone_number: '+919426012345', source: 'Website', service_type: 'Tower AC Repair', follow_up_due: null, notes: 'Payment received. Work scheduled.', created_at: '2026-07-25' }
                    ],
                    'Lost': []
                });
            }
        } catch (err) {
            console.error('Fetch pipeline error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch technicians/staff for lead assignment dropdown
    const fetchStaff = useCallback(async () => {
        try {
            const res = await api.get('/technicians/list');
            if (res.success && Array.isArray(res.data)) {
                setStaffList(res.data);
            }
        } catch (err) {
            console.error('Fetch staff error:', err);
        }
    }, []);

    useEffect(() => {
        fetchPipeline();
        fetchStaff();
    }, [fetchPipeline, fetchStaff]);

    // Handle lead stage update
    const handleMoveStage = async (leadId, newStatus) => {
        try {
            const res = await api.post('/leads/update-status', { lead_id: leadId, status: newStatus });
            if (res.success) {
                fetchPipeline();
                if (selectedLead && selectedLead.id === leadId) {
                    setSelectedLead(prev => ({ ...prev, status: newStatus }));
                    fetchLeadHistory(leadId);
                }
            } else {
                // Optimistic UI update for dev demo if backend mock mode
                setPipelineData(prev => {
                    const updated = { ...prev };
                    let targetLead = null;
                    Object.keys(updated).forEach(stage => {
                        const index = updated[stage].findIndex(l => l.id === leadId);
                        if (index !== -1) {
                            [targetLead] = updated[stage].splice(index, 1);
                        }
                    });
                    if (targetLead) {
                        targetLead.status = newStatus;
                        updated[newStatus] = updated[newStatus] || [];
                        updated[newStatus].push(targetLead);
                    }
                    return { ...updated };
                });
                if (selectedLead && selectedLead.id === leadId) {
                    setSelectedLead(prev => ({ ...prev, status: newStatus }));
                }
            }
            window.dispatchEvent(new CustomEvent('leadStatusChanged'));
        } catch (err) {
            console.error('Update status error:', err);
        }
    };

    // Fetch lead history timeline
    const fetchLeadHistory = async (leadId) => {
        setLoadingHistory(true);
        try {
            const res = await api.get(`/leads/history?lead_id=${leadId}`);
            if (res.success && Array.isArray(res.data)) {
                setLeadHistory(res.data);
            } else {
                setLeadHistory([
                    { id: 1, status: 'New', changed_by_name: 'System Auto-Create', changed_at: new Date().toISOString() }
                ]);
            }
        } catch {
            setLeadHistory([
                { id: 1, status: 'New', changed_by_name: 'System Auto-Create', changed_at: new Date().toISOString() }
            ]);
        } finally {
            setLoadingHistory(false);
        }
    };

    const handleSelectLead = (lead) => {
        setSelectedLead(lead);
        fetchLeadHistory(lead.id);
    };

    // Submit Manual Lead Form
    const handleCreateLead = async (e) => {
        e.preventDefault();
        setFormError('');

        if (!newLeadForm.customer_name.trim() || !newLeadForm.phone_number.trim()) {
            setFormError('Customer Name and Phone Number are required.');
            return;
        }

        setSubmittingLead(true);
        try {
            const res = await api.post('/leads/manual-create', newLeadForm);
            if (res.success) {
                setIsAddModalOpen(false);
                setNewLeadForm({
                    customer_name: '',
                    phone_number: '',
                    source: 'Phone Call',
                    email_address: '',
                    service_type: '',
                    notes: '',
                    assigned_to: ''
                });
                fetchPipeline();
            } else {
                // Optimistic creation fallback
                const createdLead = {
                    id: Date.now(),
                    ...newLeadForm,
                    status: 'New',
                    created_at: new Date().toISOString()
                };
                setPipelineData(prev => ({
                    ...prev,
                    'New': [createdLead, ...(prev['New'] || [])]
                }));
                setIsAddModalOpen(false);
                setNewLeadForm({
                    customer_name: '',
                    phone_number: '',
                    source: 'Phone Call',
                    email_address: '',
                    service_type: '',
                    notes: '',
                    assigned_to: ''
                });
            }
            window.dispatchEvent(new CustomEvent('leadStatusChanged'));
        } catch (err) {
            setFormError('Failed to create lead. Please check network connection.');
        } finally {
            setSubmittingLead(false);
        }
    };

    // Helper: Is lead follow-up overdue?
    const isOverdue = (dateStr) => {
        if (!dateStr) return false;
        return new Date(dateStr) < new Date();
    };

    // Source Badge Helper
    const getSourceBadgeClass = (source) => {
        switch (source) {
            case 'Website':
            case 'Website - Contact Form':
                return 'badge-source-website';
            case 'Phone Call':
                return 'badge-source-phone';
            case 'WhatsApp':
                return 'badge-source-whatsapp';
            case 'Walk-in':
                return 'badge-source-walkin';
            case 'Referral':
                return 'badge-source-referral';
            default:
                return 'badge-source-default';
        }
    };

    return (
        <div className="leads-pipeline-container">
            {/* TOP TITLE & CONTROL BAR */}
            <div className="pipeline-header-bar">
                <div>
                    <div className="pipeline-badge">
                        <Kanban size={14} /> CRM SALES PIPELINE
                    </div>
                    <h1 className="pipeline-title">Leads & Inquiries Board</h1>
                    <p className="pipeline-subtitle">
                        Track, assign, and advance potential commercial & residential AC service leads.
                    </p>
                </div>

                <div className="pipeline-header-actions">
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="btn-add-lead-primary"
                    >
                        <Plus size={16} />
                        <span>+ Add Manual Lead</span>
                    </button>
                    <button
                        onClick={fetchPipeline}
                        className="btn-refresh-pipeline"
                        title="Refresh Pipeline"
                    >
                        <RefreshCw size={16} className={loading ? 'spin-icon' : ''} />
                    </button>
                </div>
            </div>

            {/* FILTER & SEARCH BAR */}
            <div className="pipeline-filter-bar">
                <div className="search-input-wrapper">
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search lead by name, phone, or service type..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery('')} className="clear-search-btn">
                            <X size={14} />
                        </button>
                    )}
                </div>

                <div className="filter-controls">
                    <button
                        className={`filter-overdue-btn ${filterOverdueOnly ? 'active' : ''}`}
                        onClick={() => setFilterOverdueOnly(!filterOverdueOnly)}
                    >
                        <Clock size={16} />
                        <span>Show Overdue Only</span>
                    </button>
                </div>
            </div>

            {/* KANBAN BOARD STAGES GRID (6 COLUMNS) */}
            <div className="kanban-board-grid">
                {STAGES.map((stage) => {
                    const rawLeads = pipelineData[stage] || [];
                    const leads = rawLeads.filter(lead => {
                        const matchesSearch =
                            lead.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            lead.phone_number?.includes(searchQuery) ||
                            lead.service_type?.toLowerCase().includes(searchQuery.toLowerCase());
                        const matchesOverdue = !filterOverdueOnly || isOverdue(lead.follow_up_due);
                        return matchesSearch && matchesOverdue;
                    });

                    return (
                        <div key={stage} className={`kanban-column column-stage-${stage.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
                            <div className="column-header">
                                <div className="column-title-wrap">
                                    <span className="column-stage-title">{stage}</span>
                                    <span className="column-lead-count">{leads.length}</span>
                                </div>
                            </div>

                            <div className="column-cards-container">
                                {leads.length === 0 ? (
                                    <div className="empty-column-placeholder">
                                        <span>No leads in {stage}</span>
                                    </div>
                                ) : (
                                    leads.map((lead) => {
                                        const overdue = isOverdue(lead.follow_up_due);
                                        return (
                                            <div
                                                key={lead.id}
                                                className={`lead-card ${overdue ? 'card-overdue' : ''}`}
                                                onClick={() => handleSelectLead(lead)}
                                            >
                                                <div className="lead-card-top">
                                                    <span className={`source-badge ${getSourceBadgeClass(lead.source)}`}>
                                                        {lead.source || 'Website'}
                                                    </span>
                                                    <div className="lead-card-actions" onClick={(e) => e.stopPropagation()}>
                                                        {overdue && (
                                                            <span className="overdue-pill">
                                                                <Clock size={12} /> OVERDUE
                                                            </span>
                                                        )}
                                                        <button
                                                            type="button"
                                                            className="btn-card-action edit"
                                                            title="Edit Lead"
                                                            onClick={() => handleOpenEditModal(lead)}
                                                        >
                                                            <Edit2 size={12} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn-card-action delete"
                                                            title="Delete Lead"
                                                            onClick={() => setDeletingLead(lead)}
                                                        >
                                                            <Trash2 size={12} />
                                                        </button>
                                                    </div>
                                                </div>

                                                <h4 className="lead-customer-name">{lead.customer_name}</h4>

                                                <div className="lead-meta-row">
                                                    <Phone size={13} className="meta-icon" />
                                                    <span>{lead.phone_number}</span>
                                                </div>

                                                {lead.service_location_address && (
                                                    <div className="lead-meta-row text-xs text-gray-600">
                                                        <MapPin size={13} className="meta-icon flex-shrink-0" />
                                                        <span className="truncate">{lead.service_location_address}</span>
                                                    </div>
                                                )}

                                                {lead.service_type && (
                                                    <div className="lead-service-badge">
                                                        <Tag size={12} /> {lead.service_type}
                                                    </div>
                                                )}

                                                {lead.notes && (
                                                    <div className="lead-notes-preview">
                                                        <FileText size={12} className="meta-icon flex-shrink-0" />
                                                        <span>{lead.notes}</span>
                                                    </div>
                                                )}

                                                <div className="lead-card-footer">
                                                    <span className="assigned-staff-label">
                                                        <UserCheck size={12} /> {lead.assigned_to_name || 'Unassigned'}
                                                    </span>

                                                    <select
                                                        className="stage-move-select"
                                                        value={lead.status || stage}
                                                        onClick={(e) => e.stopPropagation()}
                                                        onChange={(e) => {
                                                            e.stopPropagation();
                                                            handleMoveStage(lead.id, e.target.value);
                                                        }}
                                                    >
                                                        {STAGES.map((s) => (
                                                            <option key={s} value={s}>{s}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* LEAD DETAIL DRAWER MODAL */}
            {selectedLead && (
                <div className="drawer-overlay" onClick={() => setSelectedLead(null)}>
                    <div className="lead-drawer" onClick={(e) => e.stopPropagation()}>
                        <div className="drawer-header">
                            <div>
                                <span className={`source-badge ${getSourceBadgeClass(selectedLead.source)}`}>
                                    {selectedLead.source || 'Website'}
                                </span>
                                <h2 className="drawer-title">{selectedLead.customer_name}</h2>
                                <span className="drawer-id-tag">LEAD #{selectedLead.id}</span>
                            </div>
                            <div className="drawer-actions-header">
                                <button
                                    type="button"
                                    className="btn-drawer-action edit"
                                    title="Edit Lead"
                                    onClick={() => handleOpenEditModal(selectedLead)}
                                >
                                    <Edit2 size={13} /> Edit
                                </button>
                                <button
                                    type="button"
                                    className="btn-drawer-action delete"
                                    title="Delete Lead"
                                    onClick={() => setDeletingLead(selectedLead)}
                                >
                                    <Trash2 size={13} /> Delete
                                </button>
                                <button className="btn-close-drawer" onClick={() => setSelectedLead(null)}>
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        <div className="drawer-content">
                            {/* STAGE ADVANCER BAR */}
                            <div className="drawer-section">
                                <label className="drawer-section-label">PIPELINE STAGE</label>
                                <div className="stage-buttons-row">
                                    {STAGES.map((s) => (
                                        <button
                                            key={s}
                                            className={`stage-step-btn ${selectedLead.status === s ? 'active' : ''}`}
                                            onClick={() => handleMoveStage(selectedLead.id, s)}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* CONTACT DETAILS */}
                            <div className="drawer-section">
                                <label className="drawer-section-label">CONTACT INFORMATION</label>
                                <div className="info-grid">
                                    <div className="info-item">
                                        <Phone size={16} className="info-icon text-teal-700" />
                                        <div>
                                            <span className="info-label">Phone Number</span>
                                            <a href={`tel:${selectedLead.phone_number}`} className="info-val-link">
                                                {selectedLead.phone_number}
                                            </a>
                                        </div>
                                    </div>

                                    {selectedLead.email_address && (
                                        <div className="info-item">
                                            <Mail size={16} className="info-icon text-teal-700" />
                                            <div>
                                                <span className="info-label">Email Address</span>
                                                <a href={`mailto:${selectedLead.email_address}`} className="info-val-link">
                                                    {selectedLead.email_address}
                                                </a>
                                            </div>
                                        </div>
                                    )}

                                    {selectedLead.service_location_address && (
                                        <div className="info-item">
                                            <MapPin size={16} className="info-icon text-teal-700" />
                                            <div>
                                                <span className="info-label">Service Location Address</span>
                                                <span className="info-val-text">{selectedLead.service_location_address}</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="info-item">
                                        <Tag size={16} className="info-icon text-teal-700" />
                                        <div>
                                            <span className="info-label">Requested Service</span>
                                            <span className="info-val-text">{selectedLead.service_type || 'General AC Inquiry'}</span>
                                        </div>
                                    </div>

                                    {selectedLead.follow_up_due && (
                                        <div className="info-item">
                                            <Clock size={16} className="info-icon text-teal-700" />
                                            <div>
                                                <span className="info-label">Follow-up Due</span>
                                                <span className="info-val-text">
                                                    {new Date(selectedLead.follow_up_due).toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* NOTES & REQUIREMENTS */}
                            {selectedLead.notes && (
                                <div className="drawer-section">
                                    <label className="drawer-section-label">NOTES / CUSTOMER REQUIREMENTS</label>
                                    <div className="notes-box">
                                        <FileText size={16} className="text-gray-400" />
                                        <p>{selectedLead.notes}</p>
                                    </div>
                                </div>
                            )}

                            {/* STATUS CHANGE TIMELINE HISTORY */}
                            <div className="drawer-section">
                                <label className="drawer-section-label">STATUS CHANGE HISTORY</label>
                                {loadingHistory ? (
                                    <div className="p-4 text-center text-sm text-gray-500">Loading timeline...</div>
                                ) : (
                                    <div className="history-timeline">
                                        {leadHistory.map((item, idx) => (
                                            <div key={item.id || idx} className="timeline-node">
                                                <div className="timeline-dot"></div>
                                                <div className="timeline-content">
                                                    <span className="timeline-status-name">Stage moved to "{item.status}"</span>
                                                    <span className="timeline-meta">
                                                        by {item.changed_by_name || 'Staff'} • {new Date(item.changed_at).toLocaleString()}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* MANUAL CREATE LEAD MODAL */}
            {isAddModalOpen && (
                <div className="drawer-overlay" onClick={() => setIsAddModalOpen(false)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">+ CRM ENTRY</span>
                                <h2>Log New Inbound Lead</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsAddModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {formError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {formError}
                            </div>
                        )}

                        <form onSubmit={handleCreateLead} className="modal-form">
                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>CUSTOMER NAME *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Ramesh Patel"
                                        value={newLeadForm.customer_name}
                                        onChange={(e) => setNewLeadForm({ ...newLeadForm, customer_name: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>PHONE NUMBER *</label>
                                    <input
                                        type="tel"
                                        placeholder="e.g. +91 98765 43210"
                                        value={newLeadForm.phone_number}
                                        onChange={(e) => setNewLeadForm({ ...newLeadForm, phone_number: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>LEAD SOURCE *</label>
                                    <select
                                        value={newLeadForm.source}
                                        onChange={(e) => setNewLeadForm({ ...newLeadForm, source: e.target.value })}
                                        className="modal-select"
                                    >
                                        {SOURCES.map(src => (
                                            <option key={src} value={src}>{src}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>EMAIL ADDRESS (OPTIONAL)</label>
                                    <input
                                        type="email"
                                        placeholder="customer@domain.com"
                                        value={newLeadForm.email_address}
                                        onChange={(e) => setNewLeadForm({ ...newLeadForm, email_address: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>SERVICE / EQUIPMENT NEEDED</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Split AC Installation / VRF Repair"
                                    value={newLeadForm.service_type}
                                    onChange={(e) => setNewLeadForm({ ...newLeadForm, service_type: e.target.value })}
                                    className="modal-input"
                                />
                            </div>

                            <div className="form-group">
                                <label>INQUIRY NOTES & REQUIREMENTS</label>
                                <textarea
                                    rows={3}
                                    placeholder="Enter details from phone conversation or WhatsApp message..."
                                    value={newLeadForm.notes}
                                    onChange={(e) => setNewLeadForm({ ...newLeadForm, notes: e.target.value })}
                                    className="modal-textarea"
                                />
                            </div>

                            <div className="modal-actions-row">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="btn-modal-cancel"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submittingLead}
                                    className="btn-modal-submit"
                                >
                                    {submittingLead ? 'Saving...' : 'Save Inbound Lead'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* EDIT LEAD MODAL */}
            {editingLead && (
                <div className="drawer-overlay" onClick={() => setEditingLead(null)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">EDIT RECORD</span>
                                <h2>Edit Lead #{editingLead.id}</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setEditingLead(null)}>
                                <X size={20} />
                            </button>
                        </div>

                        {editError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {editError}
                            </div>
                        )}

                        <form onSubmit={handleUpdateLead} className="modal-form">
                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>CUSTOMER NAME *</label>
                                    <input
                                        type="text"
                                        value={editForm.customer_name}
                                        onChange={(e) => setEditForm({ ...editForm, customer_name: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>PHONE NUMBER *</label>
                                    <input
                                        type="text"
                                        value={editForm.phone_number}
                                        onChange={(e) => setEditForm({ ...editForm, phone_number: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>EMAIL ADDRESS</label>
                                    <input
                                        type="email"
                                        value={editForm.email_address}
                                        onChange={(e) => setEditForm({ ...editForm, email_address: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>SOURCE</label>
                                    <select
                                        value={editForm.source}
                                        onChange={(e) => setEditForm({ ...editForm, source: e.target.value })}
                                        className="modal-select"
                                    >
                                        {['Phone Call', 'WhatsApp', 'Walk-in', 'Referral', 'Website', 'Other'].map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>SERVICE TYPE / REQUIREMENT</label>
                                    <input
                                        type="text"
                                        value={editForm.service_type}
                                        onChange={(e) => setEditForm({ ...editForm, service_type: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>PIPELINE STAGE</label>
                                    <select
                                        value={editForm.status}
                                        onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                                        className="modal-select"
                                    >
                                        {STAGES.map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>SERVICE LOCATION ADDRESS</label>
                                <input
                                    type="text"
                                    value={editForm.service_location_address}
                                    onChange={(e) => setEditForm({ ...editForm, service_location_address: e.target.value })}
                                    className="modal-input"
                                />
                            </div>

                            <div className="form-group">
                                <label>NOTES / REQUIREMENTS</label>
                                <textarea
                                    rows={3}
                                    value={editForm.notes}
                                    onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                                    className="modal-textarea"
                                />
                            </div>

                            <div className="modal-actions-row">
                                <button
                                    type="button"
                                    onClick={() => setEditingLead(null)}
                                    className="btn-modal-cancel"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submittingEdit}
                                    className="btn-modal-submit"
                                >
                                    {submittingEdit ? 'Saving...' : 'Update Lead'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DELETE LEAD CONFIRMATION MODAL */}
            {deletingLead && (
                <div className="drawer-overlay" onClick={() => setDeletingLead(null)}>
                    <div className="confirm-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="confirm-modal-icon">
                            <Trash2 size={24} />
                        </div>
                        <h3 className="confirm-modal-title">Delete Lead Record</h3>
                        <p className="confirm-modal-text">
                            Are you sure you want to permanently delete lead for{' '}
                            <strong>{deletingLead.customer_name}</strong> (ID #{deletingLead.id})?
                            <br />
                            This action cannot be undone.
                        </p>
                        <div className="confirm-modal-actions">
                            <button
                                type="button"
                                className="btn-modal-cancel"
                                onClick={() => setDeletingLead(null)}
                                disabled={submittingDelete}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="btn-confirm-delete"
                                onClick={handleDeleteLead}
                                disabled={submittingDelete}
                            >
                                {submittingDelete ? 'Deleting...' : 'Confirm Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
