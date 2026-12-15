---
name: tweek-back
description: "백엔드 서버를 실행하는 명령어"
disable-model-invocation: true
---

```
cd backend
conda init powershell
& "$(conda info --base)\shell\condabin\conda-hook.ps1"
conda activate venv
conda env list
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8080 --reload
```