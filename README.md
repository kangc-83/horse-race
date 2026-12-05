# 포니 레이스 클럽 (Pony Race Club)

친구들과 포니를 선택하고 가상 코인을 걸어 경주를 즐기는 브라우저 게임 프로젝트입니다.

## 현재 구현 상태
- 반응형 로비와 경주방 UI
- 6자리 숫자 방 코드 생성 및 URL query 표시
- 포니 10종 선택
- 가상 코인 지갑 (브라우저 localStorage 저장)
- 경주 애니메이션 및 순위 결과
- GitHub Pages 정적 배포용 파일 구성

## 중요한 현재 제한
현재 버전은 **화면과 경주 흐름을 확인하기 위한 로컬 데모**입니다. 방 코드는 실제 네트워크 방을 만들지 않으며, 다른 기기의 참가자/배팅을 동기화하지 않습니다. 브라우저에서 다른 사람이 같은 코드를 입력해도 실제 멀티플레이 연결은 되지 않습니다.

실제 멀티플레이를 완성하려면 별도의 실시간 백엔드(예: Supabase Realtime 또는 Cloudflare Worker/Durable Objects)가 필요합니다. 백엔드 연결 전에는 실시간 방 공유, 공동 배팅 풀, 서버 검증 배당을 완성했다고 볼 수 없습니다.

## GitHub Pages 배포
1. 저장소 Settings → Pages
2. Build and deployment에서 Deploy from a branch 선택
3. Branch: `main`, Folder: `/ (root)`
4. Save
5. 배포가 끝나면 `https://kangc-83.github.io/horse-race/` 에서 접속 확인

이 저장소는 Public으로 생성되어야 공개 페이지 접속이 가능합니다.
