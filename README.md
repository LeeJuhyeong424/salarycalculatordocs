# 근태관리 계산기 — 사용설명서

근무자에게 공유하는 사용 안내 페이지입니다(웹·안드로이드 앱 공통).

🔗 **https://salarycalculator-guide.leejuhyeong.pe.kr/**

정적 파일이 전부이고 빌드 과정이 없습니다. 외부 스크립트·글꼴을 쓰지 않습니다.

## 파일

```
index.html            내용 전부(한 페이지, 13장)
assets/styles.css     화면(밝게·어둡게·자동, 휴대폰·PC 폭)
assets/app.js         목차 따라가기 · 휴무 정산 계산기 · 밝기 전환 · 자주 묻는 질문 펼침
assets/logo.png       탭 아이콘(파비콘) · 홈 화면 아이콘
assets/logo-wide.png  머리말 가로 로고
CNAME                 연결한 주소(salarycalculator-guide.leejuhyeong.pe.kr)
robots.txt            검색·AI 검색은 허용, AI 학습·중국·웹 보관소 봇은 막음
sitemap.xml           검색엔진용 주소 목록(첫 페이지 1개)
.nojekyll             GitHub Pages가 Jekyll로 가공하지 않게 함
```

## 목차

| 장 | 제목 | `index.html` 안 id |
|---|---|---|
| 1 | 시작하기 | `start` |
| 2 | 가입 · 본인인증 | `signup` |
| 3 | 근무 정보 설정 | `profile` |
| 4 | 매일 근태 찍기 | `daily` |
| 5 | OT · 프로모션 | `ot` |
| 6 | 여러 날 입력 | `bulk` |
| 7 | 추가수당 · OT 목표 | `extra` |
| 8 | 휴무 정산이란? (중요) | `dayoff` |
| 9 | 급여 명세 보는 법 | `payroll` |
| 10 | 내 정보 · 공지 · 알림 | `settings` |
| 11 | 예전 기록 옮기기 | `migrate` |
| 12 | 광고 제거 · 후원 | `support` |
| 13 | 자주 묻는 질문 | `faq` |

맨 끝에 "딱 세 가지만 기억하세요" 요약이 있습니다. 장을 더하거나 이름을 바꾸면 목차(`<nav class="toc">`)의 링크, 본문 `<section id="…">`, 제목 `<h2 id="…-h">`를 같이 고칩니다.

## 고칠 때

- 거의 `index.html`만 고치면 됩니다.
- 내용의 기준은 계산기 저장소의 `docs/SPEC.md`(2장 화면, 3장 계산)와 `docs/DECISIONS.md`이고, 버튼 이름은 `docs/screens_text.md` 그대로 씁니다. 계산 규칙이나 화면이 바뀌면 이 페이지도 같이 고칩니다.
- 금액 예시는 계산기 저장소 `docs/calc-reference/`로 다시 계산해 맞는지 확인합니다.
- 웹·앱이 다른 곳은 [웹]/[앱] 표시를 붙입니다.

담는 것 / 담지 않는 것:

- **담는다** — 가입·로그인, 화면 사용법, 근태 종류별 의미, 휴무 정산 방식, 급여 명세 읽는 법, 자주 묻는 질문
- **담지 않는다** — 회사 급여 규정의 수당 금액·지급 조건, 관리자 기능, 서버 구조, 비밀값, 개인 연락처. **이 저장소는 공개입니다.**

로컬에서 확인하려면 `index.html`을 브라우저로 열거나:

```bash
python -m http.server 8000
```

## 배포

- GitHub Pages: **Deploy from a branch** → `main` / `/ (root)`, 연결 주소 `salarycalculator-guide.leejuhyeong.pe.kr`, HTTPS 강제.
- `main`에 push하면 GitHub가 자동으로 "pages build and deployment"를 돌려 바로 반영됩니다. 따로 만든 워크플로는 없습니다.
- 확인: `gh run list -R LeeJuhyeong424/salarycalculatordocs -L 3`

## 계산 근거

| 항목 | 근거 |
|---|---|
| 연장 150% · 야간 가산 50% | 근로기준법 제56조 |
| 주휴수당 | 근로기준법 제55조 |
| 소득세 | 소득세법 시행령 [별표2] 근로소득 간이세액표 |

상시근로자 5인 이상 사업장 기준입니다.
