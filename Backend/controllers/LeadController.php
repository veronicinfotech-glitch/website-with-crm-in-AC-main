<?php
/**
 * LeadController — manual lead entry for leads that don't come through
 * the website (Phone Call, WhatsApp, Walk-in, Referral).
 */

require_once __DIR__ . '/../models/Lead.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class LeadController
{
    private const ALLOWED_SOURCES = ['Phone Call', 'WhatsApp', 'Walk-in', 'Referral', 'Other'];

    /**
     * POST /api/leads/manual-create
     * Requires admin/office_staff auth — staff logs leads that came in by phone/WhatsApp/etc.
     */
    public function manualCreate(): void
    {
        $payload = AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['customer_name', 'phone_number', 'source'])
            ->phone($data, 'phone_number')
            ->inList($data, 'source', self::ALLOWED_SOURCES);

        if (isset($data['email_address']) && $data['email_address'] !== '') {
            $validator->email($data, 'email_address');
        }

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $leadModel = new Lead();
        $leadId = $leadModel->create([
            'customer_name' => Validator::clean($data['customer_name']),
            'phone_number'  => Validator::clean($data['phone_number']),
            'email_address' => isset($data['email_address']) ? Validator::clean($data['email_address']) : null,
            'source'        => $data['source'],
            'service_type'  => isset($data['service_type']) ? Validator::clean($data['service_type']) : null,
            'status'        => 'New',
            'assigned_to'   => isset($data['assigned_to']) ? (int)$data['assigned_to'] : null,
            'notes'         => isset($data['notes']) ? Validator::clean($data['notes']) : null,
            'created_by'    => $payload['sub'],
        ]);

        // Trigger persistent notification
        try {
            require_once __DIR__ . '/../models/Notification.php';
            $notifModel = new Notification();
            $notifModel->create([
                'title'        => 'New Lead: ' . Validator::clean($data['customer_name']),
                'message'      => 'Logged via ' . $data['source'] . ' for ' . ($data['service_type'] ?? 'Inquiry'),
                'type'         => 'lead',
                'reference_id' => $leadId,
                'link'         => '/admin/leads'
            ]);
        } catch (Exception $ne) {
            error_log('Failed to create lead notification: ' . $ne->getMessage());
        }

        Response::success('Lead added successfully', ['lead_id' => $leadId], 201);
    }

    /**
     * GET /api/leads/list
     * Requires admin/office_staff auth. Flat list (most recent first).
     */
    public function list(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        require_once __DIR__ . '/../config/db.php';
        $db = Database::getConnection();
        $stmt = $db->query('SELECT * FROM leads ORDER BY created_at DESC LIMIT 100');

        Response::success('Leads retrieved', $stmt->fetchAll());
    }

    /**
     * GET /api/leads/pipeline
     * Requires admin/office_staff auth. Returns leads grouped by pipeline stage
     * — this is what the Kanban-style CRM pipeline view renders directly.
     */
    public function pipeline(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $leadModel = new Lead();
        Response::success('Pipeline retrieved', $leadModel->getPipeline());
    }

    /**
     * POST /api/leads/update-status
     * Body: { lead_id, status }
     * status must be one of: New, Contacted, Follow-up, Quotation Sent, Won, Lost
     */
    public function updateStatus(): void
    {
        $payload = AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['lead_id', 'status'])
            ->inList($data, 'status', ['New', 'Contacted', 'Follow-up', 'Quotation Sent', 'Won', 'Lost']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $leadModel = new Lead();
        $lead = $leadModel->findById((int)$data['lead_id']);

        if (!$lead) {
            Response::notFound('Lead not found');
        }

        $leadModel->updateStatus((int)$data['lead_id'], $data['status'], $payload['sub']);

        Response::success('Lead status updated to "' . $data['status'] . '"');
    }

    /**
     * GET /api/leads/history?lead_id=5
     * Returns the full status-change timeline for a single lead.
     */
    public function history(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $leadId = isset($_GET['lead_id']) ? (int)$_GET['lead_id'] : 0;

        if ($leadId <= 0) {
            Response::error('lead_id query parameter is required', 422);
        }

        $leadModel = new Lead();

        if (!$leadModel->findById($leadId)) {
            Response::notFound('Lead not found');
        }

        Response::success('Lead history retrieved', $leadModel->getHistory($leadId));
    }

    /**
     * POST /api/leads/assign
     * Body: { lead_id, admin_id }
     * Assigns a lead to a staff member / technician (separate from technician
     * visit scheduling — this is just ownership of the lead itself).
     */
    public function assign(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['lead_id', 'admin_id']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $leadModel = new Lead();

        if (!$leadModel->findById((int)$data['lead_id'])) {
            Response::notFound('Lead not found');
        }

        $leadModel->assignTo((int)$data['lead_id'], (int)$data['admin_id']);

        Response::success('Lead assigned successfully');
    }

    /**
     * POST /api/leads/update
     * Updates an existing lead record
     */
    public function update(): void
    {
        $payload = AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $leadId = (int)($data['id'] ?? $data['lead_id'] ?? 0);

        if ($leadId <= 0) {
            Response::error('Lead ID is required', 422);
        }

        $validator = new Validator();
        $validator->required($data, ['customer_name', 'phone_number'])
            ->phone($data, 'phone_number');

        if (!empty($data['email_address'])) {
            $validator->email($data, 'email_address');
        }

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $leadModel = new Lead();
        if (!$leadModel->findById($leadId)) {
            Response::notFound('Lead not found');
        }

        $updateData = [
            'customer_name' => Validator::clean($data['customer_name']),
            'phone_number'  => Validator::clean($data['phone_number']),
            'email_address' => !empty($data['email_address']) ? Validator::clean($data['email_address']) : null,
            'source'        => !empty($data['source']) ? $data['source'] : 'Other',
            'service_type'  => !empty($data['service_type']) ? Validator::clean($data['service_type']) : null,
            'notes'         => array_key_exists('notes', $data) ? Validator::clean($data['notes']) : null,
            'assigned_to'   => !empty($data['assigned_to']) ? (int)$data['assigned_to'] : null,
            'follow_up_due' => !empty($data['follow_up_due']) ? $data['follow_up_due'] : null,
            'status'        => !empty($data['status']) ? $data['status'] : 'New'
        ];

        try {
            $leadModel->update($leadId, $updateData, $payload['sub'] ?? null);
            Response::success('Lead updated successfully', ['lead_id' => $leadId]);
        } catch (Exception $e) {
            error_log('Failed to update lead: ' . $e->getMessage());
            Response::serverError('Failed to update lead');
        }
    }

    /**
     * POST /api/leads/delete
     * Deletes a lead and safely handles related history and visits
     */
    public function delete(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $leadId = (int)($data['id'] ?? $data['lead_id'] ?? 0);

        if ($leadId <= 0) {
            Response::error('Lead ID is required', 422);
        }

        $leadModel = new Lead();
        if (!$leadModel->findById($leadId)) {
            Response::notFound('Lead not found');
        }

        try {
            $leadModel->delete($leadId);
            Response::success('Lead deleted successfully', ['lead_id' => $leadId]);
        } catch (Exception $e) {
            error_log('Failed to delete lead: ' . $e->getMessage());
            Response::serverError('Failed to delete lead: ' . $e->getMessage());
        }
    }
}

