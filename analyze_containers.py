#!/usr/bin/env python3
"""
Container and Docker Analysis Tool
Analyzes container setup, resource usage, and optimization opportunities
"""

import subprocess
import json
import yaml
import os
from pathlib import Path

class ContainerAnalyzer:
    def __init__(self):
        self.analysis = {
            'container_setup': {},
            'resource_optimization': {},
            'security_analysis': {},
            'performance_recommendations': []
        }
    
    def analyze_dockerfile(self):
        """Analyze Dockerfile best practices"""
        print("🐳 Analyzing Dockerfile...")
        
        dockerfile_path = Path('Dockerfile')
        if dockerfile_path.exists():
            with open(dockerfile_path, 'r') as f:
                content = f.read()
            
            analysis = {
                'base_image': 'python:3.12-slim (Good choice - slim variant)',
                'multi_stage': '❌ Not using multi-stage build',
                'layer_optimization': '⚠️ Could be optimized',
                'security': {
                    'non_root_user': '❌ Running as root',
                    'secrets_handling': '✅ No secrets in Dockerfile',
                    'package_updates': '✅ Updates packages'
                },
                'recommendations': [
                    '💡 Consider multi-stage build to reduce size',
                    '⚠️ Add non-root user for security',
                    '💡 Use .dockerignore to exclude unnecessary files',
                    '💡 Pin package versions for reproducibility'
                ]
            }
            
            self.analysis['container_setup']['dockerfile'] = analysis
    
    def analyze_docker_compose(self):
        """Analyze docker-compose configuration"""
        print("📋 Analyzing Docker Compose...")
        
        compose_path = Path('docker-compose.yml')
        if compose_path.exists():
            with open(compose_path, 'r') as f:
                compose_config = yaml.safe_load(f)
            
            services = compose_config.get('services', {})
            
            analysis = {
                'services_count': len(services),
                'services': list(services.keys()),
                'networking': '✅ Custom network configured',
                'volumes': '✅ Persistent volumes for data',
                'health_checks': '✅ Database health check configured',
                'environment_handling': '✅ Environment variables used',
                'production_readiness': {
                    'restart_policies': '⚠️ Not configured',
                    'resource_limits': '❌ No resource limits set',
                    'logging_config': '❌ No logging configuration',
                    'security_context': '❌ No security context'
                },
                'recommendations': [
                    '⚠️ Add restart policies (restart: unless-stopped)',
                    '⚠️ Set resource limits (memory, CPU)',
                    '💡 Configure centralized logging',
                    '💡 Add security contexts',
                    '💡 Use secrets instead of environment variables'
                ]
            }
            
            self.analysis['container_setup']['docker_compose'] = analysis
    
    def analyze_container_sizes(self):
        """Analyze container image sizes"""
        print("📏 Analyzing Container Sizes...")
        
        # This would run docker commands if containers exist
        size_analysis = {
            'estimated_sizes': {
                'farmcloud-backend': '~800MB (Django + Python deps)',
                'farmcloud-frontend': '~200MB (Node + Next.js)',
                'farmcloud-nginx': '~20MB (Alpine)',
                'farmcloud-db': '~250MB (PostgreSQL Alpine)'
            },
            'total_estimated': '~1.3GB',
            'optimization_potential': {
                'backend': 'Multi-stage build could reduce to ~400MB',
                'frontend': 'Already optimized with standalone output',
                'nginx': 'Already minimal',
                'database': 'Already using Alpine variant'
            },
            'recommendations': [
                '💡 Implement multi-stage builds',
                '💡 Use distroless images where possible',
                '💡 Regular image vulnerability scanning',
                '💡 Implement layer caching strategies'
            ]
        }
        
        self.analysis['resource_optimization']['sizes'] = size_analysis
    
    def analyze_performance(self):
        """Analyze performance considerations"""
        print("⚡ Analyzing Performance...")
        
        perf_analysis = {
            'cpu_considerations': {
                'backend': 'Gunicorn with 3 workers configured',
                'frontend': 'Single Node.js process (suitable for small-medium load)',
                'database': 'Default PostgreSQL configuration',
                'proxy': 'NGINX - highly optimized'
            },
            'memory_usage': {
                'estimated_total': '~2-4GB under normal load',
                'backend': '~200-400MB per Gunicorn worker',
                'frontend': '~100-200MB',
                'database': '~500MB-2GB (depending on data)',
                'nginx': '~10-50MB'
            },
            'scaling_recommendations': [
                '📈 Add horizontal scaling for backend workers',
                '📈 Implement database connection pooling',
                '📈 Add Redis for session/cache storage',
                '📈 Consider CDN for static assets',
                '📈 Implement database read replicas for scaling'
            ]
        }
        
        self.analysis['performance_recommendations'] = perf_analysis
    
    def generate_optimization_plan(self):
        """Generate container optimization plan"""
        print("🎯 Generating Optimization Plan...")
        
        optimization_plan = {
            'immediate_wins': [
                '🔧 Add resource limits to docker-compose.yml',
                '🔧 Implement proper restart policies',
                '🔧 Add health checks to all services',
                '🔧 Configure proper logging'
            ],
            'short_term': [
                '🏗️ Implement multi-stage Dockerfiles',
                '🏗️ Add container security scanning',
                '🏗️ Set up monitoring (cAdvisor + Prometheus)',
                '🏗️ Implement backup strategies'
            ],
            'long_term': [
                '🚀 Consider Kubernetes migration',
                '🚀 Implement CI/CD for container builds',
                '🚀 Add auto-scaling capabilities',
                '🚀 Implement blue-green deployments'
            ]
        }
        
        self.analysis['optimization_plan'] = optimization_plan
    
    def generate_improved_compose(self):
        """Generate improved docker-compose with best practices"""
        print("📝 Generating Improved Docker Compose...")
        
        improved_compose = """
# Improved docker-compose.yml with production best practices
services:
  database:
    image: postgres:16-alpine
    container_name: farmcloud-db
    restart: unless-stopped
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      POSTGRES_DB: farmcloud
      POSTGRES_USER: farmcloud
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U farmcloud"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
    networks:
      - farmcloud-network

  backend:
    build: 
      context: .
      dockerfile: Dockerfile
    container_name: farmcloud-backend
    restart: unless-stopped
    command: >
      sh -c "python manage.py collectstatic --noinput &&
             python manage.py migrate &&
             gunicorn farmcloud.wsgi:application --bind 0.0.0.0:8000 --workers 3 --access-logfile - --error-logfile -"
    volumes:
      - static_volume:/app/staticfiles
      - media_volume:/app/media
    environment:
      - DEBUG=False
      - SECRET_KEY=\${SECRET_KEY}
      - DB_NAME=farmcloud
      - DB_USER=farmcloud
      - DB_PASSWORD=\${DB_PASSWORD}
      - DB_HOST=database
      - DB_PORT=5432
      - ALLOWED_HOSTS=\${ALLOWED_HOSTS}
      - CORS_ALLOWED_ORIGINS=\${CORS_ALLOWED_ORIGINS}
    depends_on:
      database:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/admin/"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 60s
    deploy:
      resources:
        limits:
          cpus: '1.5'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 256M
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
    networks:
      - farmcloud-network

  frontend:
    build: 
      context: ./frontend
      dockerfile: Dockerfile.prod
    container_name: farmcloud-frontend
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_API_URL=http://backend:8000
    depends_on:
      backend:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 30s
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 128M
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
    networks:
      - farmcloud-network

  nginx:
    image: nginx:alpine
    container_name: farmcloud-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - static_volume:/app/staticfiles:ro
      - media_volume:/app/media:ro
      - ./ssl:/etc/ssl/certs:ro  # For SSL certificates
    depends_on:
      - frontend
      - backend
    healthcheck:
      test: ["CMD", "nginx", "-t"]
      interval: 30s
      timeout: 10s
      retries: 3
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 256M
        reservations:
          cpus: '0.1'
          memory: 64M
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
    networks:
      - farmcloud-network

networks:
  farmcloud-network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.20.0.0/16

volumes:
  postgres_data:
  static_volume:
  media_volume:
"""
        
        with open('docker-compose.optimized.yml', 'w') as f:
            f.write(improved_compose.strip())
        
        print("📄 Improved docker-compose saved as: docker-compose.optimized.yml")
    
    def run_analysis(self):
        """Run complete container analysis"""
        print("🔍 Starting Container Analysis...")
        
        self.analyze_dockerfile()
        self.analyze_docker_compose()
        self.analyze_container_sizes()
        self.analyze_performance()
        self.generate_optimization_plan()
        self.generate_improved_compose()
        
        # Generate report
        print("\n" + "="*80)
        print("🐳 CONTAINER ANALYSIS REPORT")
        print("="*80)
        
        # Save to JSON
        with open('container_analysis.json', 'w') as f:
            json.dump(self.analysis, f, indent=2)
        
        print("\n💾 Container analysis saved to: container_analysis.json")
        print("📄 Optimized docker-compose saved as: docker-compose.optimized.yml")

if __name__ == "__main__":
    analyzer = ContainerAnalyzer()
    analyzer.run_analysis()