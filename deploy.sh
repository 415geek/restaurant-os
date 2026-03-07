#!/bin/bash
# Restaurant OS 部署脚本

KEY="/Users/c8geek/Downloads/LightsailDefaultKey-us-west-2 (1).pem"
SERVER="ubuntu@35.162.253.176"
REPO="https://github.com/c8geek/restaurant-os.git"
APP_DIR="/home/ubuntu/restaurant-os"
DOMAIN="restaurantos.maxwelllai.com"

echo "=== 部署 Restaurant OS ==="

# 1. 拉取代码
echo "步骤1: 拉取代码..."
ssh -i "$KEY" -o StrictHostKeyChecking=no "$SERVER" << 'EOF'
    if [ ! -d "$APP_DIR" ]; then
        git clone "$REPO" "$APP_DIR"
    else
        cd "$APP_DIR" && git pull
    fi
EOF

# 2. 安装依赖
echo "步骤2: 安装依赖..."
ssh -i "$KEY" "$SERVER" << EOF
    cd $APP_DIR
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
EOF

# 3. 配置 systemd 服务
echo "步骤3: 配置服务..."
ssh -i "$KEY" "$SERVER" << EOF
    sudo tee /etc/systemd/system/restaurant-os.service > /dev/null << 'EOFSVC'
[Unit]
Description=Restaurant OS
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=$APP_DIR
Environment="PATH=$APP_DIR/venv/bin"
ExecStart=$APP_DIR/venv/bin/python main.py
Restart=always

[Install]
WantedBy=multi-user.target
EOFSVC

    sudo systemctl daemon-reload
    sudo systemctl enable restaurant-os
    sudo systemctl restart restaurant-os
EOF

echo "=== 部署完成 ==="
echo "访问: https://$DOMAIN/health"
echo "查看日志: ssh -i $KEY $SERVER 'journalctl -u restaurant-os -f'"
