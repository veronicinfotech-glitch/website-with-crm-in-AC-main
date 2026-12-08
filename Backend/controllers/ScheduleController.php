<?php
/**
 * ScheduleController — Today's Schedule + Visit Calendar
 */

require_once __DIR__ . '/../models/Visit.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class ScheduleController
{
    /**
     * GET /api/schedule/today
     * All visits scheduled for today, across all technicians.
     */
    public function today(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff', 'technician']);

        $visitModel = new Visit();
        Response::success("Today's schedule retrieved", $visitModel->getTodaySchedule());
    }

    /**
     * GET /api/schedule/calendar?year=2026&month=8
     * Month-wise visit calendar. Defaults to current month if not specified.
     */
    public function calendar(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff', 'technician']);

        $year = isset($_GET['year']) ? (int)$_GET['year'] : (int)date('Y');
        $month = isset($_GET['month']) ? (int)$_GET['month'] : (int)date('n');

        if ($month < 1 || $month > 12) {
            Response::error('Month must be between 1 and 12', 422);
        }

        $visitModel = new Visit();
        Response::success('Visit calendar retrieved', [
            'year'   => $year,
            'month'  => $month,
            'visits' => $visitModel->getByMonth($year, $month),
        ]);
    }

    /**
     * POST /api/schedule/update-status
     * Body: { visit_id, visit_status }
     * visit_status: scheduled, in_progress, completed, cancelled, rescheduled
     */
    public function updateStatus(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff', 'technician']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['visit_id', 'visit_status'])
            ->inList($data, 'visit_status', ['scheduled', 'in_progress', 'completed', 'cancelled', 'rescheduled']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $visitModel = new Visit();
        $visit = $visitModel->findById((int)$data['visit_id']);

        if (!$visit) {
            Response::notFound('Visit not found');
        }

        $visitModel->updateStatus((int)$data['visit_id'], $data['visit_status']);

        Response::success('Visit status updated to "' . $data['visit_status'] . '"');
    }

    /**
     * POST /api/schedule/update-visit
     * Updates a scheduled visit's technician, date, time, address, and notes.
     */
    public function updateVisit(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $validator = new \Validator();
        $validator->required($data, [
            'visit_id',
            'technician_id',
            'visit_date',
            'visit_time_slot',
        ])->date($data, 'visit_date');

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $visitModel = new Visit();
        $visitId = (int)$data['visit_id'];
        $visit = $visitModel->findById($visitId);

        if (!$visit) {
            Response::notFound('Visit not found');
        }

        require_once __DIR__ . '/../models/Technician.php';
        $technician = (new Technician())->findById((int)$data['technician_id']);
        if (!$technician) {
            Response::notFound('Technician not found');
        }

        $visitDate = $data['visit_date'];
        $visitTimeSlot = Validator::clean($data['visit_time_slot']);
        if ($visitModel->hasConflict((int)$technician['admin_id'], $visitDate, $visitTimeSlot, $visitId)) {
            Response::error('This technician already has a visit scheduled at that date and time slot', 409);
        }

        $visitModel->update($visitId, [
            'technician_id'   => (int)$technician['admin_id'],
            'visit_date'      => $visitDate,
            'visit_time_slot' => $visitTimeSlot,
            'address'         => Validator::clean($data['address'] ?? ''),
            'notes'           => Validator::clean($data['notes'] ?? ''),
        ]);

        Response::success('Visit updated successfully');
    }

    /**
     * POST /api/schedule/delete-visit
     * Body: { visit_id }
     */
    public function deleteVisit(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $validator = new \Validator();
        $validator->required($data, ['visit_id']);

        if ($validator->fails() || (int)($data['visit_id'] ?? 0) <= 0) {
            Response::error($validator->fails() ? $validator->firstError() : 'Valid visit_id is required', 422);
        }

        $visitModel = new Visit();
        $visitId = (int)$data['visit_id'];
        if (!$visitModel->findById($visitId)) {
            Response::notFound('Visit not found');
        }

        if (!$visitModel->delete($visitId)) {
            Response::serverError('Failed to remove visit');
        }

        Response::success('Visit removed successfully');
    }
}
