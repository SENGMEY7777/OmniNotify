CREATE DATABASE OmniNotify;
USE OmniNotify;

-- ============================================================
-- TABLE: users
-- ============================================================
CREATE TABLE users (
    user_id     CHAR(36)        NOT NULL,
    email       VARCHAR(100)    NOT NULL,
    phone_number VARCHAR(20)    NOT NULL,
    full_name   VARCHAR(100)    NOT NULL,
    password_hash VARCHAR(255)  NOT NULL,
    role        ENUM('admin','user','service') NOT NULL DEFAULT 'user',
    status      TINYINT(1)      NOT NULL DEFAULT 1,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (user_id),
    UNIQUE KEY uq_users_email        (email),
    UNIQUE KEY uq_users_phone        (phone_number),
    INDEX       idx_users_role       (role),
    INDEX       idx_users_status     (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- TABLE: sessions
-- ============================================================
CREATE TABLE sessions (
    session_id  CHAR(36)        NOT NULL,
    user_id     CHAR(36)        NOT NULL,
    token_hash  VARCHAR(255)    NOT NULL,
    ip_address  VARCHAR(45)     NOT NULL,
    user_agent  VARCHAR(255)    NULL,
    expires_at  DATETIME        NOT NULL,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (session_id),
    INDEX idx_sessions_user_id   (user_id),
    INDEX idx_sessions_token     (token_hash),
    INDEX idx_sessions_expires   (expires_at),  -- สำหรับ cleanup expired sessions
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- TABLE: user_devices
-- ============================================================
CREATE TABLE user_devices (
    device_id   CHAR(36)        NOT NULL,
    user_id     CHAR(36)        NOT NULL,
    socket_id   VARCHAR(100)    NULL,
    device_type VARCHAR(50)     NULL,
    is_active   TINYINT(1)      NOT NULL DEFAULT 0,
    last_seen_at DATETIME       NULL,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (device_id),
    INDEX idx_devices_user_id   (user_id),
    INDEX idx_devices_active    (user_id, is_active),   -- Composite: ค้นหา active devices ของ user
    INDEX idx_devices_socket    (socket_id),
    CONSTRAINT fk_devices_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- TABLE: notification_templates
-- ============================================================
CREATE TABLE notification_templates (
    template_id     CHAR(36)        NOT NULL,
    event_type      VARCHAR(100)    NOT NULL,
    title_template  VARCHAR(255)    NOT NULL,
    body_template   TEXT            NOT NULL,
    default_channel VARCHAR(20)     NOT NULL DEFAULT 'IN_APP',
    is_active       TINYINT(1)      NOT NULL DEFAULT 1,
    created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (template_id),
    UNIQUE KEY uq_template_event_type (event_type),
    INDEX idx_template_active         (is_active)   -- filter active templates only
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- TABLE: user_notification_preferences
-- ============================================================
CREATE TABLE user_notification_preferences (
    preference_id   CHAR(36)        NOT NULL,
    user_id         CHAR(36)        NOT NULL,
    event_type      VARCHAR(100)    NOT NULL,
    enable_in_app   TINYINT(1)      NOT NULL DEFAULT 1,
    enable_email    TINYINT(1)      NOT NULL DEFAULT 1,
    enable_sms      TINYINT(1)      NOT NULL DEFAULT 0,
    enable_push     TINYINT(1)      NOT NULL DEFAULT 0,
    updated_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (preference_id),
    UNIQUE KEY uq_pref_user_event (user_id, event_type),   -- 1 user = 1 preference per event
    INDEX idx_pref_user_id        (user_id),
    CONSTRAINT fk_pref_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- TABLE: notifications
-- ============================================================
CREATE TABLE notifications (
    notification_id CHAR(36)        NOT NULL,
    user_id         CHAR(36)        NOT NULL,
    template_id     CHAR(36)        NOT NULL,
    event_type      VARCHAR(100)    NOT NULL,
    title           VARCHAR(255)    NOT NULL,
    body            TEXT            NOT NULL,
    channel         VARCHAR(20)     NOT NULL,   -- IN_APP | EMAIL | SMS
    priority        ENUM('HIGH','NORMAL','LOW') NOT NULL DEFAULT 'NORMAL',
    status          ENUM('PENDING','QUEUED','DELIVERED','FAILED','READ') NOT NULL DEFAULT 'PENDING',
    metadata        JSON            NULL,
    read_at         DATETIME        NULL,
    deleted_at      DATETIME        NULL,       -- Soft delete
    created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (notification_id),

    -- Composite Index: inbox query (user + not deleted + sort by date)
    INDEX idx_notif_inbox       (user_id, deleted_at, created_at DESC),

    -- Composite Index: unread count badge
    INDEX idx_notif_unread      (user_id, status, deleted_at),

    -- Composite Index: admin filter all notifications
    INDEX idx_notif_status      (status, channel, created_at DESC),

    INDEX idx_notif_template    (template_id),
    INDEX idx_notif_priority    (priority),

    CONSTRAINT fk_notif_user     FOREIGN KEY (user_id)     REFERENCES users(user_id)                  ON DELETE CASCADE,
    CONSTRAINT fk_notif_template FOREIGN KEY (template_id) REFERENCES notification_templates(template_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- TABLE: notification_logs
-- ============================================================
CREATE TABLE notification_logs (
    log_id          CHAR(36)        NOT NULL,
    notification_id CHAR(36)        NOT NULL,
    channel         VARCHAR(20)     NOT NULL,
    provider        VARCHAR(50)     NOT NULL,   -- SOCKET_IO | SMTP | TWILIO
    status          ENUM('SUCCESS','FAILED','RETRYING') NOT NULL,
    attempt_count   TINYINT         NOT NULL DEFAULT 1,
    error_message   TEXT            NULL,
    executed_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (log_id),
    INDEX idx_logs_notification (notification_id),
    INDEX idx_logs_status       (status, executed_at DESC),
    INDEX idx_logs_provider     (provider, status),

    CONSTRAINT fk_logs_notif FOREIGN KEY (notification_id) REFERENCES notifications(notification_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE users
    ADD COLUMN token TEXT NULL,
    ADD COLUMN is_verified TINYINT(1) NOT NULL DEFAULT 0,
    ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 0,
    ADD COLUMN verification_token VARCHAR(255) NULL,
    ADD COLUMN verification_expires DATETIME NULL,
    ADD COLUMN password_reset_otp VARCHAR(6) NULL,
    ADD COLUMN password_reset_expires DATETIME NULL;