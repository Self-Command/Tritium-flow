---
title: test
createTime: '2026/04/23 23:35:13'
article: true
draft: false
sidebarTitle: t
---

## 一、准备工作

安装 Certbot 及 Nginx 插件：

# Ubuntu / Debian
```shell
sudo apt install certbot python3-certbot-nginx -y
```

# CentOS / RHEL
```shell
sudo dnf install certbot python3-certbot-nginx -y
```

# Arch Linux
```shell
sudo pacman -S certbot certbot-nginx
```


要求：
- 已安装并运行 Nginx
- 域名已解析到当前服务器 IP
- 80 端口可访问（用于验证）

---

## 二、生成 SSL 证书

### 方式一：自动申请 + 自动配置（推荐）

```shell
certbot --nginx -d example.com -d www.example.com
```

作用：

- 自动完成域名验证
- 自动申请证书
- 自动修改 Nginx 配置启用 HTTPS
- 自动配置 HTTP → HTTPS 重定向（通常会提示选择）

适用场景：

- 快速部署
- 配置结构标准的 Nginx

---

### 方式二：只申请证书（不修改配置）

```shell
certbot certonly --nginx -d example.com
```

说明：

- 使用 Nginx 完成域名验证
- 不会修改 Nginx 配置
- 证书生成路径：

```shell
/etc/letsencrypt/live/你的域名/
```

需要手动配置 Nginx：

```nginx
server {
    listen 443 ssl;
    server_name example.com;

    ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;
}

```
---

### 方式三：webroot 模式（推荐进阶）

```shell
certbot certonly --webroot -w /var/www/html -d example.com
```

说明：

- 使用网站目录进行验证
- 不依赖 Nginx 配置结构
- 更适合自动化 / 容器环境

---

## 三、自动续期

测试续期：

```shell
certbot renew --dry-run
```

自动续期（系统通常已自带定时任务，也可手动添加）：

```shell
crontab -e
```

添加：
```shell
 certbot renew --quiet && systemctl reload nginx
```


---

## 四、关键知识点

- `--nginx` 是验证插件，不等于“修改配置”
- 是否修改 Nginx 配置由是否使用 `certonly` 决定

推荐策略：

- 快速部署：certbot --nginx
- 手动控制：certbot certonly
- 自动化 / 容器：webroot 模式

---

## 五、常见问题

1. 申请失败

检查：

- 域名是否解析正确
- 80 端口是否开放
- Nginx 是否正常运行

2. Nginx 配置未生效

nginx -t
systemctl reload nginx

3. 证书路径错误

ls /etc/letsencrypt/live/


![img-20260423-233649-579-tq7498.png](<./../_attachments/preview/test/img-20260423-233649-579-tq7498.png>)
