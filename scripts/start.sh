#!/bin/bash
set -e

echo "=== 地址失败复发分析服务 - 启动脚本 ==="

echo "1. 检查依赖..."
if ! command -v node &> /dev/null; then
    echo "错误: 未找到 Node.js，请先安装 Node.js"
    exit 1
fi

echo "2. 安装依赖..."
npm install

echo "3. 检查数据库连接..."
if ! command -v docker &> /dev/null; then
    echo "提示: 未找到 Docker，请确保 PostgreSQL 已在 localhost:5432 运行"
else
    echo "启动 PostgreSQL 容器..."
    docker-compose up -d
    echo "等待数据库就绪..."
    sleep 5
fi

echo "4. 初始化数据库..."
npm run db:init

echo "5. 插入 seed 数据..."
npm run db:seed

echo "6. 启动服务..."
npm run dev
