# 펫스테이션 자동발주 시스템

빌롱 카테고리의 발주 검토, 매장 승인, 출고처 확정과 기존 이카운트 양식 XLSX 다운로드를 제공합니다.

공개 조회와 담당자 변경 권한을 서버에서 분리합니다. 담당자 로그인은 호스팅의 ChatGPT 로그인을 사용합니다. 관리자 로그인 후 설정에서 출고처 담당자 이메일을 지정합니다. 출고처는 자기 계정으로 로그인한 후 요청수량 이내의 확정 수량을 입력합니다.

## 현재 연결 상태

- 화면, 공용 D1 저장소, 매장 승인, 출고처 확정, XLSX 생성 구현.
- 페이히어 자동 입고 및 정기 데이터 수집: 연결 전. 출고 확정 시 입고 작업만 대기열에 저장하며 재고 반영 완료로 표시하지 않습니다.
- 입고 연동은 원래 상품의 재고 절대값을 덮어쓰지 말고 입고 내역을 등록해야 합니다. 입고번호와 확정 품목별 수량을 검증한 뒤 작업 완료를 기록해야 합니다. 결과 불명 시 자동 재시도 금지.
- 최초 상품 자료는 관리자 설정 화면에서 JSON을 불러옵니다. 이 저장소에는 실제 재고·판매량·인증키를 저장하지 않습니다.
- 이전 메일 발주 내역은 승인이나 입고로 자동 변환하지 않습니다.

## 실행

Node 22.13 이상. `npm run install:ci`, `npm run db:generate`, `npm run build`. D1 로컬 마이그레이션은 README 아래 명령을 한 번만 실행합니다. `npm run dev`로 미리보기를 엽니다. 로컬 로그인은 테스트 계정이며 실제 관리자 권한을 부여하지 않습니다.

```
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_magical_wither.sql
node --experimental-strip-types scripts/test-domain.mjs
```

개인정보나 비밀값은 환경 설정에만 보관합니다. 공유 기록은 D1에 저장합니다. 공개 응답에서 로그인 이메일·현재고·판매량·내부 메모를 제외하고 발주에 필요한 정보만 제공합니다.
