import { defineConfig } from 'vite';

// 이 PC에서만 접속되는 로컬 서버. 포트가 이미 쓰이면 멋대로 바꾸지 않고 알려 줍니다.
export default defineConfig({
  server: { host: 'localhost', port: 5173, strictPort: true },
  preview: { host: 'localhost', port: 5173, strictPort: true },
});
