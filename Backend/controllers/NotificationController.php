<?php
/**
 * NotificationController — handles notification list, unread badge count, and read status updates
 */

require_once __DIR__ . '/../models/Notification.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class NotificationController
{
    /**
     * GET /api/notifications/list
     */
    public function list(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff', 'technician']);

        $model = new Notification();
        $notifications = $model->listAll(50);
        $unreadCount = $model->getUnreadCount();

        Response::success('Notifications retrieved', [
            'notifications' => $notifications,
            'unread_count'  => $unreadCount
        ]);
    }

    /**
     * POST /api/notifications/mark-read
     */
    public function markRead(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff', 'technician']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $id = (int)($data['id'] ?? 0);

        if ($id <= 0) {
            Response::error('Notification ID is required', 422);
        }

        $model = new Notification();
        $model->markAsRead($id);
        $unreadCount = $model->getUnreadCount();

        Response::success('Notification marked as read', [
            'unread_count' => $unreadCount
        ]);
    }

    /**
     * POST /api/notifications/mark-all-read
     */
    public function markAllRead(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff', 'technician']);

        $model = new Notification();
        $model->markAllAsRead();

        Response::success('All notifications marked as read', [
            'unread_count' => 0
        ]);
    }
}
