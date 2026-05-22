# ER模型

```mermaid
erDiagram
  USER ||--o{ PROJECT_MEMBER : joins
  PROJECT ||--o{ TASK : contains
  PROJECT ||--o{ DOCUMENT : contains
  PROJECT ||--o{ CHANGE_REQUEST : owns
  TASK ||--o{ TEST_CASE : verifies
  TEST_CASE ||--o{ TEST_EXECUTION : executes
  USER ||--o{ NOTIFICATION : receives
  AGENT_JOB ||--o{ AGENT_STEP : has
  AGENT_JOB ||--o{ APPROVAL_RECORD : requires
  AGENT_JOB ||--o{ AUDIT_LOG : logs
```
