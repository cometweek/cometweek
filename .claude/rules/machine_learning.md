---
paths:
  - "backend/**"
---

# 범용 머신러닝(ML) 파이프라인 개발 규칙

백엔드의 머신러닝 학습·추론 모듈을 작성하거나 수정할 때 따르는 공통 아키텍처와 코드 규칙이다.
특정 데이터셋이나 도메인에 묶이지 않는 범용 구조를 유지한다.

## 1. 계층별 디렉터리 책임 (Layered Architecture)

| 디렉터리 / 파일 | 역할과 책임 |
|---|---|
| `data/` | 원본 데이터셋 저장소. 코드 실행 중 원본 파일을 고치거나 덮어쓰지 않는다. |
| `model/` | 도메인 엔티티와 피처 변환 규칙(`from_row`, `to_features`). 원시 데이터를 모델 입력 피처로 바꾸는 규칙은 이곳에만 둔다. |
| `service/` | 데이터 로드·검증(`extract_service`)과 파이프라인 흐름 제어(Context). 알고리즘 세부 구현은 알지 못한다. |
| `strategy/` | `LearningStrategy` 추상 클래스와 알고리즘별 구현체. 모델 생성과 공통 전처리 파이프라인 결합만 책임진다. |
| `controller/` | FastAPI Router. 요청 검증, Service 호출, 도메인 예외를 HTTP 상태 코드로 바꾸는 일만 한다. ML 비즈니스 로직을 두지 않는다. |
| `test_*.py` | 파이프라인 단위 테스트와 통합 테스트. |

## 2. 파이프라인 실행 순서와 상태 검증

모든 ML 서비스(Context)는 아래 순서를 지킨다. 앞 단계 없이 다음 단계를 호출하면 반드시 `RuntimeError`를 던진다.

1. **`preprocess()`**: 원본 데이터를 읽고 도메인 모델의 변환 메서드로 `train`, `test`, `label`, `ids`를 만든다. 기존 `estimator`와 `predictions`는 초기화한다.
2. **`modeling(strategy)`**: 사용할 학습 전략(`LearningStrategy`)을 고르거나 바꾼다. 기존 `estimator`와 `predictions`는 초기화한다.
3. **`learning(strategy=None)`**: 교차검증으로 성능을 평가한다(스코어링). 전략을 지정하면 그 전략만, 지정하지 않으면 등록된 전략을 모두 평가해 `{strategy_name: score}`를 돌려준다.
4. **`postprocessing(strategy=None)`**: 선택한 전략의 파이프라인을 `train` 전체로 최종 학습(`fit`)하고 `test`를 예측해 돌려준다. 선택한 전략이 없으면 `RuntimeError`를 던진다.
5. **`submit(output_path=None)`**: 플랫폼이나 클라이언트가 요구하는 형식(예: `[{"id", "prediction"}]`)으로 결과를 바꿔 돌려주고, 경로를 주면 파일로도 저장한다.

## 3. 피처 엔지니어링과 데이터 누수 방지

- **단일 진실 공급원(SSOT)**: 학습 피처 목록(`FEATURE_COLUMNS`), 결측치 판정 함수(`_is_missing`), 파생 변수 생성 로직은 `model/` 계층 한 곳에서만 관리한다.
- **데이터 누수(Data Leakage) 차단**: 스케일링(`StandardScaler`), 인코딩(`OneHotEncoder`), 결측치 대치(`SimpleImputer`)처럼 데이터에서 통계량을 학습하는 전처리는 반드시 `sklearn.pipeline.Pipeline`과 `ColumnTransformer` 안에 넣어, 교차검증 폴드마다 따로 `fit`되게 한다.
  - 반대로 `model/`의 `to_features()`에는 고정 규칙(매핑표, 고정 구간 경계)만 둔다. 전체 데이터의 평균·중앙값 같은 통계량을 `model/`에서 계산하지 않는다.
- **미지 범주 처리**: 범주형 인코더에는 `handle_unknown="ignore"`를 줘서, 추론 때 처음 보는 범주가 들어와도 파이프라인이 멈추지 않게 한다.
- **피처 동기화**: 학습 피처를 추가·제거할 때는 `to_features()`, `FEATURE_COLUMNS`, 전처리 파이프라인의 컬럼 지정, 데이터 프로파일링 메타데이터를 함께 고친다.

## 4. 학습 전략(Strategy)과 재현성 규칙

- **개방-폐쇄 원칙(OCP)**: 새 알고리즘은 `LearningStrategy`를 상속해 `name` 속성과 `create_model()`만 구현하고 전략 목록에 등록한다. 파이프라인 흐름(Context의 메서드)은 고치지 않는다.
- **재현성 보장**: 난수를 쓰는 모든 모델, 데이터 분할기(`KFold`, `train_test_split`), 샘플러에 같은 시드(`random_state=42`)를 명시한다.
- **공통 전처리 일관성**: 알고리즘끼리 공정하게 비교하도록 `create_pipeline()`이 제공하는 같은 전처리기를 공유한다. 밀집 배열이 필요한 모델이 있으면 `sparse_threshold=0.0`을 준다.
- **엄격한 검증**: `cross_val_score` 같은 평가에는 `error_score="raise"`를 줘서 학습 실패가 `NaN`으로 숨지 않게 한다. 분류 문제에서 클래스 불균형이 있으면 `StratifiedKFold`를 기본으로 쓴다.

## 5. 예외 처리와 API 통신 규약

- **명시적 실패**: 파일 누락, 스키마 불일치, 빈 데이터 같은 데이터 계층의 결함은 도메인 전용 예외(예: `DataValidationError`)로 던지고, Router에서 알맞은 HTTP 에러(400 또는 500)로 바꾼다. 실패를 성공으로 처리하지 않는다.
- **네이밍 컨벤션**: 내부 DataFrame 컬럼명은 원본 데이터 스키마를 따라도 되지만, 외부 API로 나가는 JSON 응답 키는 모두 `snake_case` 영문으로 바꿔서 돌려준다. 변환은 Service 계층에서 한다(CLAUDE.md 규칙).

## 6. 회귀 검증과 테스트 규칙

- **베이스라인 비교**: 피처, 전처리, 하이퍼파라미터를 바꾼 뒤에는 반드시 변경 전 교차검증 기준 점수(Baseline)와 비교해 성능이 떨어지지 않았는지 확인하고 결과를 보고한다. 기준 점수가 바뀌면 해당 도메인 디렉터리의 `README.md` 기준 점수 표를 갱신한다.
- **필수 테스트 항목 (`pytest`)**:
  - **전처리 검증**: 입출력 행·열 크기(`shape`), 타깃 레이블의 유효성, 변환 후 `NaN`이 남아 있는지
  - **스코어링 검증**: 단일 전략 평가와 전체 전략 평가가 모두 동작하는지, 점수가 정상 범위인지
  - **추론 검증**: 예측 개수, 출력 타입·범위, `estimator`와 `predictions`가 저장되는지
  - **상태 위반 검증**: `preprocess()` 전 `learning()`, `modeling()` 전 `postprocessing()`을 부르면 `RuntimeError`가 나는지
- 테스트는 실제로 실행해서 통과를 확인한 뒤 완료로 보고한다. 실행하지 못했으면 사유와 함께 보고한다.