import sys
from pathlib import Path

import pytest

# backend/ 를 import 경로에 추가해 main.py 와 같은 방식(titanic.*)으로 불러온다.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from titanic.service.titanic_service import TitanicService
from titanic.strategy.decision_tree_strategy import DecisionTreeStrategy
from titanic.strategy.random_forest_strategy import RandomForestStrategy

TRAIN_COUNT = 891
TEST_COUNT = 418
STRATEGY_NAMES = {
    "DecisionTree", "RandomForest", "LogisticRegression",
    "NaiveBayes", "SVM", "XGBoost",
}


@pytest.fixture(scope="module")
def preprocessed_service() -> TitanicService:
    titanic_service = TitanicService()
    titanic_service.preprocess()
    return titanic_service


class TestTitanic:
    # 1) 전처리
    def test_preprocess(self, preprocessed_service: TitanicService):
        train = preprocessed_service.train
        test = preprocessed_service.test
        label = preprocessed_service.label

        assert train is not None and test is not None and label is not None
        assert train.shape == (TRAIN_COUNT, len(TitanicService.FEATURE_COLUMNS))
        assert test.shape == (TEST_COUNT, len(TitanicService.FEATURE_COLUMNS))
        assert list(train.columns) == TitanicService.FEATURE_COLUMNS
        assert len(label) == TRAIN_COUNT
        assert set(label.unique()) <= {0, 1}
        assert len(preprocessed_service.test_ids) == TEST_COUNT
        assert not train.isna().any().any()
        assert not test.isna().any().any()

    def test_learning_requires_preprocess(self):
        with pytest.raises(RuntimeError):
            TitanicService().learning()

    # 2) 모델링
    def test_modeling_selects_strategy(self, preprocessed_service: TitanicService):
        strategy = DecisionTreeStrategy()
        preprocessed_service.modeling(strategy)

        assert preprocessed_service.strategy is strategy
        assert preprocessed_service.estimator is None
        assert preprocessed_service.predictions is None

    # 3) 학습 및 스코어링
    def test_learning_scores_all_strategies(self):
        titanic_service = TitanicService()
        titanic_service.preprocess()

        scores = titanic_service.learning()

        assert set(scores) == STRATEGY_NAMES
        for name, score in scores.items():
            assert 0.5 < score <= 1.0, f"{name} 정확도가 비정상입니다: {score}"

    def test_learning_scores_selected_strategy(self, preprocessed_service: TitanicService):
        preprocessed_service.modeling(RandomForestStrategy())

        scores = preprocessed_service.learning()

        assert list(scores) == ["RandomForest"]
        assert 0.5 < scores["RandomForest"] <= 1.0

    # 4) 후처리 (전체 train 으로 학습 후 test 예측)
    def test_postprocessing_requires_strategy(self):
        titanic_service = TitanicService()
        titanic_service.preprocess()

        with pytest.raises(RuntimeError):
            titanic_service.postprocessing()

    def test_postprocessing_predicts_test(self, preprocessed_service: TitanicService):
        strategy = RandomForestStrategy()
        preprocessed_service.modeling(strategy)

        predictions = preprocessed_service.postprocessing()

        assert len(predictions) == TEST_COUNT
        assert set(predictions) <= {0, 1}
        assert preprocessed_service.predictions == predictions
        assert preprocessed_service.strategy is strategy
        assert preprocessed_service.estimator is not None
