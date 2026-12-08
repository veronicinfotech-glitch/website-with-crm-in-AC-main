<?php
/**
 * BookingController — handles the "Express Booking Details" form
 * and instantly creates a matching CRM lead.
 */

require_once __DIR__ . '/../models/Booking.php';
require_once __DIR__ . '/../models/Service.php';
require_once __DIR__ . '/../models/Lead.php';
require_once __DIR__ . '/../models/Notification.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class BookingController
{
    /**
     * POST /api/booking/create
     * Requires customer auth (Bearer token). If logged in, pre-fills user_id.
     */
    public function create(): void
    {
        // Auth-gate: must be a logged-in customer (matches "Book Service" flow)
        $payload = AuthMiddleware::requireCustomer();

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, [
                'full_name', 'email_address', 'phone_number', 'service_location_address',
                'dispatch_mode', 'preferred_time_slot', 'select_date', 'select_time_slot',
            ])
            ->email($data, 'email_address')
            ->phone($data, 'phone_number')
            ->date($data, 'select_date')
            ->inList($data, 'dispatch_mode', ['standard_onsite_visit', 'emergency_dispatch_24_7'])
            ->inList($data, 'preferred_time_slot', ['morning_9_12', 'afternoon_12_4', 'evening_4_8']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        if (empty($data['services_interested']) || !is_array($data['services_interested'])) {
            Response::error('Please select at least one service', 422);
        }

        // Validate the service IDs actually exist and are active
        $serviceModel = new Service();
        $requestedServiceIds = array_map('intval', $data['services_interested']);
        $validServiceIds = $serviceModel->validateIds($requestedServiceIds);

        if (empty($validServiceIds)) {
            Response::error('None of the selected services are valid', 422);
        }

        // ---- Create the booking ----
        $bookingModel = new Booking();
        $bookingId = $bookingModel->create([
            'user_id'                  => $payload['sub'] ?? null,
            'full_name'                => Validator::clean($data['full_name']),
            'email_address'            => Validator::clean($data['email_address']),
            'phone_number'             => Validator::clean($data['phone_number']),
            'service_location_address' => Validator::clean($data['service_location_address']),
            'dispatch_mode'            => $data['dispatch_mode'],
            'preferred_time_slot'      => $data['preferred_time_slot'],
            'select_date'              => $data['select_date'],
            'select_time_slot'         => Validator::clean($data['select_time_slot']),
            'message_requirements'     => isset($data['message_requirements']) ? Validator::clean($data['message_requirements']) : null,
        ], $validServiceIds);

        // ---- INSTANT CRM lead creation (the "wow moment") ----
        $serviceNames = $serviceModel->getNamesByIds($validServiceIds);

        // Emergency dispatch bookings are more urgent -> shorter follow-up window
        $followUpDue = $data['dispatch_mode'] === 'emergency_dispatch_24_7'
            ? date('Y-m-d H:i:s', strtotime('+2 hours'))
            : date('Y-m-d H:i:s', strtotime('+1 day'));

        $leadModel = new Lead();
        $leadId = $leadModel->create([
            'booking_id'    => $bookingId,
            'customer_name' => Validator::clean($data['full_name']),
            'phone_number'  => Validator::clean($data['phone_number']),
            'email_address' => Validator::clean($data['email_address']),
            'source'        => 'Website',
            'service_type'  => $serviceNames,
            'status'        => 'New',
            'follow_up_due' => $followUpDue,
            'notes'         => isset($data['message_requirements']) ? Validator::clean($data['message_requirements']) : null,
        ]);

        // Trigger persistent notification for admin/CRM
        try {
            $notifModel = new Notification();
            $notifModel->create([
                'title'        => 'New Booking from ' . Validator::clean($data['full_name']),
                'message'      => 'Booking #' . $bookingId . ' (' . $serviceNames . ') scheduled for ' . $data['select_date'],
                'type'         => 'booking',
                'reference_id' => $bookingId,
                'link'         => '/admin/leads'
            ]);
        } catch (Exception $ne) {
            error_log('Failed to create booking notification: ' . $ne->getMessage());
        }

        Response::success('Booking confirmed! A technician will be dispatched shortly.', [
            'booking_id' => $bookingId,
            'lead_id'    => $leadId,
        ], 201);
    }

    /**
     * GET /api/booking/my-bookings
     * Returns the logged-in customer's own booking history.
     */
    public function myBookings(): void
    {
        $payload = AuthMiddleware::requireCustomer();
        $bookingModel = new Booking();

        // Simple direct query here since it's a straightforward "my data" list
        require_once __DIR__ . '/../config/db.php';
        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT * FROM bookings WHERE user_id = :user_id ORDER BY created_at DESC');
        $stmt->execute(['user_id' => $payload['sub']]);

        Response::success('Bookings retrieved', $stmt->fetchAll());
    }

    /**
     * GET /api/booking/list-all
     * Admin/office staff: list all bookings
     */
    public function listAll(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);
        $bookingModel = new Booking();
        Response::success('All bookings retrieved', $bookingModel->listAll());
    }

    /**
     * POST /api/booking/update
     * Admin/office staff: update booking
     */
    public function update(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $id = (int)($data['id'] ?? $data['booking_id'] ?? 0);

        if ($id <= 0) {
            Response::error('Booking ID is required', 422);
        }

        $bookingModel = new Booking();
        if (!$bookingModel->findById($id)) {
            Response::notFound('Booking not found');
        }

        try {
            $bookingModel->update($id, [
                'full_name'                => !empty($data['full_name']) ? Validator::clean($data['full_name']) : null,
                'email_address'            => !empty($data['email_address']) ? Validator::clean($data['email_address']) : null,
                'phone_number'             => !empty($data['phone_number']) ? Validator::clean($data['phone_number']) : null,
                'service_location_address' => !empty($data['service_location_address']) ? Validator::clean($data['service_location_address']) : null,
                'select_date'              => $data['select_date'] ?? null,
                'select_time_slot'         => $data['select_time_slot'] ?? null,
                'booking_status'           => $data['booking_status'] ?? null,
            ]);

            Response::success('Booking updated successfully', ['booking_id' => $id]);
        } catch (Exception $e) {
            error_log('Failed to update booking: ' . $e->getMessage());
            Response::serverError('Failed to update booking');
        }
    }

    /**
     * POST /api/booking/delete
     * Admin/office staff: delete booking
     */
    public function delete(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $id = (int)($data['id'] ?? $data['booking_id'] ?? 0);

        if ($id <= 0) {
            Response::error('Booking ID is required', 422);
        }

        $bookingModel = new Booking();
        if (!$bookingModel->findById($id)) {
            Response::notFound('Booking not found');
        }

        try {
            $bookingModel->delete($id);
            Response::success('Booking deleted successfully', ['booking_id' => $id]);
        } catch (Exception $e) {
            error_log('Failed to delete booking: ' . $e->getMessage());
            Response::serverError('Failed to delete booking');
        }
    }
}
