import type { Topic } from '../types';

export const mlops: Topic = {
  slug: 'mlops',
  title: 'MLOps: From Notebook to Production',
  level: 'Intermediate',
  minutes: 25,
  summary:
    'How ML systems are built, shipped and kept healthy: project structure, data versioning with DVC, experiment tracking with MLflow, packaging with FastAPI and Docker, CI/CD with data and model checks, deployment on Kubernetes, and monitoring for drift with Prometheus and Grafana.',
  tags: ['MLOps', 'DVC', 'MLflow', 'Docker', 'FastAPI', 'CI/CD', 'Kubernetes', 'monitoring', 'data drift', 'LLMOps'],
  steps: [
    {
      title: 'Start here: the mental model',
      body: `
**In one sentence:** MLOps is DevOps for systems whose behaviour depends on **code + data + model**, so all three must be versioned, tested, deployed and monitored together.

A notebook that hits 92% accuracy is maybe 10% of a working ML product. The rest:

\`\`\`
data ingestion → validation → features → training → evaluation
     ↑                                                   ↓
  monitoring ← serving ← deployment ← packaging ← model registry
\`\`\`

**Why ML needs more than normal DevOps:**
- The same code with different data gives a different model, so data needs version control too.
- Models fail **silently**: no exception is thrown when the world changes and predictions get worse.
- Experiments are many and messy; without tracking you cannot reproduce last month’s best model.

**Maturity levels** (a useful way to place a team): 0 = manual notebooks and hand-copied model files; 1 = automated, reproducible training pipeline; 2 = CI/CD that tests and redeploys pipelines and models automatically, with monitoring that can trigger retraining.
`,
    },
    {
      title: 'Project structure and Git',
      body: `
Move code out of notebooks into a package with clear stages:

\`\`\`
project/
  configs/        params.yaml (hyper-parameters, paths)
  src/
    data/         ingest.py, validate.py
    features/     build.py
    models/       train.py, evaluate.py
    serve/        app.py
  tests/          unit tests and data tests
  dvc.yaml        pipeline definition
  Dockerfile
  .github/workflows/ci.yaml
\`\`\`

**Habits:**
- Configuration in files, not hard-coded; every run records its config.
- Small, testable functions with type hints; notebooks only for exploration.
- Git for code and configs; **never** commit large data or model files to Git (use DVC or object storage), and never commit secrets (use environment variables or a secret manager).
- Pre-commit hooks for formatting and linting (ruff, black) keep diffs clean.
`,
    },
    {
      title: 'Data versioning and pipelines with DVC',
      body: `
**DVC** gives data and models Git-like versioning without putting them in Git. Git stores a small pointer file with a hash; the actual bytes live in a remote such as S3.

\`\`\`
dvc init
dvc remote add -d storage s3://my-bucket/dvc
dvc add data/raw.csv          # creates data/raw.csv.dvc (commit this)
git add data/raw.csv.dvc .gitignore && git commit -m "raw data v1"
dvc push                      # upload the data
\`\`\`

**Pipelines** declare stages, their inputs and outputs:
\`\`\`
stages:
  prepare:
    cmd: python src/data/prepare.py
    deps: [data/raw.csv, src/data/prepare.py]
    outs: [data/prepared]
  train:
    cmd: python src/models/train.py
    deps: [data/prepared, src/models/train.py]
    params: [train.lr, train.epochs]
    outs: [models/model.pkl]
    metrics: [metrics.json]
\`\`\`
\`dvc repro\` reruns only stages whose inputs changed. Checking out an old Git commit plus \`dvc checkout\` restores the exact data and model of that version: full reproducibility.
`,
    },
    {
      title: 'Experiment tracking with MLflow',
      body: `
Every training run should log its **parameters, metrics, artifacts and code version**:

\`\`\`
import mlflow
mlflow.set_experiment("churn")
with mlflow.start_run():
    mlflow.log_params({"lr": 0.05, "max_depth": 6})
    model = train(...)
    mlflow.log_metric("val_auc", auc)
    mlflow.log_artifact("confusion_matrix.png")
    mlflow.sklearn.log_model(model, "model", registered_model_name="churn")
\`\`\`

The MLflow UI then lets you sort and compare runs, plot metrics against parameters, and see which commit produced which model.

**Model registry:** registered models get versions and aliases (e.g. "staging", "production"). Deployment pulls "the production model" instead of a file path, and rolling back means moving the alias to the previous version.

Alternatives with the same ideas: Weights & Biases, Neptune, Comet, and DagsHub (a hosted MLflow + DVC remote).
`,
    },
    {
      title: 'Packaging: FastAPI and Docker',
      body: `
**Serve predictions over HTTP:**
\`\`\`
from fastapi import FastAPI
from pydantic import BaseModel
import joblib

app = FastAPI()
model = joblib.load("models/model.pkl")      # load once at start-up

class Features(BaseModel):
    tenure: int
    monthly_charges: float

@app.post("/predict")
def predict(f: Features):
    p = model.predict_proba([[f.tenure, f.monthly_charges]])[0, 1]
    return {"churn_probability": float(p)}

@app.get("/health")
def health():
    return {"status": "ok"}
\`\`\`

**Ship it in a container** so it runs the same everywhere:
\`\`\`
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY src/ src/
COPY models/ models/
EXPOSE 8000
CMD ["uvicorn", "src.serve.app:app", "--host", "0.0.0.0", "--port", "8000"]
\`\`\`

Pin library versions: a model pickled with one scikit-learn version may not load, or may behave differently, with another. Pydantic validation rejects malformed requests before they reach the model.
`,
    },
    {
      title: 'CI/CD for machine learning',
      body: `
**Continuous integration** runs on every pull request:
- **Code tests**: unit tests for feature code, linting, type checks.
- **Data tests**: schema, ranges, null rates, row counts (Great Expectations, Pandera, or plain asserts).
- **Model tests**: train on a small sample and check that metrics clear a minimum; check prediction invariances (e.g. changing a name should not change a credit decision).

**Continuous delivery/deployment** on merge:
1. Run the pipeline (or fetch the registered candidate model).
2. **Quality gate**: the candidate must beat the current production model on the same held-out data.
3. Build and push the Docker image (tagged with Git SHA and model version).
4. Deploy to staging, run smoke tests, then promote to production.

**Continuous training (CT)** adds a trigger: a schedule, new labelled data, or a drift alert re-runs the training pipeline automatically, with the same quality gate before anything is promoted.
`,
    },
    {
      title: 'Deployment patterns and Kubernetes',
      body: `
**Batch vs online:**
| | Batch | Online |
|---|---|---|
| When | nightly scoring of all customers | per request, in milliseconds |
| Infra | scheduled job (Airflow, cron) writing to a table | always-on API behind a load balancer |
| Good for | recommendations, risk scores, reports | fraud checks, search ranking, chat |

**Kubernetes** runs containers at scale: a **Deployment** keeps N replicas of your image alive, a **Service** gives them one address, and a **HorizontalPodAutoscaler** adds replicas when CPU or request rate rises. Managed versions: EKS (AWS), GKE, AKS.

**Safe roll-outs:**
- **Shadow**: the new model gets copies of real traffic, its answers are logged, not used.
- **Canary**: send 5% of traffic to the new model, watch metrics, then increase.
- **A/B test**: split users to measure business impact, not just offline accuracy.
- **Blue/green**: switch all traffic at once with an instant way back.
`,
    },
    {
      title: 'Monitoring: systems, data and models',
      body: `
Watch three layers:
1. **System**: latency (p50/p95/p99), throughput, error rate, CPU/GPU and memory. **Prometheus** scrapes metrics from your service; **Grafana** dashboards and alerts on them.
2. **Data**: input distributions vs training data. **Data drift** = P(x) changes (new customer segment); **concept drift** = P(y|x) changes (fraudsters change tactics). Also schema breaks and spikes in missing values.
3. **Model and business**: prediction distribution, confidence, and, once labels arrive, real accuracy, plus the KPI the model exists for.

**Population Stability Index (PSI)** is a common drift score for a feature, comparing binned proportions:
\`\`\`
PSI = Σ (actual% − expected%) × ln(actual% / expected%)
\`\`\`
Rules of thumb: < 0.1 stable, 0.1–0.25 moderate shift, > 0.25 major shift. Other tests: Kolmogorov–Smirnov, KL/JS divergence. Tools: Evidently, WhyLabs, Arize.

**LLMOps adds:** prompt and model-version tracking, tracing of multi-step calls, evaluation sets run in CI, cost and token monitoring, guardrails, and human feedback loops.
`,
    },
    {
      title: 'Worked example: computing PSI',
      body: `
A feature was split into 4 equal bins on training data (25% each). Last week’s production traffic fell into the bins as 10%, 20%, 30%, 40%.

\`\`\`
bin  expected  actual  (a − e)   ln(a/e)   term
1    0.25      0.10    −0.15     −0.916    0.137
2    0.25      0.20    −0.05     −0.223    0.011
3    0.25      0.30    +0.05     +0.182    0.009
4    0.25      0.40    +0.15     +0.470    0.071
                                    PSI ≈ 0.228
\`\`\`

0.228 is a **moderate** shift, close to major: investigate before it hurts. Is it a real change in customers (retrain on recent data), a seasonal pattern (compare with last year), or a bug upstream (a unit change in the feature)? Every term is non-negative, so PSI only grows as distributions move apart.
`,
    },
    {
      title: 'Cheat sheet',
      body: `
- ML system = **code + data + model**; version all three.
- **DVC**: data pointers in Git, bytes in S3; \`dvc repro\` reruns changed stages.
- **MLflow**: log params, metrics, artifacts; **registry** with versions and aliases.
- **FastAPI + Docker**: validated API, pinned dependencies, health check.
- **CI**: code, data and model tests. **CD**: quality gate vs production, then deploy. **CT**: retrain on triggers.
- **Kubernetes**: Deployment + Service + autoscaler. Roll out via shadow, canary, A/B.
- **Monitor** system (Prometheus/Grafana), data drift (PSI > 0.25 = major), model and business metrics.
`,
    },
  ],
  questions: [
    {
      q: 'What makes MLOps different from traditional DevOps?',
      level: 'Beginner',
      a: 'A model’s behaviour depends on data as well as code, so data and models need versioning, testing and lineage alongside code. Training is experimental and stochastic, so runs must be tracked to be reproducible. And models degrade silently as the world changes (drift) without any error being raised, so production monitoring must cover input distributions and prediction quality, with retraining as part of the delivery loop.',
    },
    {
      q: 'How would you make a training result reproducible six months later?',
      level: 'Intermediate',
      a: 'Version code in Git, data and model artifacts with DVC or immutable object-storage paths, and configuration in files committed with the code. Log each run’s parameters, metrics, Git SHA and data hash in an experiment tracker. Pin dependencies (lock file and Docker image), fix random seeds and record hardware and library versions, and define the pipeline (for example dvc.yaml) so one command rebuilds it. Then checking out the commit and pulling the data reproduces the run.',
    },
    {
      q: 'What would you include in a CI/CD pipeline for an ML model?',
      level: 'Intermediate',
      a: 'On pull requests: linting, unit tests for feature code, data validation (schema, ranges, nulls), and a quick training run on a sample to catch broken pipelines. On merge or on a schedule: full training, evaluation against a fixed held-out set, and a gate requiring the candidate to beat the production model and pass fairness or invariance checks; then register the model, build a versioned container, deploy to staging with smoke tests, and roll out to production gradually via canary or shadow traffic with automatic rollback on bad metrics.',
    },
    {
      q: 'Distinguish data drift and concept drift, and explain how you would detect each.',
      level: 'Advanced',
      a: 'Data drift is a change in the input distribution P(x), such as a new user segment; it can be detected without labels by comparing production features with a training reference using PSI, KS tests or divergences, and by watching the prediction distribution. Concept drift is a change in the relationship P(y|x), such as fraudsters adapting; inputs may look the same, so it is detected through performance on delayed or sampled ground-truth labels, proxy business metrics, and error analysis. Both feed alerts and retraining triggers.',
    },
  ],
  quiz: [
    {
      q: 'Where does DVC store the actual bytes of a versioned dataset?',
      options: ['Inside the Git repository', 'In a remote such as S3, with a small pointer file in Git', 'In MLflow', 'In the Docker image'],
      answer: 1,
      explain: 'Git tracks the .dvc pointer (a hash); the data lives in DVC remote storage.',
    },
    {
      q: 'A feature’s PSI between training and last week’s traffic is 0.35. This suggests:',
      options: ['No change', 'A major distribution shift', 'The model is more accurate', 'A latency problem'],
      answer: 1,
      explain: 'By the usual rule of thumb, PSI above 0.25 indicates a major shift.',
    },
    {
      q: 'Sending a copy of live traffic to a new model and only logging its answers is called:',
      options: ['Canary release', 'Shadow deployment', 'Blue/green deployment', 'A/B test'],
      answer: 1,
      explain: 'Shadow mode has zero user impact; canary serves real answers to a small share of users.',
    },
    {
      q: 'Fraudsters change tactics so the same transaction features now mean something different. This is:',
      options: ['Data drift', 'Concept drift', 'Label leakage', 'Overfitting'],
      answer: 1,
      explain: 'The relationship P(y|x) changed, which is concept drift.',
    },
  ],
};
