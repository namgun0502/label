# 구현 계획서 16: Cloudflare 자동 배포를 위한 빌드 스크립트 수정

## 1. 오류 원인 분석
Cloudflare 배포 로그:
```text
Executing user build command: npm run build
> next build
Success: Build command completed

Executing user deploy command: npx wrangler deploy
OpenNext project detected, calling `opennextjs-cloudflare deploy`
ERROR Could not find compiled Open Next config, did you run the build command?
```
- Cloudflare Pages/Workers는 Git에 push되면 기본 빌드 명령어인 `npm run build`를 실행합니다.
- 하지만 기존 `package.json`의 `"build"` 스크립트는 단순 `"next build"`로 설정되어 있었습니다.
- OpenNext 프로젝트는 `.open-next/worker.js`와 `.open-next/assets`를 필요로 하므로, 빌드 시 `"opennextjs-cloudflare build"`가 실행되어야 합니다.

## 2. 해결 방안
1. `package.json`의 `"build"` 스크립트를 `"opennextjs-cloudflare build"`로 수정:
   - `opennextjs-cloudflare build`는 내부적으로 Next.js 빌드를 실행한 후, Cloudflare Workers용 번들(`.open-next`)을 자동 생성합니다.
2. 로컬에서 `npm run build` 테스트 검증.
3. Git에 커밋 및 GitHub로 Push.
4. Push 즉시 Cloudflare가 자동으로 새 빌드를 감지하여 성공적으로 배포 완료됨.
