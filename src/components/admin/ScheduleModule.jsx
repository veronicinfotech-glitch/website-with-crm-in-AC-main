import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import {
    Calendar,
    Clock,
    MapPin,
    Phone,
    User,
    CheckCircle2,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    X,
    Filter,
    UserPlus,
    UserCheck,
    Pencil,
    Trash2
} from 'lucide-react';
import './ScheduleModule.css';

export default function ScheduleModule() {
    const [activeTab, setActiveTab] = useState('today'); // 'today' or 'calendar'
    const [todayVisits, setTodayVisits] = useState([]);
    const [loadingToday, setLoadingToday] = useState(true);

    // Calendar state
    const [currentYear, setCurrentYear] = useState(2026);
    const [currentMonth, setCurrentMonth] = useState(8); // 1-indexed (8 = August)
    const [calendarVisits, setCalendarVisits] = useState([]);
    const [loadingCalendar, setLoadingCalendar] = useState(false);
    const [selectedDateVisits, setSelectedDateVisits] = useState(null);
    const [selectedDateStr, setSelectedDateStr] = useState('');
    const [editingVisit, setEditingVisit] = useState(null);
    const [visitToDelete, setVisitToDelete] = useState(null);
    const [deleteVisitError, setDeleteVisitError] = useState('');
    const [deletingVisit, setDeletingVisit] = useState(false);

    // Technicians roster state
    const [technicians, setTechnicians] = useState([]);

    // Dispatch Assignment Modal state (Image 1)
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [assignForm, setAssignForm] = useState({
        technician_id: '',
        booking_id: '',
        lead_id: '',
        visit_date: '',
        visit_time_slot: '09:00 AM - 12:00 PM',
        address: '',
        notes: ''
    });
    const [submittingAssign, setSubmittingAssign] = useState(false);
    const [assignError, setAssignError] = useState('');
    const [assignSuccess, setAssignSuccess] = useState('');

    // Create Technician Account Modal state
    const [isCreateTechModalOpen, setIsCreateTechModalOpen] = useState(false);
    const [createTechForm, setCreateTechForm] = useState({
        full_name: '',
        email_address: '',
        phone_number: '',
        password: '',
        specialization: ''
    });
    const [submittingTech, setSubmittingTech] = useState(false);
    const [techError, setTechError] = useState('');
    const [techSuccess, setTechSuccess] = useState('');

    // Fetch Today's visits
    const fetchTodayVisits = useCallback(async () => {
        setLoadingToday(true);
        try {
            const res = await api.get('/schedule/today');
            if (res.success && Array.isArray(res.data)) {
                setTodayVisits(res.data);
            } else {
                // Mock fallback visits for demo
                setTodayVisits([
                    { id: 1, booking_id: 101, technician_name: 'Rakesh Kumar', technician_phone: '+919876511111', visit_date: new Date().toISOString().split('T')[0], visit_time_slot: '09:00 AM - 12:00 PM', visit_status: 'in_progress', address: '102 Airflow Tower, Main Ring Road, Rajkot', notes: 'Split AC not cooling properly.' },
                    { id: 2, booking_id: 102, technician_name: 'Suresh Patel', technician_phone: '+919876522222', visit_date: new Date().toISOString().split('T')[0], visit_time_slot: '12:00 PM - 04:00 PM', visit_status: 'scheduled', address: '405 Corporate Park, Kalawad Road, Rajkot', notes: 'Routine preventive servicing.' },
                    { id: 3, lead_id: 104, technician_name: 'Amit Sharma', technician_phone: '+919876533333', visit_date: new Date().toISOString().split('T')[0], visit_time_slot: '04:00 PM - 08:00 PM', visit_status: 'scheduled', address: 'Plot 12, GIDC Industrial Estate, Rajkot', notes: 'VRF system site audit for quotation.' }
                ]);
            }
        } catch (err) {
            console.error('Fetch today schedule error:', err);
        } finally {
            setLoadingToday(false);
        }
    }, []);

    // Fetch Month Calendar visits
    const fetchCalendarVisits = useCallback(async (year, month) => {
        setLoadingCalendar(true);
        try {
            const res = await api.get(`/schedule/calendar?year=${year}&month=${month}`);
            if (res.success && res.data && Array.isArray(res.data.visits)) {
                setCalendarVisits(res.data.visits);
            } else {
                // Mock fallback month visits
                setCalendarVisits([
                    { id: 1, visit_date: `${year}-${String(month).padStart(2, '0')}-05`, visit_time_slot: '09:00 AM - 12:00 PM', visit_status: 'completed', technician_name: 'Rakesh Kumar', address: 'Crystal Mall Arcade, Rajkot' },
                    { id: 2, visit_date: `${year}-${String(month).padStart(2, '0')}-12`, visit_time_slot: '12:00 PM - 04:00 PM', visit_status: 'scheduled', technician_name: 'Suresh Patel', address: 'Race Course Ring Road, Rajkot' },
                    { id: 3, visit_date: `${year}-${String(month).padStart(2, '0')}-18`, visit_time_slot: '04:00 PM - 08:00 PM', visit_status: 'rescheduled', technician_name: 'Amit Sharma', address: 'University Road, Rajkot' },
                    { id: 4, visit_date: `${year}-${String(month).padStart(2, '0')}-25`, visit_time_slot: '09:00 AM - 12:00 PM', visit_status: 'scheduled', technician_name: 'Rakesh Kumar', address: 'Yagnik Road, Rajkot' }
                ]);
            }
        } catch (err) {
            console.error('Fetch calendar error:', err);
        } finally {
            setLoadingCalendar(false);
        }
    }, []);

    // Fetch Technicians
    const fetchTechnicians = useCallback(async () => {
        try {
            const res = await api.get('/technicians/list');
            if (res.success && Array.isArray(res.data) && res.data.length > 0) {
                setTechnicians(res.data);
            } else {
                setTechnicians([
                    { technician_id: 1, full_name: 'Test Technician', specialization: 'Split AC & Inverter' },
                    { technician_id: 2, full_name: 'Rakesh Kumar', specialization: 'VRF & Commercial' },
                    { technician_id: 3, full_name: 'Suresh Patel', specialization: 'Split & Cassette' }
                ]);
            }
        } catch {
            setTechnicians([
                { technician_id: 1, full_name: 'Test Technician', specialization: 'Split AC & Inverter' }
            ]);
        }
    }, []);

    useEffect(() => {
        fetchTodayVisits();
        fetchCalendarVisits(currentYear, currentMonth);
        fetchTechnicians();
    }, [fetchTodayVisits, fetchCalendarVisits, fetchTechnicians, currentYear, currentMonth]);

    // Open Dispatch Assignment Modal (Image 1)
    const handleOpenAssignModal = () => {
        setEditingVisit(null);
        setAssignError('');
        setAssignSuccess('');
        const firstTechId = technicians.length > 0 ? (technicians[0].technician_id || technicians[0].id) : '';
        setAssignForm({
            technician_id: firstTechId,
            booking_id: '',
            lead_id: '',
            visit_date: selectedDateStr || new Date().toISOString().split('T')[0],
            visit_time_slot: '09:00 AM - 12:00 PM',
            address: '',
            notes: ''
        });
        setIsAssignModalOpen(true);
    };

    const handleOpenEditVisit = (visit) => {
        const technician = technicians.find(
            (item) => String(item.admin_id) === String(visit.technician_id)
        );

        setEditingVisit(visit);
        setAssignError('');
        setAssignSuccess('');
        setAssignForm({
            technician_id: technician ? String(technician.technician_id) : '',
            booking_id: '',
            lead_id: '',
            visit_date: visit.visit_date,
            visit_time_slot: visit.visit_time_slot || '09:00 AM - 12:00 PM',
            address: visit.address || '',
            notes: visit.notes || ''
        });
        setIsAssignModalOpen(true);
    };

    const refreshSelectedDateVisits = async (date) => {
        const [year, month] = date.split('-').map(Number);
        const res = await api.get(`/schedule/calendar?year=${year}&month=${month}`);
        if (res.success && Array.isArray(res.data?.visits)) {
            setCalendarVisits(res.data.visits);
            setSelectedDateStr(date);
            setSelectedDateVisits(res.data.visits.filter((visit) => visit.visit_date === date));
        }
        return res;
    };

    // Handle Assign Submit (Image 1)
    const handleAssignSubmit = async (e) => {
        e.preventDefault();
        setAssignError('');
        setAssignSuccess('');

        if (!assignForm.technician_id) {
            setAssignError('Please select a technician.');
            return;
        }

        if (!assignForm.visit_date) {
            setAssignError('Visit date is required.');
            return;
        }

        const trimmedBookingId = typeof assignForm.booking_id === 'string' ? assignForm.booking_id.trim() : assignForm.booking_id;
        const trimmedLeadId = typeof assignForm.lead_id === 'string' ? assignForm.lead_id.trim() : assignForm.lead_id;

        let parsedBookingId = null;
        if (trimmedBookingId !== '' && trimmedBookingId !== null && trimmedBookingId !== undefined) {
            const num = Number(trimmedBookingId);
            if (!Number.isInteger(num) || num <= 0) {
                setAssignError('Booking ID must be a valid positive integer.');
                return;
            }
            parsedBookingId = num;
        }

        let parsedLeadId = null;
        if (trimmedLeadId !== '' && trimmedLeadId !== null && trimmedLeadId !== undefined) {
            const num = Number(trimmedLeadId);
            if (!Number.isInteger(num) || num <= 0) {
                setAssignError('Lead ID must be a valid positive integer.');
                return;
            }
            parsedLeadId = num;
        }

        setSubmittingAssign(true);
        try {
            const payload = {
                technician_id: Number(assignForm.technician_id),
                visit_date: assignForm.visit_date,
                visit_time_slot: assignForm.visit_time_slot,
                booking_id: parsedBookingId,
                lead_id: parsedLeadId,
                address: assignForm.address,
                notes: assignForm.notes
            };

            const res = editingVisit
                ? await api.post('/schedule/update-visit', { ...payload, visit_id: editingVisit.id })
                : await api.post('/technicians/assign', payload);
            if (res.success) {
                setAssignSuccess(editingVisit ? 'Visit updated successfully!' : 'Technician assigned and visit scheduled successfully!');
                setTimeout(() => {
                    setIsAssignModalOpen(false);
                    setAssignSuccess('');
                    setEditingVisit(null);
                }, 800);

                const [vYear, vMonth] = assignForm.visit_date.split('-').map(Number);
                if (vYear && vMonth) {
                    setCurrentYear(vYear);
                    setCurrentMonth(vMonth);
                }

                await fetchCalendarVisits(vYear || currentYear, vMonth || currentMonth);
                await fetchTodayVisits();
                await refreshSelectedDateVisits(assignForm.visit_date);
            } else {
                setAssignError(res.message || 'Failed to assign technician.');
            }
        } catch (err) {
            setAssignError(err?.message || 'Server error scheduling technician visit.');
        } finally {
            setSubmittingAssign(false);
        }
    };

    const handleDeleteVisit = async () => {
        if (!visitToDelete) return;

        setDeletingVisit(true);
        setDeleteVisitError('');
        try {
            const res = await api.post('/schedule/delete-visit', { visit_id: visitToDelete.id });
            if (!res.success) {
                setDeleteVisitError(res.message || 'Failed to remove visit.');
                return;
            }

            setVisitToDelete(null);
            await fetchTodayVisits();
            await refreshSelectedDateVisits(selectedDateStr);
        } catch (err) {
            console.error('Remove scheduled visit error:', err);
            setDeleteVisitError('Server error removing the scheduled visit.');
        } finally {
            setDeletingVisit(false);
        }
    };

    // Handle Inline Visit Status Update
    const handleUpdateVisitStatus = async (visitId, newStatus) => {
        try {
            const res = await api.post('/schedule/update-status', { visit_id: visitId, visit_status: newStatus });
            if (res.success) {
                fetchTodayVisits();
                fetchCalendarVisits(currentYear, currentMonth);
            } else {
                // Optimistic UI update
                setTodayVisits(prev => prev.map(v => v.id === visitId ? { ...v, visit_status: newStatus } : v));
                setCalendarVisits(prev => prev.map(v => v.id === visitId ? { ...v, visit_status: newStatus } : v));
            }
        } catch (err) {
            console.error('Update visit status error:', err);
        }
    };

    // Handle Create Technician Submit
    const handleCreateTechSubmit = async (e) => {
        e.preventDefault();
        setTechError('');
        setTechSuccess('');

        if (!createTechForm.full_name.trim() || !createTechForm.email_address.trim() || !createTechForm.password.trim()) {
            setTechError('Full Name, Email Address, and Initial Password are required.');
            return;
        }

        setSubmittingTech(true);
        try {
            const res = await api.post('/technicians/create', createTechForm);
            if (res.success) {
                setTechSuccess('Technician account created successfully!');
                setTimeout(() => {
                    setIsCreateTechModalOpen(false);
                    setTechSuccess('');
                    setCreateTechForm({
                        full_name: '',
                        email_address: '',
                        phone_number: '',
                        password: '',
                        specialization: ''
                    });
                }, 1000);
                fetchCalendarVisits(currentYear, currentMonth);
                fetchTodayVisits();
            } else {
                setTechError(res.message || 'Failed to create technician account.');
            }
        } catch (err) {
            setTechError('Server error creating technician account.');
        } finally {
            setSubmittingTech(false);
        }
    };

    // Month Navigation Helpers
    const handlePrevMonth = () => {
        if (currentMonth === 1) {
            setCurrentMonth(12);
            setCurrentYear(prev => prev - 1);
        } else {
            setCurrentMonth(prev => prev - 1);
        }
    };

    const handleNextMonth = () => {
        if (currentMonth === 12) {
            setCurrentMonth(1);
            setCurrentYear(prev => prev + 1);
        } else {
            setCurrentMonth(prev => prev + 1);
        }
    };

    // Calendar Grid Generator
    const getDaysInMonth = (year, month) => {
        return new Date(year, month, 0).getDate();
    };

    const getFirstDayOfWeek = (year, month) => {
        return new Date(year, month - 1, 1).getDay(); // 0 = Sunday
    };

    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDayOfWeek = getFirstDayOfWeek(currentYear, currentMonth);
    const monthName = new Date(currentYear, currentMonth - 1).toLocaleString('default', { month: 'long' });

    // Handle Clicking a Calendar Day Cell
    const handleDayClick = (dayNum) => {
        const formattedDay = String(dayNum).padStart(2, '0');
        const formattedMonth = String(currentMonth).padStart(2, '0');
        const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;

        const visitsForDay = calendarVisits.filter(v => v.visit_date === dateStr);
        setSelectedDateStr(dateStr);
        setSelectedDateVisits(visitsForDay);
    };

    const getStatusPillClass = (status) => {
        switch (status) {
            case 'scheduled': return 'status-badge-blue';
            case 'in_progress': return 'status-badge-amber';
            case 'completed': return 'status-badge-green';
            case 'cancelled': return 'status-badge-red';
            case 'rescheduled': return 'status-badge-purple';
            default: return 'status-badge-gray';
        }
    };

    return (
        <div className="schedule-module-container">
            {/* MODULE HEADER */}
            <div className="module-header-bar">
                <div>
                    <div className="module-badge">
                        <Calendar size={14} /> FIELD DISPATCH & SCHEDULE
                    </div>
                    <h1 className="module-title">Technician Visit Schedule</h1>
                    <p className="module-subtitle">
                        Manage today's active technician dispatches and navigate the monthly visit calendar.
                    </p>
                </div>

                <div className="tab-switch-group">
                    <button
                        className={`tab-switch-btn ${activeTab === 'today' ? 'active' : ''}`}
                        onClick={() => setActiveTab('today')}
                    >
                        <Clock size={16} /> Today's Schedule ({todayVisits.length})
                    </button>
                    <button
                        className={`tab-switch-btn ${activeTab === 'calendar' ? 'active' : ''}`}
                        onClick={() => setActiveTab('calendar')}
                    >
                        <Calendar size={16} /> Visit Calendar ({monthName} {currentYear})
                    </button>
                </div>
            </div>

            {/* TAB 1: TODAY'S SCHEDULE VIEW */}
            {activeTab === 'today' && (
                <div className="schedule-view-card">
                    <div className="card-header-row">
                        <h3>Today's On-Site Dispatches ({new Date().toLocaleDateString()})</h3>
                        <button onClick={fetchTodayVisits} className="btn-icon-secondary" title="Refresh">
                            <RefreshCw size={16} className={loadingToday ? 'spin-icon' : ''} />
                        </button>
                    </div>

                    {todayVisits.length === 0 ? (
                        <div className="empty-schedule-box">
                            <Calendar size={32} className="text-gray-300 mb-2" />
                            <span>No visits scheduled for today yet.</span>
                        </div>
                    ) : (
                        <div className="today-visits-timeline">
                            {todayVisits.map((visit) => (
                                <div key={visit.id} className="visit-timeline-item">
                                    <div className="time-slot-badge">
                                        <Clock size={14} />
                                        <span>{visit.visit_time_slot}</span>
                                    </div>

                                    <div className="visit-main-content">
                                        <div className="visit-top-info">
                                            <div className="tech-info-chip">
                                                <User size={14} className="text-blue-600" />
                                                <span className="tech-name font-bold">{visit.technician_name || 'Assigned Technician'}</span>
                                                {visit.technician_phone && (
                                                    <a href={`tel:${visit.technician_phone}`} className="phone-chip">
                                                        <Phone size={12} /> {visit.technician_phone}
                                                    </a>
                                                )}
                                            </div>

                                            <div className="status-selector-wrap">
                                                <span className="status-label-micro">STATUS:</span>
                                                <select
                                                    value={visit.visit_status}
                                                    onChange={(e) => handleUpdateVisitStatus(visit.id, e.target.value)}
                                                    className={`visit-status-select ${getStatusPillClass(visit.visit_status)}`}
                                                >
                                                    <option value="scheduled">Scheduled</option>
                                                    <option value="in_progress">In Progress</option>
                                                    <option value="completed">Completed</option>
                                                    <option value="cancelled">Cancelled</option>
                                                    <option value="rescheduled">Rescheduled</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="visit-address-row">
                                            <MapPin size={15} className="text-red-500 shrink-0 mt-0.5" />
                                            <span>{visit.address || 'Service Location Address'}</span>
                                        </div>

                                        {visit.notes && (
                                            <div className="visit-notes-box">
                                                <span>Note: {visit.notes}</span>
                                            </div>
                                        )}

                                        <div className="schedule-visit-actions" style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                type="button"
                                                className="schedule-visit-action edit"
                                                onClick={() => handleOpenEditVisit(visit)}
                                                aria-label={`Edit visit for ${visit.technician_name}`}
                                            >
                                                <Pencil size={14} /> Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="schedule-visit-action remove"
                                                onClick={() => {
                                                    setDeleteVisitError('');
                                                    setVisitToDelete(visit);
                                                }}
                                                aria-label={`Remove visit for ${visit.technician_name}`}
                                            >
                                                <Trash2 size={14} /> Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 2: MONTH VISIT CALENDAR VIEW */}
            {activeTab === 'calendar' && (
                <div className="calendar-view-card">
                    {/* MONTH NAV CONTROL BAR */}
                    <div className="calendar-nav-bar">
                        <div className="calendar-month-title">
                            <h2>{monthName} {currentYear}</h2>
                        </div>

                        <div className="month-nav-buttons">
                            <button onClick={handlePrevMonth} className="btn-month-nav">
                                <ChevronLeft size={18} /> Prev
                            </button>
                            <button onClick={() => { setCurrentYear(2026); setCurrentMonth(8); }} className="btn-month-today">
                                Today (Aug 2026)
                            </button>
                            <button onClick={handleNextMonth} className="btn-month-nav">
                                Next <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>

                    {/* DAY NAMES HEADER */}
                    <div className="calendar-grid-header">
                        <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
                    </div>

                    {/* MONTH DAYS GRID */}
                    <div className="calendar-days-grid">
                        {/* Empty padding cells for first week */}
                        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                            <div key={`empty-${i}`} className="calendar-day-cell cell-empty"></div>
                        ))}

                        {/* Month Days */}
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const dayNum = i + 1;
                            const formattedDay = String(dayNum).padStart(2, '0');
                            const formattedMonth = String(currentMonth).padStart(2, '0');
                            const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;

                            const dayVisits = calendarVisits.filter(v => v.visit_date === dateStr);
                            const isTodayCell = dayNum === 30 && currentMonth === 7 && currentYear === 2026;

                            return (
                                <div
                                    key={dayNum}
                                    className={`calendar-day-cell ${dayVisits.length > 0 ? 'has-visits' : ''} ${isTodayCell ? 'cell-today' : ''}`}
                                    onClick={() => handleDayClick(dayNum)}
                                >
                                    <span className="day-number-label">{dayNum}</span>

                                    {dayVisits.length > 0 && (
                                        <div className="day-visits-badges">
                                            {dayVisits.slice(0, 2).map(v => (
                                                <span key={v.id} className={`mini-visit-badge ${getStatusPillClass(v.visit_status)}`}>
                                                    {v.visit_time_slot ? v.visit_time_slot.split(' - ')[0] : 'Visit'}
                                                </span>
                                            ))}
                                            {dayVisits.length > 2 && (
                                                <span className="more-visits-count">+{dayVisits.length - 2} more</span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* SELECTED DAY VISITS MODAL (Image 2) */}
            {selectedDateVisits && (
                <div className="drawer-overlay" onClick={() => setSelectedDateVisits(null)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">DATE SCHEDULE</span>
                                <h2>Visits for {selectedDateStr}</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setSelectedDateVisits(null)}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="day-visits-list">
                            {selectedDateVisits.length === 0 ? (
                                <div className="text-center py-6 flex flex-col items-center gap-3">
                                    <p className="text-gray-500 mb-1">No technician visits scheduled for this date.</p>
                                    <button
                                        type="button"
                                        className="btn-modal-submit inline-flex items-center gap-2"
                                        onClick={handleOpenAssignModal}
                                    >
                                        <UserCheck size={16} /> Confirm Dispatch Assignment
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-3">
                                    {selectedDateVisits.map(visit => (
                                        <div key={visit.id} className="selected-day-visit-card">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="font-bold text-sm text-blue-600 flex items-center gap-1">
                                                    <Clock size={13} /> {visit.visit_time_slot}
                                                </span>
                                                <span className={`status-badge-micro ${getStatusPillClass(visit.visit_status)}`}>
                                                    {visit.visit_status}
                                                </span>
                                            </div>
                                            <div className="font-bold text-gray-900">{visit.technician_name}</div>
                                            <div className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                                                <MapPin size={12} /> {visit.address || 'No address specified'}
                                            </div>
                                            {visit.notes && (
                                                <div className="text-xs text-gray-500 mt-1 italic">
                                                    Note: {visit.notes}
                                                </div>
                                            )}
                                            <div className="schedule-visit-actions">
                                                <button
                                                    type="button"
                                                    className="schedule-visit-action edit"
                                                    onClick={() => handleOpenEditVisit(visit)}
                                                    aria-label={`Edit visit for ${visit.technician_name}`}
                                                >
                                                    <Pencil size={14} /> Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    className="schedule-visit-action remove"
                                                    onClick={() => {
                                                        setDeleteVisitError('');
                                                        setVisitToDelete(visit);
                                                    }}
                                                    aria-label={`Remove visit for ${visit.technician_name}`}
                                                >
                                                    <Trash2 size={14} /> Remove
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    <div style={{ marginTop: '0.75rem', paddingTop: '1rem', borderTop: '1px solid #CACAC7', display: 'flex', justifyContent: 'center' }}>
                                        <button
                                            type="button"
                                            className="btn-modal-submit inline-flex items-center gap-2"
                                            onClick={handleOpenAssignModal}
                                        >
                                            <UserCheck size={16} /> Confirm Dispatch Assignment
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: DISPATCH ASSIGNMENT (Image 1) */}
            {isAssignModalOpen && (
                <div className="drawer-overlay" style={{ zIndex: 1050 }} onClick={() => setIsAssignModalOpen(false)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">{editingVisit ? 'EDIT SCHEDULED VISIT' : 'DISPATCH ASSIGNMENT'}</span>
                                <h2>
                                    {editingVisit ? 'Edit scheduled visit' : `Assign ${(technicians.find(t => String(t.technician_id || t.id) === String(assignForm.technician_id))?.full_name || 'technician').toUpperCase()}`}
                                </h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => { setIsAssignModalOpen(false); setEditingVisit(null); }}>
                                <X size={20} />
                            </button>
                        </div>

                        {assignError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {assignError}
                            </div>
                        )}

                        {assignSuccess && (
                            <div className="modal-success-banner" style={{ backgroundColor: '#DCFCE7', color: '#166534', border: '1px solid #86EFAC', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', fontWeight: 600 }}>
                                <CheckCircle2 size={16} /> {assignSuccess}
                            </div>
                        )}

                        <form onSubmit={handleAssignSubmit} className="modal-form">
                            <div className="form-group">
                                <label>SELECT TECHNICIAN *</label>
                                <select
                                    value={assignForm.technician_id}
                                    onChange={(e) => setAssignForm({ ...assignForm, technician_id: e.target.value })}
                                    required
                                    className="modal-select"
                                >
                                    {technicians.map(tech => (
                                        <option key={tech.technician_id || tech.id} value={tech.technician_id || tech.id}>
                                            {tech.full_name} ({tech.specialization || 'AC Technician'}{tech.phone_number ? ` - ${tech.phone_number}` : ''})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {!editingVisit && <div className="form-row-2">
                                <div className="form-group">
                                    <label>BOOKING ID (ATTACH TO BOOKING)</label>
                                    <input
                                        type="number"
                                        placeholder="e.g. 2"
                                        value={assignForm.booking_id}
                                        onChange={(e) => setAssignForm({ ...assignForm, booking_id: e.target.value, lead_id: '' })}
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>OR LEAD ID (ATTACH TO LEAD)</label>
                                    <input
                                        type="number"
                                        placeholder="e.g. 5"
                                        value={assignForm.lead_id}
                                        onChange={(e) => setAssignForm({ ...assignForm, lead_id: e.target.value, booking_id: '' })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>}

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>VISIT DATE *</label>
                                    <input
                                        type="date"
                                        value={assignForm.visit_date}
                                        onChange={(e) => setAssignForm({ ...assignForm, visit_date: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>TIME SLOT *</label>
                                    <select
                                        value={assignForm.visit_time_slot}
                                        onChange={(e) => setAssignForm({ ...assignForm, visit_time_slot: e.target.value })}
                                        className="modal-select"
                                    >
                                        <option value="09:00 AM - 12:00 PM">09:00 AM - 12:00 PM</option>
                                        <option value="12:00 PM - 04:00 PM">12:00 PM - 04:00 PM</option>
                                        <option value="04:00 PM - 08:00 PM">04:00 PM - 08:00 PM</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>{editingVisit ? 'SERVICE ADDRESS' : 'SERVICE ADDRESS (AUTO-FILLED IF BOOKING ID GIVEN)'}</label>
                                <input
                                    type="text"
                                    placeholder="Enter visit address if assigning lead manually"
                                    value={assignForm.address}
                                    onChange={(e) => setAssignForm({ ...assignForm, address: e.target.value })}
                                    className="modal-input"
                                />
                            </div>

                            <div className="form-group">
                                <label>DISPATCH INSTRUCTIONS & NOTES</label>
                                <textarea
                                    rows={2}
                                    placeholder="Instructions for technician visit..."
                                    value={assignForm.notes}
                                    onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })}
                                    className="modal-textarea"
                                    style={{ width: '100%', padding: '0.65rem 0.85rem', border: '1px solid #CACAC7', borderRadius: '0.5rem', fontSize: '0.9rem', outline: 'none', resize: 'vertical' }}
                                />
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => { setIsAssignModalOpen(false); setEditingVisit(null); }} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingAssign} className="btn-modal-submit">
                                    {submittingAssign
                                        ? (editingVisit ? 'Saving...' : 'Assigning...')
                                        : (editingVisit ? 'Save changes' : 'Confirm Dispatch Assignment')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {visitToDelete && (
                <div className="drawer-overlay" style={{ zIndex: 1100 }} onClick={() => setVisitToDelete(null)}>
                    <div className="lead-modal-box schedule-delete-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-visit-title" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">REMOVE FROM SCHEDULE</span>
                                <h2 id="delete-visit-title">Remove this visit?</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setVisitToDelete(null)} aria-label="Close remove visit dialog">
                                <X size={20} />
                            </button>
                        </div>
                        <p className="schedule-delete-description">
                            This permanently removes the {visitToDelete.visit_time_slot} visit assigned to {visitToDelete.technician_name} from {visitToDelete.visit_date}.
                        </p>
                        {deleteVisitError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {deleteVisitError}
                            </div>
                        )}
                        <div className="modal-actions-row">
                            <button type="button" onClick={() => setVisitToDelete(null)} className="btn-modal-cancel" disabled={deletingVisit}>
                                Keep visit
                            </button>
                            <button type="button" onClick={handleDeleteVisit} className="btn-modal-danger" disabled={deletingVisit}>
                                <Trash2 size={15} /> {deletingVisit ? 'Removing...' : 'Remove visit'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: CREATE TECHNICIAN ACCOUNT */}
            {isCreateTechModalOpen && (
                <div className="drawer-overlay" onClick={() => setIsCreateTechModalOpen(false)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">+ TECHNICIAN REGISTRATION</span>
                                <h2>Create Technician Account</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsCreateTechModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {techError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {techError}
                            </div>
                        )}

                        {techSuccess && (
                            <div className="modal-success-banner" style={{ backgroundColor: '#DCFCE7', color: '#166534', border: '1px solid #86EFAC', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', fontWeight: 600 }}>
                                <CheckCircle2 size={16} /> {techSuccess}
                            </div>
                        )}

                        <form onSubmit={handleCreateTechSubmit} className="modal-form">
                            <div className="form-group">
                                <label>FULL NAME *</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Rakesh Kumar"
                                    value={createTechForm.full_name}
                                    onChange={(e) => setCreateTechForm({ ...createTechForm, full_name: e.target.value })}
                                    required
                                    className="modal-input"
                                />
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>EMAIL ADDRESS *</label>
                                    <input
                                        type="email"
                                        placeholder="rakesh@princeac.com"
                                        value={createTechForm.email_address}
                                        onChange={(e) => setCreateTechForm({ ...createTechForm, email_address: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>PHONE NUMBER</label>
                                    <input
                                        type="tel"
                                        placeholder="+91 98765 11111"
                                        value={createTechForm.phone_number}
                                        onChange={(e) => setCreateTechForm({ ...createTechForm, phone_number: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>INITIAL PASSWORD *</label>
                                    <input
                                        type="password"
                                        placeholder="••••••••"
                                        value={createTechForm.password}
                                        onChange={(e) => setCreateTechForm({ ...createTechForm, password: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>SPECIALIZATION</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Split AC, Cassette, Inverter PCB"
                                        value={createTechForm.specialization}
                                        onChange={(e) => setCreateTechForm({ ...createTechForm, specialization: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => setIsCreateTechModalOpen(false)} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingTech} className="btn-modal-submit">
                                    {submittingTech ? 'Creating...' : 'Create Technician Account'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
