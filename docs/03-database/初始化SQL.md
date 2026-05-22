# 初始化SQL

```sql
-- 仅示例，正式以迁移脚本为准
create table if not exists roles (
  id bigserial primary key,
  role_code varchar(64) unique not null,
  role_name varchar(128) not null
);

create table if not exists permissions (
  id bigserial primary key,
  perm_code varchar(128) unique not null,
  perm_name varchar(128) not null
);

create table if not exists audit_logs (
  id bigserial primary key,
  actor_id bigint,
  action varchar(128) not null,
  resource_type varchar(64) not null,
  resource_id varchar(64) not null,
  before_json jsonb,
  after_json jsonb,
  created_at timestamptz default now()
);
```
