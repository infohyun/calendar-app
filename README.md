# Calendar - Smart Schedule Manager

Google Calendar과 실시간 연동되는 인터랙티브 웹 캘린더 + 미팅 예약 시스템입니다.

## 주요 기능

- **인터랙티브 캘린더** - 클릭으로 일정 조회/생성/수정/삭제
- **Google Calendar 실시간 연동** - 양방향 동기화
- **미팅 예약 시스템** - 고객이 빈 시간대를 확인하고 미팅 예약 가능 (`/book`)
- **PWA 지원** - 데스크톱에 앱으로 설치 가능
- **반응형 디자인** - 모바일/태블릿/데스크톱 지원

## 기술 스택

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Google Calendar API
- Vercel 배포

## 빠른 시작

### 1. 의존성 설치
```bash
npm install
```

### 2. Google Cloud 설정

1. [Google Cloud Console](https://console.cloud.google.com)에서 프로젝트 생성
2. Google Calendar API 활성화
3. OAuth 2.0 클라이언트 ID 생성 (웹 애플리케이션)
4. 승인된 리디렉션 URI에 추가: `http://localhost:3000/api/auth/callback`

### 3. 환경 변수 설정
```bash
cp .env.local.example .env.local
```
`.env.local` 파일을 열어 Google OAuth 자격 증명을 입력합니다.

### 4. Refresh Token 획득
```bash
npm run dev
```
브라우저에서 `http://localhost:3000/api/auth/setup` 방문 → Google 인증 → Refresh Token 복사 → `.env.local`에 추가

### 5. 개발 서버 시작
```bash
npm run dev
```

## 배포 (Vercel)

### 방법 1: Vercel 대시보드에서 배포
1. GitHub에 코드 Push
2. [Vercel](https://vercel.com)에서 GitHub 저장소 Import
3. 환경 변수 설정 (Settings > Environment Variables):
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `GOOGLE_REFRESH_TOKEN`
   - `GOOGLE_CALENDAR_ID`
   - `NEXT_PUBLIC_APP_URL` (배포된 URL)
   - `NEXT_PUBLIC_OWNER_NAME`
   - `NEXT_PUBLIC_TIMEZONE`
4. Google Cloud Console에서 리디렉션 URI 업데이트: `https://your-app.vercel.app/api/auth/callback`

### 방법 2: Vercel CLI로 배포
```bash
vercel login
vercel --prod
```

## 프로젝트 구조
```
src/
├── app/
│   ├── page.tsx          # 메인 캘린더 대시보드
│   ├── book/page.tsx     # 공개 미팅 예약 페이지
│   └── api/
│       ├── events/       # 일정 CRUD API
│       ├── availability/ # 가용 시간 조회 API
│       ├── book/         # 예약 생성 API
│       └── auth/         # Google OAuth 설정
├── components/
│   ├── Calendar.tsx      # 월간 캘린더 그리드
│   ├── EventModal.tsx    # 일정 생성/수정 모달
│   └── DayDetail.tsx     # 일별 일정 상세 패널
└── lib/
    ├── google-calendar.ts # Google Calendar API 클라이언트
    ├── types.ts           # TypeScript 타입 정의
    └── utils.ts           # 유틸리티 함수
```
