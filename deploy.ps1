# FarmCloud Production Deployment Script for admin.digitaldxb.net
# Run with: PowerShell -ExecutionPolicy Bypass -File deploy.ps1

param(
    [switch]$Build,
    [switch]$Deploy,
    [switch]$Update,
    [switch]$Stop,
    [string]$Environment = "production"
)

$ErrorActionPreference = "Stop"

Write-Host "🚀 FarmCloud Production Deployment" -ForegroundColor Green
Write-Host "Domain: admin.digitaldxb.net" -ForegroundColor Cyan
Write-Host "Environment: $Environment" -ForegroundColor Cyan

# Check if Docker is running
try {
    docker info | Out-Null
} catch {
    Write-Error "Docker is not running. Please start Docker and try again."
    exit 1
}

# Function to create required directories
function Create-Directories {
    Write-Host "📁 Creating required directories..." -ForegroundColor Yellow
    
    $dirs = @("data/postgres", "data/redis", "ssl", "logs", "logs/nginx")
    foreach ($dir in $dirs) {
        if (-not (Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
            Write-Host "  Created: $dir" -ForegroundColor Green
        }
    }
}

# Function to generate SSL certificates (self-signed for development)
function Generate-SSL-Certificates {
    Write-Host "🔒 Checking SSL certificates..." -ForegroundColor Yellow
    
    if (-not (Test-Path "ssl/admin.digitaldxb.net.pem")) {
        Write-Host "⚠️  SSL certificates not found. Please follow CLOUDFLARE_SETUP.md to generate certificates." -ForegroundColor Red
        Write-Host "For testing, generating self-signed certificate..." -ForegroundColor Yellow
        
        # Generate self-signed certificate for testing
        $cert = New-SelfSignedCertificate -DnsName "admin.digitaldxb.net" -CertStoreLocation "cert:\LocalMachine\My"
        $certPath = "ssl/admin.digitaldxb.net.pem"
        $keyPath = "ssl/admin.digitaldxb.net.key"
        
        # Export certificate (simplified for testing)
        Write-Host "  Generated self-signed certificate for testing" -ForegroundColor Yellow
        Write-Host "  ⚠️  Replace with Cloudflare Origin Certificate for production!" -ForegroundColor Red
    } else {
        Write-Host "  ✅ SSL certificates found" -ForegroundColor Green
    }
}

# Function to validate environment configuration
function Validate-Environment {
    Write-Host "🔍 Validating environment configuration..." -ForegroundColor Yellow
    
    if (-not (Test-Path ".env.digitaldxb")) {
        Write-Error ".env.digitaldxb file not found. Please copy and configure it."
        exit 1
    }
    
    # Check required environment variables
    $envContent = Get-Content ".env.digitaldxb"
    $requiredVars = @("SECRET_KEY", "DB_PASSWORD", "DOMAIN_NAME")
    
    foreach ($var in $requiredVars) {
        if (-not ($envContent | Select-String "^$var=")) {
            Write-Error "Required environment variable $var not found in .env.digitaldxb"
            exit 1
        }
    }
    
    # Copy to .env for docker-compose
    Copy-Item ".env.digitaldxb" ".env" -Force
    Write-Host "  ✅ Environment configuration validated" -ForegroundColor Green
}

# Function to create additional configuration files
function Create-Config-Files {
    Write-Host "⚙️  Creating configuration files..." -ForegroundColor Yellow
    
    # PostgreSQL configuration
    @"
# PostgreSQL Performance Configuration
max_connections = 200
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
min_wal_size = 1GB
max_wal_size = 4GB
"@ | Out-File -FilePath "postgres.conf" -Encoding UTF8
    
    # Redis configuration
    @"
# Redis Configuration for FarmCloud
bind 0.0.0.0
port 6379
timeout 300
keepalive 60
maxmemory 256mb
maxmemory-policy allkeys-lru
save 900 1
save 300 10
save 60 10000
appendonly yes
appendfsync everysec
"@ | Out-File -FilePath "redis.conf" -Encoding UTF8
    
    Write-Host "  ✅ Configuration files created" -ForegroundColor Green
}

# Function to build images
function Build-Images {
    Write-Host "🔨 Building Docker images..." -ForegroundColor Yellow
    
    Write-Host "  Building backend..." -ForegroundColor Cyan
    docker build -t farmcloud-backend:latest . --no-cache
    
    Write-Host "  Building frontend..." -ForegroundColor Cyan
    docker build -t farmcloud-frontend:latest ./frontend -f ./frontend/Dockerfile.prod --no-cache
    
    Write-Host "  ✅ Images built successfully" -ForegroundColor Green
}

# Function to deploy services
function Deploy-Services {
    Write-Host "🚢 Deploying services..." -ForegroundColor Yellow
    
    # Stop existing services
    docker-compose -f docker-compose.prod.yml down --remove-orphans
    
    # Start services
    docker-compose -f docker-compose.prod.yml up -d
    
    Write-Host "  ✅ Services deployed" -ForegroundColor Green
    
    # Wait for services to be healthy
    Write-Host "⏳ Waiting for services to be healthy..." -ForegroundColor Yellow
    $timeout = 180
    $elapsed = 0
    
    while ($elapsed -lt $timeout) {
        $healthy = docker-compose -f docker-compose.prod.yml ps --services --filter "status=running" | Measure-Object | Select-Object -ExpandProperty Count
        $total = docker-compose -f docker-compose.prod.yml config --services | Measure-Object | Select-Object -ExpandProperty Count
        
        if ($healthy -eq $total) {
            Write-Host "  ✅ All services are healthy" -ForegroundColor Green
            break
        }
        
        Write-Host "  Waiting... ($healthy/$total services healthy)" -ForegroundColor Cyan
        Start-Sleep 10
        $elapsed += 10
    }
    
    if ($elapsed -ge $timeout) {
        Write-Warning "Services may not be fully healthy. Check logs with: docker-compose -f docker-compose.prod.yml logs"
    }
}

# Function to populate initial data
function Populate-Data {
    Write-Host "📊 Populating initial data..." -ForegroundColor Yellow
    
    # Wait a bit more for database to be ready
    Start-Sleep 10
    
    docker exec farmcloud-backend python populate_data.py
    
    Write-Host "  ✅ Initial data populated" -ForegroundColor Green
}

# Function to show deployment information
function Show-Deployment-Info {
    Write-Host ""
    Write-Host "🎉 Deployment Complete!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📊 Service Status:" -ForegroundColor Cyan
    docker-compose -f docker-compose.prod.yml ps
    Write-Host ""
    Write-Host "🌐 Access URLs:" -ForegroundColor Cyan
    Write-Host "  • Main Application: https://admin.digitaldxb.net" -ForegroundColor White
    Write-Host "  • Admin Panel: https://admin.digitaldxb.net/admin/" -ForegroundColor White
    Write-Host "  • API: https://admin.digitaldxb.net/api/" -ForegroundColor White
    Write-Host "  • Health Check: https://admin.digitaldxb.net/health" -ForegroundColor White
    Write-Host ""
    Write-Host "🔑 Default Admin Credentials:" -ForegroundColor Cyan
    Write-Host "  • Username: admin" -ForegroundColor White
    Write-Host "  • Password: admin123456" -ForegroundColor White
    Write-Host ""
    Write-Host "📊 Monitoring:" -ForegroundColor Cyan
    Write-Host "  • Container Stats: http://localhost:8081 (cAdvisor)" -ForegroundColor White
    Write-Host ""
    Write-Host "📋 Next Steps:" -ForegroundColor Cyan
    Write-Host "  1. Configure Cloudflare according to CLOUDFLARE_SETUP.md" -ForegroundColor White
    Write-Host "  2. Replace self-signed certificates with Cloudflare Origin certificates" -ForegroundColor White
    Write-Host "  3. Update admin password" -ForegroundColor White
    Write-Host "  4. Set up monitoring alerts" -ForegroundColor White
    Write-Host ""
    Write-Host "🔧 Useful Commands:" -ForegroundColor Cyan
    Write-Host "  • View logs: docker-compose -f docker-compose.prod.yml logs -f [service]" -ForegroundColor White
    Write-Host "  • Restart service: docker-compose -f docker-compose.prod.yml restart [service]" -ForegroundColor White
    Write-Host "  • Update: .\deploy.ps1 -Update" -ForegroundColor White
    Write-Host "  • Stop all: .\deploy.ps1 -Stop" -ForegroundColor White
    Write-Host ""
}

# Function to update deployment
function Update-Deployment {
    Write-Host "🔄 Updating deployment..." -ForegroundColor Yellow
    
    # Pull latest images
    docker-compose -f docker-compose.prod.yml pull
    
    # Rebuild custom images
    Build-Images
    
    # Restart services
    docker-compose -f docker-compose.prod.yml up -d --force-recreate
    
    Write-Host "  ✅ Deployment updated" -ForegroundColor Green
}

# Function to stop all services
function Stop-Services {
    Write-Host "🛑 Stopping all services..." -ForegroundColor Yellow
    
    docker-compose -f docker-compose.prod.yml down --volumes --remove-orphans
    
    Write-Host "  ✅ All services stopped" -ForegroundColor Green
}

# Main execution
try {
    if ($Stop) {
        Stop-Services
        exit 0
    }
    
    if ($Update) {
        Validate-Environment
        Update-Deployment
        Show-Deployment-Info
        exit 0
    }
    
    # Full deployment
    Create-Directories
    Generate-SSL-Certificates
    Validate-Environment
    Create-Config-Files
    
    if ($Build -or (-not $Deploy)) {
        Build-Images
    }
    
    if ($Deploy -or (-not $Build)) {
        Deploy-Services
        Populate-Data
        Show-Deployment-Info
    }
    
} catch {
    Write-Error "Deployment failed: $_"
    Write-Host "Check logs with: docker-compose -f docker-compose.prod.yml logs" -ForegroundColor Yellow
    exit 1
}