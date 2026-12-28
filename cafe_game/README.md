# 몽글냥 디저트 카페

디저트를 만들어 손님에게 대접하고, 하얀 고양이를 돌보며 카페를 키우는 웹 게임입니다.

## 실행
1. [Node.js](https://nodejs.org/) LTS 설치
2. `카페 열기.bat` 더블클릭 (처음 한 번은 필요한 파일을 받느라 조금 걸립니다)
   - 또는 터미널에서 `npm install` 후 `npm run dev`, 브라우저에서 http://localhost:5173/

## 테스트 (서버를 켠 상태에서, Chrome 필요)
- `node test/play.mjs` 처음부터 끝까지 플레이
- `node test/save.mjs` 저장하고 나가기, 이어하기
- `node test/soak.mjs 8` 여러 날 자동 플레이
- `node test/menu.mjs` 메뉴 그림 모아 보기
- `node test/motion.mjs` 애니메이션, 프레임 확인
