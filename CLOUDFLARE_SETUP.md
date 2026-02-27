# Cloudflare Configuration for admin.digitaldxb.net

## 🌐 DNS Configuration

### Required DNS Records

1. **A Record for admin subdomain:**
   ```
   Type: A
   Name: admin
   Content: [Your Server IP Address]
   Proxy status: ✅ Proxied (Orange Cloud)
   TTL: Auto
   ```

2. **AAAA Record (if you have IPv6):**
   ```
   Type: AAAA
   Name: admin
   Content: [Your Server IPv6 Address]
   Proxy status: ✅ Proxied (Orange Cloud)
   TTL: Auto
   ```

## 🔒 SSL/TLS Configuration

### SSL/TLS Settings
1. Navigate to **SSL/TLS** > **Overview**
2. Set encryption mode: **Full (strict)**
3. Enable **Always Use HTTPS**: ✅ On

### Edge Certificates
1. Go to **SSL/TLS** > **Edge Certificates**
2. Enable **Always Use HTTPS**: ✅ On
3. Enable **HTTP Strict Transport Security (HSTS)**:
   - ✅ Enable HSTS
   - Max Age Header: 12 months
   - ✅ Include subdomains
   - ✅ Preload
4. Enable **Minimum TLS Version**: TLS 1.2

### Origin Certificates (Recommended)
1. Go to **SSL/TLS** > **Origin Server**
2. Click **Create Certificate**
3. Choose:
   - Let Cloudflare generate a private key and CSR
   - Hostnames: `admin.digitaldxb.net`
   - Certificate Validity: 15 years
4. **Copy the certificate and private key**
5. Save them as:
   - Certificate: `ssl/admin.digitaldxb.net.pem`
   - Private Key: `ssl/admin.digitaldxb.net.key`

## 🛡️ Security Configuration

### Security Level
1. Go to **Security** > **Settings**
2. Set Security Level: **High**
3. Enable **Bot Fight Mode**: ✅ On

### WAF (Web Application Firewall)
1. Navigate to **Security** > **WAF**
2. Enable **WAF Managed Rules**: ✅ On
3. Add custom rules:

```
Rule 1 - Block Admin Access from Untrusted Countries
Expression: (http.request.uri.path contains "/admin/" and ip.geoip.country ne "AE" and ip.geoip.country ne "US")
Action: Block

Rule 2 - Rate Limiting for Admin
Expression: (http.request.uri.path contains "/admin/")
Action: Rate Limit (10 requests per minute)

Rule 3 - Block Common Attack Patterns
Expression: (http.request.uri.query contains "union select" or http.request.uri.query contains "script" or http.request.uri.query contains "../")
Action: Block
```

### Page Rules
1. Go to **Rules** > **Page Rules**
2. Add these rules:

```
Rule 1: admin.digitaldxb.net/admin/*
Settings:
- Security Level: High
- Cache Level: Bypass
- Disable Performance Features

Rule 2: admin.digitaldxb.net/api/*
Settings:
- Cache Level: Standard
- Edge Cache TTL: 5 minutes
- Browser Cache TTL: 5 minutes

Rule 3: admin.digitaldxb.net/static/*
Settings:
- Cache Level: Standard
- Edge Cache TTL: 1 month
- Browser Cache TTL: 1 month
```

## ⚡ Performance Configuration

### Speed Settings
1. Navigate to **Speed** > **Optimization**
2. Enable:
   - ✅ Auto Minify (JavaScript, CSS, HTML)
   - ✅ Brotli Compression
   - ✅ Enhanced HTTP/2 Prioritization

### Caching
1. Go to **Caching** > **Configuration**
2. Set Caching Level: **Standard**
3. Browser Cache TTL: **4 hours**
4. Enable **Development Mode** temporarily during deployment

### Cache Rules (Optional - Advanced)
```
Rule 1: Static Assets Long-term Caching
Expression: (http.request.uri.path matches ".*\.(css|js|png|jpg|jpeg|gif|ico|svg|woff|woff2)$")
Settings:
- Cache Status: Cache Everything
- Edge TTL: 1 month
- Browser TTL: 1 month

Rule 2: API Caching
Expression: (http.request.uri.path matches "^/api/(customers|animals|breeds|offers)/$" and http.request.method eq "GET")
Settings:
- Cache Status: Cache Everything
- Edge TTL: 5 minutes
- Browser TTL: 1 minute
```

## 🌍 Network Configuration

### HTTP/3
1. Go to **Network**
2. Enable **HTTP/3 (with QUIC)**: ✅ On
3. Enable **0-RTT Connection Resumption**: ✅ On

### IPv6
1. Enable **IPv6 Compatibility**: ✅ On

## 📊 Analytics & Monitoring

### Analytics
1. Enable **Web Analytics**: ✅ On
2. Set up **Real User Monitoring** for performance insights

### Notifications
1. Go to **Notifications**
2. Set up alerts for:
   - Origin Error Rate increases
   - Traffic anomalies
   - Security events

## 🔧 Additional Security Headers

### Transform Rules (Headers)
Add these response headers:

```
Rule: Security Headers for admin.digitaldxb.net
Expression: (http.request.uri.path contains "/")
Response Headers:
- X-Robots-Tag: noindex, nofollow
- X-Content-Type-Options: nosniff
- Referrer-Policy: strict-origin-when-cross-origin
- Permissions-Policy: geolocation=(), microphone=(), camera=()
```

## 📋 Deployment Checklist

### Before Deployment:
- [ ] DNS records configured and proxied
- [ ] SSL certificates generated and saved
- [ ] Security rules configured
- [ ] Performance settings optimized

### During Deployment:
- [ ] Enable Development Mode in Cloudflare
- [ ] Deploy application with new domain configuration
- [ ] Test all endpoints
- [ ] Verify SSL/HTTPS working

### After Deployment:
- [ ] Disable Development Mode
- [ ] Test from different locations
- [ ] Monitor analytics for issues
- [ ] Set up monitoring alerts

## 🚨 Security Monitoring

### Key Metrics to Monitor:
- Request volume and patterns
- Geographic distribution of requests
- Error rates and types
- Security threats blocked
- SSL certificate status

### Regular Tasks:
- Review security events weekly
- Update WAF rules as needed
- Monitor certificate expiration
- Review access logs for anomalies

## 📞 Emergency Procedures

### In case of attack:
1. Enable **Under Attack Mode** in Security Settings
2. Temporarily block affected regions in WAF
3. Enable **I'm Under Attack Mode** page
4. Contact support if needed

### Performance Issues:
1. Check **Analytics** for traffic patterns
2. Temporarily bypass cache if needed
3. Review **Page Rules** for conflicts
4. Enable **Development Mode** for debugging

---

## 🔑 Quick Reference

**Domain**: admin.digitaldxb.net  
**SSL Mode**: Full (Strict)  
**Security Level**: High  
**Caching**: Standard with custom rules  
**Monitoring**: Web Analytics + Notifications  

Remember to update your `.env` file with the correct domain settings before deployment!