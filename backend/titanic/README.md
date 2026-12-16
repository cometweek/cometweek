# Titanic 생존자 예측

`.claude/rules/machine_learning.md`의 범용 ML 파이프라인 규칙을 따르는 구현 사례다.

## 구성
- Context: `service/titanic_service.py`의 `TitanicService`
- 도메인 모델: `model/titanic_model.py`의 `TitanicModel`
- 데이터 예외: `service/extract_service.py`의 `TitanicDataError` → Router에서 HTTP 500
- 데이터: `train.csv` 891행, `test.csv` 418행
- 제출 형식: Kaggle 규격 `[{"PassengerId", "Survived"}]`

## 피처 인코딩 (`TitanicModel.to_features()`)

| 피처 | 척도 | 인코딩 | 파이프라인 처리 |
|---|---|---|---|
| `Pclass` | 순서 | 원본 1/2/3 | `StandardScaler` |
| `Gender` | 명목 | male 1, female 2 | `OneHotEncoder` |
| `Title` | 명목 | 이름의 호칭: Mr 1, Miss·Mlle·Ms 2, Mrs·Mme 3, Master 4, Rev 5, Dr·Col·Major·Capt 6, 귀족 호칭 7, 알 수 없음 0 | `OneHotEncoder` |
| `AgeGroup` | 순서 | <13: 1, <19: 2, <40: 3, <60: 4, 그 이상 5, 결측 0 | `StandardScaler` |
| `FareBand` | 순서 | >26.0: 1, >8.6625: 2, 그 이하·결측 3 | `StandardScaler` |
| `Embarked` | 명목 | S 1, C 2, Q 3, 결측은 S(1) | `OneHotEncoder` |

## 등록된 전략과 기준 점수 (2026-12-16, StratifiedKFold 5-fold 평균 정확도)

| 전략 | 정확도 |
|---|---|
| SVM | 0.8260 |
| XGBoost | 0.8159 |
| RandomForest | 0.8148 |
| LogisticRegression | 0.8137 |
| DecisionTree | 0.8059 |
| NaiveBayes | 0.6328 |

- NaiveBayes(`GaussianNB`)가 낮은 이유는 0/1 원-핫 피처에 정규분포를 가정하기 때문으로 보인다.
- `KNNStrategy`는 파일만 있고 전략 목록에 등록되어 있지 않다.

## 테스트
- 파일: `backend/titanic/test_titanic.py` (범위: 전처리 → 모델링 → 학습·스코어링 → 후처리, `submit()` 제외)
- 실행: 저장소 루트에서 `python -m pytest backend/titanic/test_titanic.py -v`
- 테스트 파일이 `backend/`를 `sys.path`에 넣고 `main.py`와 같은 `titanic.*` 경로로 import한다.
- `backend/requirements.txt`의 의존성이 필요하다. 특히 `xgboost-cpu`가 없으면 import 단계에서 테스트 수집이 실패한다.

## 규칙과 아직 맞지 않는 부분 (리팩토링 예정)
아래는 현재 코드가 범용 규칙과 다른 부분이다. 관련 작업을 할 때 사용자에게 알리고, 요청이 있을 때만 고친다.
- `FEATURE_COLUMNS`가 `model/`이 아니라 `TitanicService`(service)에 있다. (3절 SSOT)
- 전략 목록이 `TitanicService.__init__`에 하드코딩되어 있어, 새 전략을 등록하려면 Service 코드를 고쳐야 한다. (4절 OCP)
- 예측 대상 ID 필드 이름이 `ids`가 아니라 `test_ids`다. (2절)
- `/titanic/train`, `/titanic/test`, `/titanic/survivors` 엔드포인트는 `None`만 반환하는 미구현 상태이고, `TitanicService`는 API에 연결되어 있지 않다.
