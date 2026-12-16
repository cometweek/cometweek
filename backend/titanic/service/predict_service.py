import statistics

import pandas as pd

from ..model.predict_model import PredictRequest, PredictResponse
from ..model.titanic_model import TitanicModel
from ..strategy.svm_strategy import SVMStrategy
from .extract_service import TitanicDataError, read_train
from .titanic_service import TitanicService


class PredictService:
    """Predicts survival for one passenger entered on the screen (gender, age, pclass)."""

    def __init__(self):
        self.titanic_service = TitanicService()
        # SVM has the best cross-validation accuracy (see backend/titanic/README.md).
        self.strategy = SVMStrategy()
        self.class_fares: dict[int, float] = {}

    def predict(self, request: PredictRequest) -> PredictResponse:
        """Encode the input with TitanicModel and predict with the trained pipeline."""
        if self.titanic_service.estimator is None:
            self._train()

        # The screen has no name, fare, or port input:
        # - title is implied by gender and age,
        # - fare is the median fare of the chosen class,
        # - port is missing, so TitanicModel assigns the most common port (S).
        passenger = TitanicModel(
            passenger_id=0,
            survived=None,
            pclass=request.pclass,
            name=f"Guest, {self._title(request)}. Passenger",
            gender=request.gender,
            age=request.age,
            sib_sp=0,
            parch=0,
            ticket="",
            fare=self.class_fares[request.pclass],
            cabin=None,
            embarked=None,
        )
        features = pd.DataFrame(
            [passenger.to_features()], columns=TitanicService.FEATURE_COLUMNS
        )
        prediction = int(self.titanic_service.estimator.predict(features)[0])

        return PredictResponse(survived=prediction == 1, model_name=self.strategy.name)

    def _train(self) -> None:
        """Fit the strategy on the full train set once and cache the class fares."""
        self.titanic_service.preprocess()
        self.titanic_service.modeling(self.strategy)
        self.titanic_service.postprocessing()
        self.class_fares = self._median_fares_by_class()

    @staticmethod
    def _median_fares_by_class() -> dict[int, float]:
        """Median train.csv fare of each passenger class."""
        fares: dict[int, list[float]] = {1: [], 2: [], 3: []}
        try:
            for row in read_train():
                if row["Fare"].strip():
                    fares[int(row["Pclass"])].append(float(row["Fare"]))
        except (KeyError, ValueError) as error:
            raise TitanicDataError(f"객실 등급별 운임을 계산할 수 없습니다: {error}") from error

        return {pclass: statistics.median(values) for pclass, values in fares.items()}

    @staticmethod
    def _title(request: PredictRequest) -> str:
        """Title used by TitanicModel.encode_title: Master/Mr for male, Miss/Mrs for female."""
        if request.gender == "male":
            return "Master" if request.age < 13 else "Mr"
        return "Miss" if request.age < 18 else "Mrs"
