# Restaurant OS 研发进度

## 已完成 ✅

### Phase 1: 基础设施
- [x] 目录结构创建
- [x] config.py - 环境配置
- [x] models/schemas.py - 数据模型
- [x] services/sms.py - SMS 服务
- [x] services/weather.py - 天气服务
- [x] services/email.py - 邮件服务
- [x] services/maps.py - 地图服务
- [x] services/nova_llm.py - Nova LLM

### Phase 2: Nova Act 集成
- [x] nova/base.py - Nova Act 客户端
- [x] agents/platform.py - 平台抓取 Agent

### Phase 3: 业务逻辑
- [x] agents/analytics.py - 分析 Agent
- [x] agents/orchestrator.py - 编排器
- [x] main.py - 主程序和 API

### Phase 4: 采购流程
- [x] agents/inventory.py - 库存 Agent
- [x] data/suppliers.json - 供应商数据

### 配置文件
- [x] requirements.txt
- [x] .env.example
- [x] README.md
- [x] PROGRESS.md
- [x] .gitignore

### 部署
- [x] GitHub 仓库创建并同步
- [x] AWS Lightsail 部署 (35.162.253.176:8000)
- [x] systemd 服务配置
- [x] API Keys 配置完成

## 访问地址 🌐

- **API**: http://35.162.253.176:8000
- **文档**: http://35.162.253.176:8000/docs
- **GitHub**: https://github.com/415geek/restaurant-os

## API 端点 📡

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/health` | 健康检查 |
| POST | `/test/daily_summary` | 每日汇总 |
| POST | `/test/weather_check` | 天气检查 |
| POST | `/test/review_scan` | 评论扫描 |
| POST | `/sms` | Twilio Webhook |

## SMS 指令 📱

- `汇总` - 获取每日营业汇总
- `订3箱餐盒,10磅猪肉` - 下单
- `取消` - 取消订单
- `路线` - 获取采购路线

## 服务器管理 🔧

```bash
# SSH 连接
ssh -i ~/Downloads/LightsailDefaultKey-us-west-2\ \(1\).pem ubuntu@35.162.253.176

# 查看日志
journalctl -u restaurant-os -f

# 重启服务
sudo systemctl restart restaurant-os

# 查看状态
sudo systemctl status restaurant-os
```
