# 地址失败复发分析服务

城市配送失败原因复盘与改约运营后端服务，专注于地址失败复发分析和修正建议。

## 项目定位

这是面向"城市配送失败原因复盘与改约运营"的差异化补充项目，重点是后端分析地址失败复发和修正建议。它不是普通后台管理系统，体现改约窗口、首次成功率、返站件、复盘标签等行业语境。

## 目标用户

- 城配调度员
- 配送站长
- 客服改约员

## 技术栈

- **运行时**: Node.js 18+
- **框架**: Fastify 4.x
- **语言**: TypeScript 5.x
- **数据库**: PostgreSQL 15
- **验证**: Zod

## 核心功能模块

1. **专项复核台**: 围绕"归因配送失败"处理配送任务
2. **规则解释面板**: 围绕"安排改约窗口"处理失败原因
3. **批量校验区**: 围绕"调整司机班次"处理改约窗口
4. **异常归档区**: 围绕"生成复盘标签"处理司机班次
5. **审计日志流**: 沉淀司机班次相关数据和记录
6. **趋势统计区**: 沉淀改约窗口相关数据和记录
7. **导出报表区**: 沉淀首次成功率相关数据和记录

## 核心数据实体

| 实体 | 核心字段 |
|------|----------|
| 配送任务 | 编号、名称、当前状态、更新时间 |
| 失败原因 | 状态、所属对象、当前状态、更新时间 |
| 改约窗口 | 负责人、名称、当前状态、更新时间 |
| 司机班次 | 时间窗口、所属对象、当前状态、更新时间 |
| 客户备注 | 备注、名称、当前状态、更新时间 |
| 签收尝试 | 风险等级、所属对象、当前状态、更新时间 |
| 复盘标签 | 关联批次、名称、当前状态、更新时间 |

## 领域专属业务规则

1. **失败原因分类**: 区分客户原因、地址原因、司机原因和站点原因，并影响改约策略
2. **改约窗口匹配**: 必须匹配司机班次、客户可收时段和包裹保管期限
3. **地址修正建议**: 同一地址连续失败时自动生成地址修正建议
4. **失败复发率统计**: 根据近30天相同客户、地址和司机组合统计

## 领域专属计算

- **首次成功率评分**: 根据历史数据计算首次配送成功率评分，并提供改进建议
- **失败复发率计算**: 统计同一地址的失败复发情况，自动生成风险等级和修正建议

## 快速开始

### 前置要求

- Node.js 18+

### 安装依赖

```bash
npm install
```

或使用本地 PostgreSQL，确保数据库 `address_failure_db` 已创建。

### 初始化数据库

```bash
npm run db:init
```

### 插入种子数据

```bash
npm run db:seed
```

### 启动开发服务

```bash
npm run dev
```

服务将在 http://localhost:3000 启动。

### 重置数据库

```bash
npm run db:reset
npm run db:init
npm run db:seed
```

## API 接口

### 配送任务

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/delivery-tasks | 配送任务列表 |
| GET | /api/delivery-tasks/:id | 获取单个配送任务 |
| POST | /api/delivery-tasks | 创建配送任务 |
| PUT | /api/delivery-tasks/:id | 更新配送任务 |
| POST | /api/delivery-tasks/:id/transition | 状态流转 |

### 失败原因

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/failure-reasons | 失败原因列表 |
| GET | /api/failure-reasons/:id | 获取单个失败原因 |
| POST | /api/failure-reasons | 创建失败原因 |
| POST | /api/failure-reasons/batch-import | 批量导入 |
| POST | /api/failure-reasons/:id/review | 复核 |

### 改约窗口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/reschedule-windows | 改约窗口列表 |
| GET | /api/reschedule-windows/:id | 获取单个改约窗口 |
| POST | /api/reschedule-windows | 创建改约窗口 |
| PUT | /api/reschedule-windows/:id | 更新改约窗口 |
| GET | /api/reschedule-windows/available | 查询可用窗口 |

### 司机班次

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/driver-shifts | 司机班次列表 |
| GET | /api/driver-shifts/:id | 获取单个班次 |
| POST | /api/driver-shifts | 创建班次 |
| PUT | /api/driver-shifts/:id | 更新班次 |
| GET | /api/driver-shifts/abnormal-aggregates | 异常聚合 |

### 客户备注

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/customer-notes/history/:customerId | 历史记录 |
| POST | /api/customer-notes | 创建备注 |
| POST | /api/customer-notes/:id/archive | 归档 |

### 签收尝试

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/sign-attempts | 签收尝试列表 |
| POST | /api/sign-attempts | 创建记录 |
| POST | /api/sign-attempts/:id/conclusion | 处理结论 |

### 复盘标签

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/review-tags | 复盘标签列表 |
| POST | /api/review-tags | 创建标签 |
| PUT | /api/review-tags/:id | 更新标签 |
| POST | /api/review-tags/:id/archive | 归档 |

### 规则配置

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/rules | 规则列表 |
| PUT | /api/rules/:id | 更新规则 |
| POST | /api/rules/:id/toggle | 启停规则 |

### 领域计算

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/calculate/failure-recurrence | 失败复发率计算 |
| GET | /api/calculate/first-delivery-score/:taskId | 首次成功率评分 |

### 统计与导出

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/statistics/summary | 指标汇总 |
| GET | /api/export/tasks | 导出配送任务 CSV |
| GET | /api/export/failure-reasons | 导出失败原因 CSV |
| GET | /api/export/reschedule-windows | 导出改约窗口 CSV |
| GET | /api/export/driver-shifts | 导出司机班次 CSV |

### 审计日志

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/audit | 审计记录查询 |

## 运行测试

```bash
npm test
```

## HTTP 请求示例

参考 `scripts/http-examples.http` 文件，包含所有 API 的请求示例。

## 环境变量

| 变量 | 默认值 | 描述 |
|------|--------|------|
| PORT | 3000 | 服务端口 |
| HOST | 0.0.0.0 | 服务地址 |
| DB_HOST | localhost | 数据库地址 |
| DB_PORT | 5432 | 数据库端口 |
| DB_NAME | address_failure_db | 数据库名称 |
| DB_USER | postgres | 数据库用户 |
| DB_PASSWORD | postgres | 数据库密码 |
| DB_POOL_MAX | 10 | 连接池最大连接数 |
| NODE_ENV | development | 运行环境 |
