-- =====================================================================
-- 시드 데이터 (멱등 처리)
-- 관리자/테스트 사용자는 DataInitializer (CommandLineRunner) 에서 생성
-- 여기서는 샘플 투표만 삽입 (이미 있으면 INSERT SELECT 로 skip)
-- =====================================================================

-- phone_verification.user_id 는 회원가입 플로우에서 NULL 허용 필요 (구버전 스키마 보정)
ALTER TABLE phone_verification MODIFY COLUMN user_id BIGINT NULL;

-- 기존 admin 계정에 ROLE_USER 가 없다면 보강 (멱등)
INSERT INTO user_auth (uuid, user_id, username, auth, name, created_at, updated_at)
SELECT UUID(), u.id, u.username, 'ROLE_USER', u.name, NOW(), NOW()
FROM users u
WHERE u.username = 'admin'
  AND NOT EXISTS (
      SELECT 1 FROM user_auth ua WHERE ua.user_id = u.id AND ua.auth = 'ROLE_USER'
  );

INSERT INTO user_auth (uuid, user_id, username, auth, name, created_at, updated_at)
SELECT UUID(), u.id, u.username, 'ROLE_ADMIN', u.name, NOW(), NOW()
FROM users u
WHERE u.username = 'admin'
  AND NOT EXISTS (
      SELECT 1 FROM user_auth ua WHERE ua.user_id = u.id AND ua.auth = 'ROLE_ADMIN'
  );

INSERT INTO votes (title, description, created_by, start_date, end_date, is_active, allow_multiple, created_at, updated_at)
SELECT '점심 메뉴의 국룰은?',
       '점심 식사 하면 이게 국룰이다 싶은 음식을 골라주세요!',
       u.id, NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), 1, 0, NOW(), NOW()
FROM users u
WHERE u.username = 'admin'
  AND NOT EXISTS (SELECT 1 FROM votes WHERE title = '점심 메뉴의 국룰은?');

INSERT INTO vote_options (vote_id, option_text, vote_count, created_at)
SELECT v.id, '김치찌개', 0, NOW() FROM votes v
WHERE v.title='점심 메뉴의 국룰은?'
  AND NOT EXISTS (SELECT 1 FROM vote_options vo WHERE vo.vote_id=v.id AND vo.option_text='김치찌개');

INSERT INTO vote_options (vote_id, option_text, vote_count, created_at)
SELECT v.id, '된장찌개', 0, NOW() FROM votes v
WHERE v.title='점심 메뉴의 국룰은?'
  AND NOT EXISTS (SELECT 1 FROM vote_options vo WHERE vo.vote_id=v.id AND vo.option_text='된장찌개');

INSERT INTO vote_options (vote_id, option_text, vote_count, created_at)
SELECT v.id, '제육볶음', 0, NOW() FROM votes v
WHERE v.title='점심 메뉴의 국룰은?'
  AND NOT EXISTS (SELECT 1 FROM vote_options vo WHERE vo.vote_id=v.id AND vo.option_text='제육볶음');

INSERT INTO vote_options (vote_id, option_text, vote_count, created_at)
SELECT v.id, '돈까스', 0, NOW() FROM votes v
WHERE v.title='점심 메뉴의 국룰은?'
  AND NOT EXISTS (SELECT 1 FROM vote_options vo WHERE vo.vote_id=v.id AND vo.option_text='돈까스');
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
