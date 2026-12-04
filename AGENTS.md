# AGENTS.md — 프로젝트 코딩 에이전트 하네스

이 문서는 이 저장소(`biseonim`)에서 작업하는 모든 AI 코딩 에이전트가 반드시 준수해야 하는 아키텍처 규칙과 행동 하네스입니다.

---

## 1. 아키텍처 불변식: 단일 데이터 흐름 (Frontend ⇄ Backend ⇄ Supabase)

모든 데이터 입출력은 아래 단방향 왕복 경로를 **예외 없이** 통과해야 합니다.

```text
[Frontend (frontend/)]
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
[Frontend (frontend/)]
```

### 필수 준수 규칙
- **입력 경로 강제**: 프론트엔드(`frontend/`)에서 입력된 모든 데이터(로그인 자격 증명, 폼 데이터, 질문/조회 파라미터 등)는 반드시 백엔드(`backend/main.py`) 엔드포인트를 거쳐서만 Supabase로 전달되어야 합니다.
- **출력 경로 강제**: Supabase에서 생성·조회·인증된 모든 출력 데이터는 반드시 백엔드(`backend/main.py`)를 통해 응답 형태로 가공된 뒤 프론트엔드로 반환되어야 합니다.
- **프론트엔드 직접 접근 금지**:
  - `frontend/`에 `@supabase/supabase-js` 등 Supabase 클라이언트 라이브러리를 설치하거나 import하지 않습니다.
  - `frontend/`에서 `*.supabase.co`로 직접 `fetch`/요청을 보내지 않습니다.
  - `frontend/` 코드나 `VITE_*` 환경 변수에 `SUPABASE_URL`, `SUPABASE_KEY`, `service_role` 등 Supabase 접속 정보나 키를 두지 않습니다.
- **백엔드 경계 책임**:
  - Supabase 접속 정보(`SUPABASE_URL`, `SUPABASE_KEY`)는 `backend/.env`에서만 로드합니다.
  - 백엔드는 요청별 무상태(stateless) 클라이언트로 동작하며, 인증/DB 오류를 적절한 HTTP 상태 코드와 메시지로 변환해 프론트엔드에 반환합니다.

---

## 2. 카파시 4원칙 (Karpathy Guidelines)

### 1) Think Before Coding (구현 전 사고)
- 추측하지 말고, 가정과 모호함을 숨기지 마세요.
- 코드를 수정하기 전에 요구사항의 경계와 트레이드오프를 먼저 정리하세요.
- 특히 새 기능이 **Frontend ⇄ Backend ⇄ Supabase** 경유 원칙을 위반하지 않는지 먼저 확인하고, 스키마·인증 방식·엔드포인트 계약이 불명확하면 구현 전에 사용자에게 확인하세요.

### 2) Simplicity First (단순성 우선)
- 문제를 해결하는 가장 단순하고 직접적인 최소 코드만 작성하세요.
- 요청받지 않은 기능, 추측성 확장, 1회성 추상화 계층, 불필요한 상태 관리나 설정 파일을 만들지 마세요.
- 기존 구조(`frontend/main.tsx`, `frontend/Chat.tsx`, `backend/main.py`)에 바로 얹을 수 있다면 새 프레임워크나 복잡한 패턴을 도입하지 마세요.

### 3) Surgical Changes (외과적 변경)
- 사용자 요청과 직접 연결된 파일과 라인만 최소한으로 수정하세요.
- 요청 범위 밖의 기존 코드, 주석, 포매팅, 변수명을 임의로 리팩토링하거나 삭제하지 마세요.
- 자신이 추가한 코드에서 발생한 미사용 import·죽은 코드만 정리하세요.

### 4) Goal-Driven Execution (목표 중심 실행 및 검증)
- 코드를 작성한 뒤 곧바로 완료를 선언하지 말고, 성공 기준에 따라 반드시 검증 루프를 실행하세요.
- 수정 후 아래 검증 항목을 통과한 결과만 사실대로 보고하세요.

---

## 3. 작업 완료 전 검증 체크리스트 (Verification Harness)

변경 사항이 데이터 흐름과 빌드를 깨뜨리지 않았는지 아래 순서로 확인합니다.

1. **경계 격리 확인**
   - `frontend/` 내부에 `supabase.co`, `@supabase/`, `VITE_SUPABASE` 직접 호출·의존성이 존재하지 않는지 확인합니다.
   - 모든 Supabase 호출이 `backend/` 내부에만 존재하는지 확인합니다.
2. **프론트엔드 검증**
   - 타입 체크 및 프로덕션 빌드:
     ```powershell
     npm --prefix frontend run build
     ```
3. **백엔드 검증**
   - `C:\Users\hi\anaconda3\envs\venv\python.exe` 환경에서 FastAPI `TestClient` 또는 실제 엔드포인트 호출로 입력 → 백엔드 → Supabase → 백엔드 → 출력 왕복 동작(정상 케이스 및 실패/거부 케이스)을 확인합니다.
4. **보안·비밀정보 확인**
   - `.env` 파일이 `.gitignore`에 포함되어 커밋되지 않는지 확인합니다.
