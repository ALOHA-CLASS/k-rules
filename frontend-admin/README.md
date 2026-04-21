# 국룰 관리자 콘솔 (frontend-admin)

사용자 프론트와 완전히 분리된 관리자 전용 SPA.

## 실행

```bash
cd frontend-admin
npm install
npm run dev    # http://localhost:5174
```

- `.env` 에 `VITE_API_URL=http://localhost:8080/api` 지정 가능 (미지정시 Vite 프록시로 `/api` → `:8080`)
- 관리자 계정 (기본): `admin` / `123456`

## 주요 페이지

| 경로            | 설명                                     |
| --------------- | ---------------------------------------- |
| `/login`        | 관리자 로그인 (ADMIN 권한만 통과)        |
| `/`             | 대시보드 (총사용자·오늘가입·진행중투표)  |
| `/votes`        | 투표 리스트 / 수정 / 삭제                |
| `/votes/new`    | 투표 생성                                |
| `/votes/:id`    | 투표 수정                                |
| `/users`        | 사용자 관리 (권한변경/차단/삭제)         |
