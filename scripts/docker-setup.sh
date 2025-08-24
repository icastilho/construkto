#!/bin/bash

# Construkto Docker Setup and Management Script
# This script helps manage the Docker containers for the Construkto application

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="construkto"
COMPOSE_FILE="docker-compose.yml"
DEV_COMPOSE_FILE="docker-compose.dev.yml"
PROD_ENV_FILE=".env.production"
DEV_ENV_FILE=".env.development"

# Functions
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_dependencies() {
    print_info "Checking dependencies..."
    
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! docker compose version &> /dev/null; then
        print_error "Docker Compose is not available. Please install Docker with Compose plugin."
        exit 1
    fi
    
    print_success "Dependencies check passed!"
}

check_env_file() {
    local env_mode=$1
    local env_file=""
    
    if [ "$env_mode" = "production" ]; then
        env_file=$PROD_ENV_FILE
    else
        env_file=$DEV_ENV_FILE
    fi
    
    if [ ! -f ".env" ]; then
        if [ -f "$env_file" ]; then
            print_info "Copying $env_file to .env"
            cp "$env_file" .env
        else
            print_warning "No .env file found. Creating from template..."
            create_env_template "$env_mode"
        fi
    fi
}

create_env_template() {
    local mode=$1
    
    cat > .env << EOF
# Construkto Environment Configuration ($mode)
# Generated automatically - please customize

NODE_ENV=$mode
APP_VERSION=1.0.0
BUILD_TARGET=$mode

# Database
DB_PASSWORD=construkto_$(openssl rand -hex 16)
REDIS_PASSWORD=redis_$(openssl rand -hex 16)

# JWT Secrets
JWT_SECRET=$(openssl rand -hex 64)
JWT_REFRESH_SECRET=$(openssl rand -hex 64)

# Google Cloud (customize these)
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_CLOUD_STORAGE_BUCKET=your-bucket-name

# Application URLs
APP_URL=http://localhost
REACT_APP_API_BASE_URL=http://localhost:3000/api/v1

# Admin
PGADMIN_PASSWORD=admin_$(openssl rand -hex 8)

# Logging
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:80,http://localhost:3001
EOF

    print_success "Created .env file with random secrets"
    print_warning "Please review and customize the .env file before running the application"
}

wait_for_health() {
    local service=$1
    local max_attempts=30
    local attempt=1
    
    print_info "Waiting for $service to be healthy..."
    
    while [ $attempt -le $max_attempts ]; do
        if docker compose ps -q $service > /dev/null 2>&1; then
            local health=$(docker compose ps $service | grep "healthy" || echo "")
            if [ -n "$health" ]; then
                print_success "$service is healthy!"
                return 0
            fi
        fi
        
        echo -n "."
        sleep 2
        attempt=$((attempt + 1))
    done
    
    print_error "$service failed to become healthy within $((max_attempts * 2)) seconds"
    return 1
}

setup_development() {
    print_info "Setting up development environment..."
    
    check_env_file "development"
    
    # Build and start services
    print_info "Building and starting development services..."
    docker compose -f $COMPOSE_FILE -f $DEV_COMPOSE_FILE up -d --build
    
    # Wait for services to be healthy
    wait_for_health postgres
    wait_for_health redis
    
    # Run migrations
    print_info "Running database migrations..."
    docker compose -f $COMPOSE_FILE -f $DEV_COMPOSE_FILE run --rm migrations
    
    # Start application services
    print_info "Starting application services..."
    docker compose -f $COMPOSE_FILE -f $DEV_COMPOSE_FILE up -d backend frontend
    
    wait_for_health backend
    wait_for_health frontend
    
    print_success "Development environment is ready!"
    print_info "Services available at:"
    echo "  - Frontend: http://localhost:3001"
    echo "  - Backend API: http://localhost:3000"
    echo "  - PgAdmin: http://localhost:5050"
    echo "  - Redis Commander: http://localhost:8081"
    echo "  - Mailhog: http://localhost:8025"
    echo "  - Swagger UI: http://localhost:8080"
}

setup_production() {
    print_info "Setting up production environment..."
    
    check_env_file "production"
    
    # Validate production configuration
    if grep -q "CHANGE_THIS" .env; then
        print_error "Please update the .env file with real production values"
        print_warning "All 'CHANGE_THIS' placeholders must be replaced"
        exit 1
    fi
    
    # Build and start services
    print_info "Building production images..."
    docker compose build --no-cache
    
    print_info "Starting production services..."
    docker compose up -d
    
    # Wait for services
    wait_for_health postgres
    wait_for_health redis
    
    # Run migrations
    print_info "Running database migrations..."
    docker compose run --rm migrations
    
    # Start application
    docker compose up -d backend frontend
    
    wait_for_health backend
    wait_for_health frontend
    
    print_success "Production environment is ready!"
    print_info "Services available at:"
    echo "  - Application: http://localhost"
    echo "  - Backend API: http://localhost:3000"
}

show_status() {
    print_info "Current status:"
    docker compose ps
    
    print_info ""
    print_info "Health checks:"
    
    # Check backend health
    if curl -sf http://localhost:3000/api/v1/health > /dev/null 2>&1; then
        print_success "Backend API: Healthy"
    else
        print_error "Backend API: Unhealthy"
    fi
    
    # Check frontend health
    if curl -sf http://localhost:80/health > /dev/null 2>&1 || curl -sf http://localhost:3001/ > /dev/null 2>&1; then
        print_success "Frontend: Healthy"
    else
        print_error "Frontend: Unhealthy"
    fi
    
    # Show logs if any service is unhealthy
    unhealthy_services=$(docker compose ps --services --filter "health=unhealthy" 2>/dev/null || echo "")
    if [ -n "$unhealthy_services" ]; then
        print_warning "Unhealthy services detected. Showing recent logs:"
        for service in $unhealthy_services; do
            echo "--- $service logs ---"
            docker compose logs --tail=10 $service
        done
    fi
}

show_logs() {
    local service=$1
    if [ -z "$service" ]; then
        docker compose logs -f
    else
        docker compose logs -f $service
    fi
}

stop_services() {
    print_info "Stopping all services..."
    docker compose down
    print_success "All services stopped"
}

cleanup() {
    print_warning "This will remove all containers, volumes, and images!"
    read -p "Are you sure? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_info "Cleaning up Docker resources..."
        docker compose down -v --remove-orphans
        docker system prune -af --volumes
        print_success "Cleanup completed"
    else
        print_info "Cleanup cancelled"
    fi
}

backup_database() {
    local backup_file="construkto_backup_$(date +%Y%m%d_%H%M%S).sql"
    print_info "Creating database backup: $backup_file"
    
    docker compose exec -T postgres pg_dump -U construkto_user -d construkto > "$backup_file"
    print_success "Database backup created: $backup_file"
}

restore_database() {
    local backup_file=$1
    if [ -z "$backup_file" ]; then
        print_error "Please specify backup file: $0 restore <backup_file>"
        exit 1
    fi
    
    if [ ! -f "$backup_file" ]; then
        print_error "Backup file not found: $backup_file"
        exit 1
    fi
    
    print_warning "This will replace the current database!"
    read -p "Are you sure? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_info "Restoring database from: $backup_file"
        docker compose exec -T postgres psql -U construkto_user -d construkto < "$backup_file"
        print_success "Database restored successfully"
    else
        print_info "Restore cancelled"
    fi
}

show_help() {
    echo "Construkto Docker Management Script"
    echo
    echo "Usage: $0 [command] [options]"
    echo
    echo "Commands:"
    echo "  dev                 Set up development environment"
    echo "  prod                Set up production environment"
    echo "  status              Show current status and health checks"
    echo "  logs [service]      Show logs (all services or specific service)"
    echo "  stop                Stop all services"
    echo "  restart [service]   Restart all services or specific service"
    echo "  cleanup             Remove all containers, volumes, and images"
    echo "  backup              Create database backup"
    echo "  restore <file>      Restore database from backup"
    echo "  help                Show this help message"
    echo
    echo "Examples:"
    echo "  $0 dev              # Start development environment"
    echo "  $0 prod             # Start production environment"
    echo "  $0 logs backend     # Show backend logs"
    echo "  $0 backup           # Create database backup"
    echo
}

# Main script
case "${1:-}" in
    "dev"|"development")
        check_dependencies
        setup_development
        ;;
    "prod"|"production")
        check_dependencies
        setup_production
        ;;
    "status")
        show_status
        ;;
    "logs")
        show_logs "$2"
        ;;
    "stop")
        stop_services
        ;;
    "restart")
        if [ -n "$2" ]; then
            docker compose restart "$2"
        else
            docker compose restart
        fi
        ;;
    "cleanup")
        cleanup
        ;;
    "backup")
        backup_database
        ;;
    "restore")
        restore_database "$2"
        ;;
    "help"|"-h"|"--help")
        show_help
        ;;
    *)
        print_error "Unknown command: ${1:-}"
        echo
        show_help
        exit 1
        ;;
esac