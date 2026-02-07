-- 创建数据库
CREATE DATABASE IF NOT EXISTS reminder_app DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE reminder_app;

-- 创建提醒事项表
CREATE TABLE IF NOT EXISTS reminders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  type ENUM('once', 'recurring', 'deadline') NOT NULL,
  config JSON NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_type_enabled (type, enabled),
  INDEX idx_completed (completed)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 插入示例数据
INSERT INTO reminders (title, description, type, config) VALUES
('每日晨会', '每天早上9点开晨会', 'recurring', '{"pattern": "daily", "time": "09:00", "dayType": "workday"}'),
('周末健身', '每周六下午3点去健身房', 'recurring', '{"pattern": "weekly", "daysOfWeek": [6], "time": "15:00"}'),
('项目截止', '项目提交截止时间', 'deadline', '{"deadline": "2026-02-20T23:59:00", "remindAt": [{"before": 1, "unit": "day"}, {"before": 2, "unit": "hour"}]}');
