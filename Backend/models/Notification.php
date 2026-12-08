<?php
/**
 * Notification Model — persistent unread/read notifications for admin & CRM
 */

require_once __DIR__ . '/../config/db.php';

class Notification
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO notifications (user_id, title, message, type, reference_id, link, is_read)
             VALUES (:user_id, :title, :message, :type, :reference_id, :link, 0)'
        );
        $stmt->execute([
            'user_id'      => $data['user_id'] ?? null,
            'title'        => $data['title'],
            'message'      => $data['message'],
            'type'         => $data['type'] ?? 'lead',
            'reference_id' => $data['reference_id'] ?? null,
            'link'         => $data['link'] ?? null,
        ]);
        return (int)$this->db->lastInsertId();
    }

    public function listAll(int $limit = 50): array
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM notifications ORDER BY created_at DESC LIMIT :lim'
        );
        $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function getUnreadCount(): int
    {
        $stmt = $this->db->query('SELECT COUNT(*) as cnt FROM notifications WHERE is_read = 0');
        $res = $stmt->fetch();
        return (int)($res['cnt'] ?? 0);
    }

    public function markAsRead(int $id): bool
    {
        $stmt = $this->db->prepare('UPDATE notifications SET is_read = 1 WHERE id = :id');
        return $stmt->execute(['id' => $id]);
    }

    public function markAllAsRead(): bool
    {
        return (bool)$this->db->exec('UPDATE notifications SET is_read = 1 WHERE is_read = 0');
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare('DELETE FROM notifications WHERE id = :id');
        return $stmt->execute(['id' => $id]);
    }
}
