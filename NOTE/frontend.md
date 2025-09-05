# React + Vite + Tailwind CSS v4 프로젝트 생성 명령어 가이드

## 1. 프로젝트 생성
```bash
cd f:\DEV\k-rules
npx create-vite frontend --template react
cd frontend
npm install
```

## 2. 필수 패키지 설치
```bash
npm install react-router-dom axios @tailwindcss/vite
```

## 3. Tailwind CSS v4 설정
### vite.config.js
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

### src/index.css
```css
@import "tailwindcss";
```

## 4. 폴더 구조 생성
```bash
mkdir src\components src\pages src\services src\utils src\hooks
```

## 5. 개발 서버 실행
```bash
npm run dev
```

## 6. 트러블슈팅
```bash
# 개발 서버 재시작
npm run dev
# node_modules 재설치
rm -rf node_modules package-lock.json
npm install
```

## 7. 참고
- [Tailwind CSS v4 Blog](https://tailwindcss.com/blog/tailwindcss-v4)
- [Vite 공식 문서](https://vite.dev/)
- [React Router 문서](https://reactrouter.com/)
