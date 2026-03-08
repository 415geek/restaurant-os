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
ssh -i "$KEY" -o StrictHostKeyChecking=no "$SERVER" << EOF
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

# 4. 安装 Nginx
echo "步骤4: 安装 Nginx..."
ssh -i "$KEY" "$SERVER" << EOF
    sudo apt-get update -y
    sudo apt-get install -y nginx
    sudo systemctl enable nginx
EOF

# 5. 配置 Nginx 反向代理（HTTP，用于 certbot 验证）
echo "步骤5: 配置 Nginx..."
ssh -i "$KEY" "$SERVER" << EOF
    sudo tee /etc/nginx/sites-available/$DOMAIN > /dev/null << 'EOFNGINX'
server {
    listen 80;
    server_name $DOMAIN;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 120s;
    }
}
EOFNGINX

    sudo ln -sf /etc/nginx/sites-available/$DOMAIN /etc/nginx/sites-enabled/$DOMAIN
    sudo rm -f /etc/nginx/sites-enabled/default
    sudo nginx -t && sudo systemctl reload nginx
EOF

# 6. 申请 SSL 证书（Let's Encrypt）
echo "步骤6: 配置 SSL 证书..."
ssh -i "$KEY" "$SERVER" << EOF
    sudo apt-get install -y certbot python3-certbot-nginx
    sudo certbot --nginx \
        -d $DOMAIN \
        --non-interactive \
        --agree-tos \
        --email admin@maxwelllai.com \
        --redirect
    # 自动续期（certbot 安装时已添加 cron/systemd timer，此处验证）
    sudo systemctl status certbot.timer || sudo certbot renew --dry-run
EOF

# 7. 开放防火墙端口（Lightsail 需在控制台手动开放 80/443，脚本提示）
echo ""
echo "=== 部署完成 ==="
echo ""
echo "✅ 访问地址: https://$DOMAIN"
echo "✅ API 文档: https://$DOMAIN/docs"
echo "✅ 健康检查: https://$DOMAIN/health"
echo ""
echo "⚠️  请确认 AWS Lightsail 防火墙已开放以下端口："
echo "   - HTTP  (80)"
echo "   - HTTPS (443)"
echo "   控制台: https://lightsail.aws.amazon.com → 实例 → 网络 → 防火墙规则"
echo ""
echo "查看日志: ssh -i \"$KEY\" $SERVER 'journalctl -u restaurant-os -f'"
