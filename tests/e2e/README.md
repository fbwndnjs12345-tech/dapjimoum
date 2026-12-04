# 답지모음 E2E 테스트

## 설치 및 실행

저장소 루트에서 실행합니다.

```bash
npm install --no-save @playwright/test
npx playwright install chromium
E2E_BASE_URL=https://dapjimoum.pages.dev npx playwright test
```

로컬 개발 서버를 대상으로 검사하려면 Vite 서버를 별도로 실행한 뒤 다음처럼 지정합니다.

```bash
E2E_BASE_URL=http://127.0.0.1:5173 npx playwright test
```

## 테스트 범위

- 홈·정책 페이지·robots.txt·sitemap.xml HTTP 응답
- 빈 검색, 검색 결과 0건, 특수문자 및 초장문 검색 입력
- 검색어 HTML/XSS 입력의 DOM 실행 여부
- 필터 선택 상태 및 다중 필터 UI
- 외부 링크 프로토콜과 target/rel 보안 속성
- 교재 상세페이지 메타 description 및 canonical
- 오류 신고 모달 노출 및 스크립트 실행 여부
- 320px 모바일 가로 overflow 검사

## 안전성

테스트는 운영 DB에 교재·신고 데이터를 생성하지 않습니다. 신고 제출 버튼을 클릭하거나 대량 제출을 시도하지 않습니다. 실제 운영 DB 쓰기 테스트는 별도 스테이징 프로젝트와 테스트 계정에서만 수행해야 합니다.

상세페이지·신고 UI 검사는 공개 교재 데이터가 없거나 해당 기능이 노출되지 않는 환경에서 명시적으로 skip 처리됩니다. 외부 링크의 실제 404 검사는 공급처의 봇 차단·지역 제한·일시 장애로 오탐이 생길 수 있으므로 이 UI 테스트와 분리된 링크 헬스체크 파이프라인에서 수행해야 합니다.
