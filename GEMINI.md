# AGENTS.md — 프로젝트 코딩 에이전트 하네스

이 문서는 이 저장소(`cometweek`)에서 작업하는 모든 AI 코딩 에이전트가 반드시 준수해야 하는 표준 기술 스택, 아키텍처 규칙, 코드 품질 기준 및 행동 하네스입니다.

---

## 1. 표준 기술 스택 (Standard Tech Stack)

- **Framework**: Next.js App Router
- **Language**: TypeScript
- **UI**: shadcn/ui
- **CSS**: Tailwind CSS
- **Global State**: Zustand
- **Icon**: Lucide React
- **Backend**: FastAPI
- **Database / Auth**: Supabase
- **Package Manager**: npm
- **Linter**: ESLint

---

## 2. 아키텍처 불변식: 단일 데이터 흐름 (Frontend ⇄ Backend ⇄ Supabase)

모든 데이터 입출력은 아래 단방향 왕복 경로를 **예외 없이** 통과해야 합니다.

```text
[Frontend (frontend/, Next.js App Router)]
   │  1) 사용자 입력 (HTTP POST/GET → http://127.0.0.1:8080/...)
   ▼
[Backend (backend/main.py, FastAPI)]
   │  2) 입력 검증 및 Supabase SDK/API 호출
   ▼
[Supabase (Auth / Postgres / Storage)]
   │  3) 인증 결과 및 데이터 응답
   ▼
[Backend (backend/main.py, FastAPI)]
   │  4) 응답 가공·오류 처리 후 HTTP JSON 반환
   ▼
[Frontend (frontend/, Next.js App Router)]
```

### 필수 준수 규칙
- **입력 경로 강제**: 프론트엔드(`frontend/`)에서 입력된 모든 데이터(로그인 자격 증명, 폼 데이터, 질문/조회 파라미터 등)는 반드시 백엔드(`backend/main.py`) 엔드포인트를 거쳐서만 Supabase로 전달되어야 합니다.
- **출력 경로 강제**: Supabase에서 생성·조회·인증된 모든 출력 데이터는 반드시 백엔드(`backend/main.py`)를 통해 응답 형태로 가공된 뒤 프론트엔드로 반환되어야 합니다.
- **프론트엔드 직접 접근 금지**:
  - `frontend/`에 `@supabase/supabase-js` 등 Supabase 클라이언트 라이브러리를 설치하거나 import하지 않습니다.
  - `frontend/`에서 `*.supabase.co`로 직접 `fetch`/요청을 보내지 않습니다.
  - `frontend/` 코드나 `NEXT_PUBLIC_*` / `VITE_*` 환경 변수에 `SUPABASE_URL`, `SUPABASE_KEY`, `service_role` 등 Supabase 접속 정보나 키를 두지 않습니다.
- **백엔드 경계 책임**:
  - Supabase 접속 정보(`SUPABASE_URL`, `SUPABASE_KEY`)는 `backend/.env`에서만 로드합니다.
  - 백엔드는 요청별 무상태(stateless) 클라이언트로 동작하며, 인증/DB 오류를 적절한 HTTP 상태 코드와 메시지로 변환해 프론트엔드에 반환합니다.

---

## 3. 기존 코드 리팩터링 규칙

- 기존 React/Vite 기반 프론트엔드는 Next.js App Router 기반으로 전환합니다.
- 표준 기술 스택과 일치하지 않는 기존 코드는 리팩터링합니다.
- 기존 UI 컴포넌트는 shadcn/ui와 Tailwind CSS 기반으로 전환합니다.
- 클라이언트 전역 상태는 Zustand로 통합합니다.
- 역할이 중복되는 기존 라이브러리는 대체 후 제거합니다.
- 기존 서비스의 기능과 비즈니스 로직은 유지합니다.
- FastAPI를 통한 Supabase 단일 게이트웨이 구조는 반드시 유지합니다.
- 본 리팩터링은 외과적 수정 원칙의 승인된 예외로 적용하되, 전환에 필요한 범위만 변경합니다.

---

## 4. 의존성 통제 (Dependency Governance)

- 표준 기술 스택을 임의로 변경하지 않습니다.
- 기존 표준 라이브러리와 컴포넌트를 우선 재사용합니다.
- 표준 기술 스택으로 전환하는 데 필요한 의존성 설치 및 제거는 허용합니다.
- 그 외 신규 라이브러리 설치 및 버전 변경은 사용자 승인을 받습니다.
- shadcn/ui 공식 필수 의존성(`@base-ui/react`, `class-variance-authority`, `cn`, `tw-animate-css` 등)은 허용합니다.
- **금지 라이브러리**: MUI, Ant Design, Chakra UI, Bootstrap, Redux, Jotai, Recoil, MobX, styled-components 등 표준 기술과 역할이 중복되는 라이브러리의 설치 및 사용을 금지합니다.

---

## 5. 코드 품질 통제 (Code Quality Governance)

- TypeScript `strict` 모드를 강제합니다.
- 명시적 `any` 및 타입 검사 우회를 금지합니다.
- **ESLint Error 0, Warning 0**을 강제합니다.
- `eslint-disable`, `@ts-ignore`, `@ts-nocheck` 사용을 금지합니다.
- 미사용 변수 및 import를 제거합니다.
- React Hooks 규칙을 엄격하게 준수합니다.
- ESLint 검사 대상에서 소스 파일을 임의로 제외하지 않습니다.
- 오류 해결을 목적으로 검사 규칙을 완화하거나 비활성화하지 않습니다.
- 하네스 및 품질 검증 설정을 사용자 승인 없이 변경하지 않습니다.

---

## 6. Next.js 개발 규칙

- **Server Component**를 우선 사용합니다.
- 필요한 경우(브라우저 이벤트, 훅, 클라이언트 전역 상태 등)에만 **Client Component**(`"use client"`)를 사용합니다.
- 지역 상태는 React 기본 기능(`useState`, `useRef` 등)으로 관리합니다.
- 클라이언트 전역 상태는 **Zustand**로 관리합니다.
- 모든 업무 데이터 및 인증 요청은 **FastAPI**를 경유합니다.
- Next.js 내부에 FastAPI의 비즈니스 로직을 중복 구현하지 않습니다.

---

## 7. 카파시 4원칙 (Karpathy Guidelines)

### 1) Think Before Coding (구현 전 사고)
- 추측하지 말고, 가정과 모호함을 숨기지 마세요.
- 코드를 수정하기 전에 요구사항의 경계와 트레이드오프를 먼저 정리하세요.
- 특히 새 기능이 **Frontend ⇄ Backend ⇄ Supabase** 경유 원칙을 위반하지 않는지 먼저 확인하고, 스키마·인증 방식·엔드포인트 계약이 불명확하면 구현 전에 사용자에게 확인하세요.

### 2) Simplicity First (단순성 우선)
- 문제를 해결하는 가장 단순하고 직접적인 최소 코드만 작성하세요.
- 요청받지 않은 기능, 추측성 확장, 1회성 추상화 계층, 불필요한 상태 관리나 설정 파일을 만들지 마세요.
- 기존 구조(`frontend/app/`, `frontend/components/`, `frontend/store/`, `backend/main.py`)에 바로 얹을 수 있다면 새 프레임워크나 복잡한 패턴을 도입하지 마세요.

### 3) Surgical Changes (외과적 변경)
- 사용자 요청과 직접 연결된 파일과 라인만 최소한으로 수정하세요.
- 요청 범위 밖의 기존 코드, 주석, 포매팅, 변수명을 임의로 리팩토링하거나 삭제하지 마세요.
- 자신이 추가한 코드에서 발생한 미사용 import·죽은 코드만 정리하세요.

### 4) Goal-Driven Execution (목표 중심 실행 및 검증)
- 코드를 작성한 뒤 곧바로 완료를 선언하지 말고, 성공 기준에 따라 반드시 검증 루프를 실행하세요.
- 수정 후 아래 검증 항목을 통과한 결과만 사실대로 보고하세요.

---

## 8. 작업 완료 검증 체크리스트 (Verification Harness)

**모든 검증을 통과해야 작업 완료로 판단합니다.**
- 검증하지 못한 항목은 사유와 함께 보고합니다.
- **설정을 수정하여 코드를 통과시키지 않습니다.**
- **코드를 수정하여 설정을 통과시킵니다.**

변경 사항이 데이터 흐름·품질·빌드를 깨뜨리지 않았는지 아래 순서로 확인합니다.

1. **미승인 의존성 및 금지 라이브러리 검사**
   - `frontend/package.json`에 표준 기술 스택 및 shadcn/ui 공식 필수 의존성 외 미승인·금지 라이브러리(MUI, Ant Design, Chakra UI, Bootstrap, Redux, Jotai, Recoil, MobX, styled-components 등)가 없는지 확인합니다.
2. **경계 격리 및 보안·비밀정보 확인**
   - `frontend/` 내부에 `supabase.co`, `@supabase/`, `NEXT_PUBLIC_SUPABASE`, `VITE_SUPABASE` 직접 호출·의존성이 존재하지 않는지 확인합니다.
   - 모든 Supabase 호출이 `backend/` 내부에만 존재하는지 확인합니다.
   - `.env` 파일이 `.gitignore`에 포함되어 커밋되지 않는지 확인합니다.
3. **ESLint Error 0, Warning 0 검사**
   ```powershell
   npm --prefix frontend run lint
   ```
4. **TypeScript 타입 검사 (`strict`)**
   ```powershell
   npx --prefix frontend tsc -p frontend/tsconfig.json --noEmit
   ```
5. **Production Build 검사**
   ```powershell
   npm --prefix frontend run build
   ```
6. **기존 기능 및 API 연동 회귀 검사 (백엔드 포함)**
   - `C:\Users\hi\anaconda3\envs\venv\python.exe` 환경에서 FastAPI `TestClient` 또는 실제 엔드포인트 호출로 입력 → 백엔드 → Supabase → 백엔드 → 출력 왕복 동작(정상 케이스 및 실패/거부 케이스) 및 기존 페이지/API 연동을 확인합니다.
   - **컨트롤러 테스트 규칙**: `backend/**/controller/*.py` 컨트롤러 테스트 요청 시에는 `TestClient` 검증에 더해, 해당 컨트롤러의 `APIRouter`를 임시 `FastAPI()` 앱에 연결해 `uvicorn` 서버를 띄운 뒤 `/docs`(Swagger UI)까지 실행해 브라우저로 열어 보여주며, 실행 명령어와 출력 결과 전문을 답변에 표시합니다.
