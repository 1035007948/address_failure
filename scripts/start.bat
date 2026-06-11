@echo off
echo === 地址失败复发分析服务 - 启动脚本 ===

echo 1. 检查依赖...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo 错误: 未找到 Node.js，请先安装 Node.js
    exit /b 1
)

echo 2. 安装依赖...
call npm install

echo 3. 检查数据库连接...
echo 提示: 请确保 PostgreSQL 已在 localhost:5432 运行

echo 4. 初始化数据库...
call npm run db:init

echo 5. 插入 seed 数据...
call npm run db:seed

echo 6. 启动服务...
call npm run dev
