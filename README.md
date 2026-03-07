# Restaurant OS (RestOS)

**"Your restaurant, now programmable"**

餐厅老板通过短信与AI对话，自动完成营业汇总、智能预警、供应商下单、外卖操作、评论回复。

## 架构

```
┌─────────────────────────────────────────────────────────┐
│                    Restaurant OS                         │
├─────────────────────────────────────────────────────────┤
│  ┌─────────┐    ┌─────────────┐    ┌─────────┐         │
│  │ Triggers│───▶│ Orchestrator│◀──▶│  Owner  │         │
│  └─────────┘    └──────┬──────┘    │  (SMS)  │         │
│                        ▼                               │
│                ┌───────────────┐                       │
│                │  Agent Router │                       │
│                └───────┬───────┘                       │
│         ┌──────────────┼──────────────┐                │
│         ▼              ▼              ▼                │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│   │Analytics │  │Inventory │  │ Platform │            │
│   │  Agent   │  │  Agent   │  │  Agent   │            │
│   └──────────┘  └──────────┘  └──────────┘            │
└─────────────────────────────────────────────────────────┘
```

## 安装

```bash
pip install -r requirements.txt
cp .env.example .env
# 编辑 .env 填入 API keys
```

## 运行

```bash
python main.py
```

## API

- `GET /health` - 健康检查
- `POST /test/{trigger}` - 手动触发 (daily_summary, weather_check, review_scan, order_test)
- `POST /sms` - Twilio 短信 Webhook

## SMS 指令

- `汇总` - 获取每日营业汇总
- `订3箱餐盒,10磅猪肉` - 下单
- `取消` - 取消订单
- `路线` - 获取采购路线

## 进度

见 `PROGRESS.md`
