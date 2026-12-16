---
name: tweek-mvc
description: "templates/의 템플릿으로 백엔드에 새 도메인의 MVC(controller/model/service)를 만드는 명령어"
disable-model-invocation: true
---

# tweek-mvc

`templates/`의 세 템플릿으로 `backend/$ARGUMENTS/`에 controller · model · service를 만든다.
도메인 이름(`$ARGUMENTS`)이 비어 있으면 먼저 사용자에게 묻는다.

| 템플릿 | 생성 파일 |
|---|---|
| `templates/model.py.tmpl` | `backend/{{domain}}/model/{{domain}}_model.py` |
| `templates/service.py.tmpl` | `backend/{{domain}}/service/{{domain}}_service.py` |
| `templates/controller.py.tmpl` | `backend/{{domain}}/controller/{{domain}}_controller.py` |

`model/`과 `service/`에는 빈 `__init__.py`도 만든다. 원본 데이터는 `backend/{{domain}}/data/`에 둔다.

## 1. 작업 전 확인

1. 원본 데이터 파일을 찾는다. `backend/{{domain}}/data/`, 사용자가 알려 준 경로 순으로 확인한다.
   - **데이터가 있으면**: 파일을 직접 읽어 파일명, 인코딩, 헤더(열 이름), 값의 형식을 확인한다. 열 이름을 추측하지 않는다. 데이터 파일이 `backend/{{domain}}/data/`에 없으면 복사할지 사용자에게 묻는다.
   - **데이터가 없으면**: 멈추지 않고 아래 "1-1. 뼈대 모드"로 만든다. 데이터를 찾으려고 사용자에게 묻지 않는다.
2. 같은 경로에 이미 파일이 있으면, 덮어쓰기 전에 내용을 확인하고 사용자에게 묻는다.

## 1-1. 뼈대 모드 (데이터가 없을 때)

열 이름을 모르므로 열에 따라 달라지는 부분은 추측해서 채우지 않고 `TODO` 주석으로 남긴다. 결과 코드는 문법 오류 없이 import되고 실행되어야 한다.

- `[ML]` 구역은 모두 지운다(정답 열을 알 수 없다). 데이터를 받은 뒤 ML이 필요하면 스킬을 다시 실행한다.
- 플레이스홀더는 아래 값으로 바꾼다.

| 플레이스홀더 | 뼈대 모드 값 |
|---|---|
| `{{file_name}}` | `{{domain}}.csv` |
| `{{encoding}}` | `utf-8` |
| `{{fields}}` | `# TODO: 원본 열에 맞춰 필드를 선언한다 (예: name: str)` |
| `{{from_row_mapping}}` | `# TODO: 원본 열을 필드로 변환한다 (예: name=row["원본 열 이름"].strip(),)` |
| `{{summary_fields}}` | `# TODO: 요약 값을 계산한다 (예: total_count = sum(item.total_count for item in items))` |
| `{{summary_items}}` | `# TODO: 요약 항목을 추가한다 (예: "total_count": total_count,)` |

- 이 상태에서 `GET /{{domain}}`은 데이터 파일이 없으므로 500을 반환한다. 데이터를 `backend/{{domain}}/data/{{domain}}.csv`로 넣으면 `{"count": 행 수}`를 반환하고, TODO를 채우면 필드와 요약이 늘어난다.
- 보고할 때 남은 TODO 위치(파일과 줄)와 데이터 파일을 넣을 경로를 알린다.

## 2. 플레이스홀더

템플릿의 `{{이름}}`을 아래 값으로 바꾼다. 중괄호 하나짜리 `{...}`는 Python f-string과 dict이므로 그대로 둔다.

| 플레이스홀더 | 값 | 예시 (cctv) |
|---|---|---|
| `{{domain}}` | 도메인 이름, 소문자 snake_case | `cctv` |
| `{{Domain}}` | PascalCase | `Cctv` |
| `{{DOMAIN}}` | 대문자 SNAKE_CASE | `CCTV` |
| `{{file_name}}` | 원본 데이터 파일명 | `cctv_in_seoul.csv` |
| `{{encoding}}` | 파일 인코딩 | `utf-8` (한글 엑셀 CSV는 `cp949`인 경우가 많다) |
| `{{fields}}` | Model 필드 선언, 한 줄에 하나 | 아래 예시 |
| `{{from_row_mapping}}` | 원본 열 → 필드 변환, 한 줄에 하나 | 아래 예시 |
| `{{summary_fields}}` | 요약 값 계산 | 아래 예시 |
| `{{summary_items}}` | 요약 dict 항목 | 아래 예시 |

ML 구역(`[ML] begin` ~ `[ML] end`)을 남길 때만 쓰는 플레이스홀더다. 예시는 titanic 기준이다.

| 플레이스홀더 | 값 | 예시 (titanic) |
|---|---|---|
| `{{test_file_name}}` | 예측 대상 데이터 파일명. 학습 데이터는 `{{file_name}}` | `test.csv` |
| `{{label_column}}` | 정답 열의 원본 이름 (0/1 등 정수형 분류 정답) | `Survived` |
| `{{id_column}}` | 예측 대상 ID 열의 원본 이름 (정수) | `PassengerId` |
| `{{strategy_imports}}` | 등록할 전략 클래스 import, 한 줄에 하나 | `from ..strategy.svm_strategy import SVMStrategy` |
| `{{strategies}}` | 전략 인스턴스 목록, 한 줄에 하나 | `SVMStrategy(),` |
| `{{feature_columns}}` | 학습 피처 이름 목록 (Model) | `"Pclass", "Gender", "Title",` |
| `{{encoders}}` | 피처별 인코딩 메서드 (Model) | 아래 예시 |
| `{{to_features_mapping}}` | 피처 이름 → 인코딩 값, `FEATURE_COLUMNS`와 같은 순서 (Model) | 아래 예시 |

여러 줄로 바뀌는 플레이스홀더는 템플릿에 놓인 들여쓰기를 첫 줄 기준으로 맞춘다.

### 예시 (cctv)

```python
# {{fields}}
    district_name: str
    total_count: int
    before_2013_count: int

# {{from_row_mapping}}
            district_name=row["기관명"].strip(),
            total_count=int(row["소계"]),
            before_2013_count=int(row["2013년도 이전"]),

# {{summary_fields}}
        total_count = sum(item.total_count for item in items)
        average_count = round(total_count / count, 1) if count else 0.0

# {{summary_items}}
            "total_count": total_count,
            "average_count": average_count,
```

### 예시 (titanic, Model의 ML 구역)

```python
# {{fields}} — 예측 대상(test) 행에는 정답 열이 없으므로 정답 필드는 None을 허용한다
    passenger_id: int
    survived: int | None
    gender: str
    embarked: str | None

# {{from_row_mapping}}
            passenger_id=int(row["PassengerId"]),
            survived=None if _is_missing(row.get("Survived")) else int(row["Survived"]),
            gender=row["Sex"],
            embarked=row["Embarked"],

# {{encoders}}
    def encode_gender(self) -> int:
        """Nominal: male 1, female 2."""
        return {"male": 1, "female": 2}[self.gender]

    def encode_embarked(self) -> int:
        """Nominal: missing values are assigned to S."""
        if _is_missing(self.embarked):
            return 1
        return {"S": 1, "C": 2, "Q": 3}[self.embarked]

# {{to_features_mapping}}
            "Gender": self.encode_gender(),
            "Embarked": self.encode_embarked(),
```

## 3. ML 파이프라인 구역 (세 템플릿 공통)

세 템플릿에는 titanic의 model · service · controller를 일반화한 ML 코드가 `# [ML] begin` ~ `# [ML] end` 주석으로 묶여 있다.

- Model의 ML 구역: `FEATURE_COLUMNS`, 피처별 `encode_*()` 메서드, `to_features()`, 응답 모델 `ModelScore`(Pydantic). 피처 목록, 결측치 판정(`_is_missing`), 인코딩 규칙은 Model에만 둔다(`.claude/rules/machine_learning.md` 3절).
- Service의 ML 구역: `preprocess()` → `modeling()` → `learning()` → `postprocessing()` → `submit()`, 그리고 전체 전략의 교차검증 순위를 `list[ModelScore]`로 돌려주는 `get_model_scores()`.
- Controller의 ML 구역: `GET /{{domain}}/model-scores`. 파이프라인이 상태를 가지므로 요청마다 새 Service를 만든다.

처리 방법:

- **정답 열이 없는 도메인(예: cctv)**: 세 템플릿의 `[ML]` 구역을 모두 지운다. 표시 주석도 지운다. Service의 `__init__`에는 `pass`만 남긴다. Model의 `ClassVar` import도 지운다.
- **정답 열이 있는 도메인(예: titanic)**: `[ML]` 구역을 남기고 표시 주석과 Service `__init__` 끝의 `pass`를 지운다. 아래를 함께 준비한다.
  - `encode_*()`에는 매핑표, 고정 구간 경계 같은 고정 규칙만 둔다. 평균·중앙값처럼 데이터에서 계산하는 값은 `strategy/`의 전처리 파이프라인에서 처리한다(데이터 누수 방지).
  - `backend/{{domain}}/strategy/`에 `LearningStrategy`와 알고리즘별 전략을 둔다. `backend/titanic/strategy/`와 같은 구조로 만들되, `create_pipeline()`의 컬럼 목록은 이 도메인의 `FEATURE_COLUMNS`에 맞춘다. 어떤 알고리즘을 등록할지는 사용자에게 묻는다.
  - 학습 데이터와 예측 대상 데이터 파일이 모두 `data/`에 있어야 한다.
- ID와 정답 열은 정수로 변환한다. 정수가 아니면 해당 줄의 `int(...)`와 타입 표기를 데이터에 맞게 바꾼다.

## 4. 필수 규칙(MUST)

- 필드명과 API 응답 키는 영어 snake_case로 쓴다. 한글은 `from_row()`의 원본 열 이름과 사용자 안내 문구에만 쓴다.
- 원본 열과 필드 사이의 변환은 Model의 `from_row()`에서만 한다. 필드 선별과 요약 계산은 Service에서 한다.
- Controller는 Service 호출과 `{{Domain}}DataError` → HTTP 500 변환만 한다. 비즈니스 로직과 데이터 매핑을 두지 않는다.
- 데이터 결함(파일 없음, 열 누락, 형식 오류)은 `{{Domain}}DataError`로 던진다. 실패를 성공으로 처리하지 않는다.
- 요청받지 않은 엔드포인트, 추상화, 설정 파일을 만들지 않는다. 목록·상세처럼 구조화된 응답이 필요하면 `model/`에 Pydantic 응답 모델을 만들고 반환 타입으로 지정한다(예: titanic의 `FeatureProfile`, `ModelScore`).
- `backend/main.py`에 라우터를 연결하는 것은 사용자에게 확인한 뒤에 한다. 연결할 때는 기존 titanic처럼 `try/except ImportError`로 두 가지 import 경로를 모두 지원한다.

## 5. 완료 검증

1. 생성한 파일에 `{{`와 `[ML]` 표시 주석이 남아 있지 않은지 확인한다. 뼈대 모드의 `TODO` 주석은 남아 있어야 한다.
2. `python -m py_compile`로 세 파일의 문법을 검사한다.
3. `backend/`에서 FastAPI `TestClient`로 두 경우를 확인한다.
   - 데이터 파일이 없을 때 `GET /{{domain}}`이 500과 오류 메시지를 반환하는가
   - 실제 데이터로 `GET /{{domain}}`이 200과 snake_case 키의 요약을 반환하는가
   - ML 구역을 남겼다면 `GET /{{domain}}/model-scores`가 200과 `rank`, `model_name`, `accuracy` 목록을 반환하는가
   - 뼈대 모드라면 실제 데이터 대신 임시 CSV(헤더와 행 몇 개)를 경로로만 지정해 `GET /{{domain}}`이 200과 `{"count": 행 수}`를 반환하는지 확인한다. 임시 파일은 프로젝트 밖(스크래치 폴더)에 만든다.
4. ML 구역을 남겼다면 `.claude/rules/machine_learning.md` 6절의 pytest 항목(전처리·스코어링·추론·상태 위반)을 확인하고, 기준 점수를 `backend/{{domain}}/README.md`에 적는다.
5. 검증하지 못한 항목은 사유와 함께 보고한다.
