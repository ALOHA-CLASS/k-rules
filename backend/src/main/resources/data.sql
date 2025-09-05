-- Insert admin user (password: admin123)
INSERT INTO users (username, email, password, role, created_at, updated_at) 
VALUES ('admin', 'admin@krules.com', '$2a$10$/EyRCUtPKLRT6mncRRE35./3yiVzYJFG4db3ZDBEDmvRaLWNx3anm', 'ADMIN', NOW(), NOW())
ON DUPLICATE KEY UPDATE username = username;

-- Insert test user (password: user123)
INSERT INTO users (username, email, password, role, created_at, updated_at) 
VALUES ('testuser', 'user@krules.com', '$2a$10$/EyRCUtPKLRT6mncRRE35./3yiVzYJFG4db3ZDBEDmvRaLWNx3anm', 'USER', NOW(), NOW())
ON DUPLICATE KEY UPDATE username = username;

-- Insert sample vote
INSERT INTO votes (title, description, created_by, start_date, end_date, is_active, created_at, updated_at)
SELECT '가장 좋아하는 프로그래밍 언어는?', '개발자들이 가장 선호하는 프로그래밍 언어를 투표해주세요.', 1, NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM votes WHERE title = '가장 좋아하는 프로그래밍 언어는?');

-- Insert vote options
INSERT INTO vote_options (vote_id, option_text, vote_count, created_at)
SELECT 1, 'Java', 0, NOW()
WHERE NOT EXISTS (SELECT 1 FROM vote_options WHERE vote_id = 1 AND option_text = 'Java');

INSERT INTO vote_options (vote_id, option_text, vote_count, created_at)
SELECT 1, 'Python', 0, NOW()
WHERE NOT EXISTS (SELECT 1 FROM vote_options WHERE vote_id = 1 AND option_text = 'Python');

INSERT INTO vote_options (vote_id, option_text, vote_count, created_at)
SELECT 1, 'JavaScript', 0, NOW()
WHERE NOT EXISTS (SELECT 1 FROM vote_options WHERE vote_id = 1 AND option_text = 'JavaScript');

INSERT INTO vote_options (vote_id, option_text, vote_count, created_at)
SELECT 1, 'TypeScript', 0, NOW()
WHERE NOT EXISTS (SELECT 1 FROM vote_options WHERE vote_id = 1 AND option_text = 'TypeScript');
