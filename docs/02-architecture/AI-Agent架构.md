# AI-Agent 架构

## 目标
支持“可授权、可执行、可追溯”的 Agent 任务执行体系。

## 组件
- Agent Trigger（任务触发）
- Planner（计划分解）
- Approval Gateway（授权网关）
- Executor（执行器）
- Observer（状态观测）
- Audit Logger（审计日志）

## 状态机
`draft -> waiting_approval -> approved/rejected -> running -> succeeded/failed -> archived`

## 策略
- 高风险动作必须审批。
- 执行失败可回滚。
- 全部关键动作可回放。
