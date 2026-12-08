<?php
/**
 * User Model — represents customers
 */

require_once __DIR__ . '/../config/db.php';

class User
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function findByUserNameAndEmail(string $userName, string $email): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM users WHERE user_name = :user_name AND email_address = :email AND is_active = 1 LIMIT 1'
        );
        $stmt->execute(['user_name' => $userName, 'email' => $email]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    public function findByEmail(string $email): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM users WHERE email_address = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    public function findByUserName(string $userName): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM users WHERE user_name = :user_name LIMIT 1');
        $stmt->execute(['user_name' => $userName]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM users WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    public function findByFirebaseUid(string $uid): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM users WHERE firebase_uid = :uid LIMIT 1');
        $stmt->execute(['uid' => $uid]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO users (user_name, full_name, email_address, firebase_uid, avatar, phone_number, password_hash)
             VALUES (:user_name, :full_name, :email_address, :firebase_uid, :avatar, :phone_number, :password_hash)'
        );
        $stmt->execute([
            'user_name'     => $data['user_name'],
            'full_name'     => $data['full_name'],
            'email_address' => $data['email_address'],
            'firebase_uid'  => $data['firebase_uid'] ?? null,
            'avatar'        => $data['avatar'] ?? null,
            'phone_number'  => $data['phone_number'] ?? '9876543210',
            'password_hash' => $data['password_hash'],
        ]);
        return (int)$this->db->lastInsertId();
    }

    public function updateFirebaseProfile(int $userId, ?string $firebaseUid, ?string $avatar): void
    {
        $sql = 'UPDATE users SET ';
        $params = ['id' => $userId];
        $fields = [];

        if (!empty($firebaseUid)) {
            $fields[] = 'firebase_uid = :firebase_uid';
            $params['firebase_uid'] = $firebaseUid;
        }
        if (!empty($avatar)) {
            $fields[] = 'avatar = :avatar';
            $params['avatar'] = $avatar;
        }

        if (!empty($fields)) {
            $sql .= implode(', ', $fields) . ' WHERE id = :id';
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);
        }
    }

    public function setResetToken(int $userId, string $token, string $expiresAt): void
    {
        $stmt = $this->db->prepare(
            'UPDATE users SET reset_token = :token, reset_token_expires_at = :expires WHERE id = :id'
        );
        $stmt->execute(['token' => $token, 'expires' => $expiresAt, 'id' => $userId]);
    }

    public function findByResetToken(string $token): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM users WHERE reset_token = :token AND reset_token_expires_at > NOW() LIMIT 1'
        );
        $stmt->execute(['token' => $token]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    public function updatePassword(int $userId, string $passwordHash): void
    {
        $stmt = $this->db->prepare(
            'UPDATE users SET password_hash = :hash, reset_token = NULL, reset_token_expires_at = NULL WHERE id = :id'
        );
        $stmt->execute(['hash' => $passwordHash, 'id' => $userId]);
    }

    public function getAll(): array
    {
        $stmt = $this->db->query('SELECT id, user_name, full_name, email_address, phone_number, created_at FROM users ORDER BY id DESC');
        return $stmt->fetchAll() ?: [];
    }
}
