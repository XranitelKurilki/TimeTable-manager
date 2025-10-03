# Настройка HTTPS для продакшена

## 1. Использование Let's Encrypt (рекомендуется)

### Установка Certbot
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install certbot python3-certbot-nginx

# CentOS/RHEL
sudo yum install certbot python3-certbot-nginx
```

### Получение SSL сертификата
```bash
# Для домена example.com
sudo certbot --nginx -d example.com -d www.example.com

# Автоматическое обновление
sudo crontab -e
# Добавить строку:
0 12 * * * /usr/bin/certbot renew --quiet
```

## 2. Настройка Nginx

### Конфигурация /etc/nginx/sites-available/timetable-manager
```nginx
server {
    listen 80;
    server_name example.com www.example.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name example.com www.example.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Proxy to Next.js
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Активация конфигурации
```bash
sudo ln -s /etc/nginx/sites-available/timetable-manager /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 3. Настройка PM2 для продакшена

### Установка PM2
```bash
npm install -g pm2
```

### Конфигурация ecosystem.config.js
```javascript
module.exports = {
  apps: [{
    name: 'timetable-manager',
    script: 'npm',
    args: 'start',
    cwd: '/path/to/timetable-manager',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      DATABASE_PATH: '/var/timetable.sqlite',
      SESSION_PASSWORD: 'your-super-secret-session-password-at-least-32-characters-long',
      CSRF_SECRET: 'your-csrf-secret-key-change-in-production'
    },
    error_file: '/var/log/pm2/timetable-manager-error.log',
    out_file: '/var/log/pm2/timetable-manager-out.log',
    log_file: '/var/log/pm2/timetable-manager.log',
    time: true
  }]
};
```

### Запуск с PM2
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 4. Настройка файрвола

### UFW (Ubuntu)
```bash
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

### Firewalld (CentOS/RHEL)
```bash
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

## 5. Мониторинг и логирование

### Настройка логирования
```bash
# Создание директории для логов
sudo mkdir -p /var/log/timetable-manager
sudo chown www-data:www-data /var/log/timetable-manager

# Ротация логов
sudo nano /etc/logrotate.d/timetable-manager
```

### Содержимое /etc/logrotate.d/timetable-manager
```
/var/log/timetable-manager/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        pm2 reload timetable-manager
    endscript
}
```

## 6. Резервное копирование

### Скрипт резервного копирования
```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/backup/timetable-manager"
DATE=$(date +%Y%m%d_%H%M%S)
APP_DIR="/path/to/timetable-manager"

mkdir -p $BACKUP_DIR

# Backup database
cp $APP_DIR/var/timetable.sqlite $BACKUP_DIR/timetable_$DATE.sqlite

# Backup application files
tar -czf $BACKUP_DIR/app_$DATE.tar.gz -C $APP_DIR .

# Keep only last 30 days
find $BACKUP_DIR -name "*.sqlite" -mtime +30 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete
```

### Автоматическое резервное копирование
```bash
# Добавить в crontab
0 2 * * * /path/to/backup.sh
```

## 7. Проверка безопасности

### SSL Labs Test
- Перейдите на https://www.ssllabs.com/ssltest/
- Введите ваш домен для проверки SSL конфигурации

### Security Headers Test
- Перейдите на https://securityheaders.com/
- Проверьте ваши security headers

### Мониторинг
```bash
# Проверка статуса PM2
pm2 status

# Просмотр логов
pm2 logs timetable-manager

# Мониторинг ресурсов
pm2 monit
```

## 8. Переменные окружения для продакшена

Создайте файл `.env.production`:
```env
NODE_ENV=production
DATABASE_PATH=/var/timetable.sqlite
SESSION_PASSWORD=your-super-secret-session-password-at-least-32-characters-long
CSRF_SECRET=your-csrf-secret-key-change-in-production
```

## 9. Дополнительные меры безопасности

### Fail2Ban
```bash
# Установка
sudo apt install fail2ban

# Конфигурация
sudo nano /etc/fail2ban/jail.local
```

### Содержимое /etc/fail2ban/jail.local
```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 3

[nginx-http-auth]
enabled = true

[nginx-limit-req]
enabled = true
```

### Запуск Fail2Ban
```bash
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```
