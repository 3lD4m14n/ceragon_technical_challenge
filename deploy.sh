#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Library Management System Deploy    ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed. Please install Docker first.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Docker and Docker Compose are installed${NC}"
echo ""

# Stop any running containers
echo -e "${YELLOW}🛑 Stopping any running containers...${NC}"
docker compose down

# Build and start containers
echo -e "${YELLOW}🔨 Building and starting containers...${NC}"
docker compose up -d --build

# Wait for containers to be ready
echo -e "${YELLOW}⏳ Waiting for containers to be ready...${NC}"
sleep 5

# Run migrations
echo -e "${YELLOW}📦 Running database migrations...${NC}"
docker compose exec -T backend python manage.py migrate

# Ask if user wants to create superuser
echo ""
read -p "$(echo -e "${BLUE}Do you want to create a superuser? [y/N]:${NC} ")" -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}👤 Creating superuser...${NC}"
    docker compose exec backend python manage.py createsuperuser
fi

# Ask if user wants to load sample data
echo ""
read -p "$(echo -e "${BLUE}Do you want to load sample data? [y/N]:${NC} ")" -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}📚 Loading sample data...${NC}"
    docker compose exec -T backend python manage.py seed_data 2>/dev/null || echo -e "${YELLOW}⚠️  seed_data command not found, skipping...${NC}"
fi

echo ""
echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║          🎉 Deployment Complete! 🎉    ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📍 Application URLs:${NC}"
echo -e "   Frontend:  ${GREEN}http://localhost:5173${NC}"
echo -e "   Backend:   ${GREEN}http://localhost:8000${NC}"
echo -e "   Admin:     ${GREEN}http://localhost:8000/admin${NC}"
echo ""
echo -e "${BLUE}📊 View logs:${NC}"
echo -e "   All services:  ${YELLOW}docker compose logs -f${NC}"
echo -e "   Frontend only: ${YELLOW}docker compose logs -f frontend${NC}"
echo -e "   Backend only:  ${YELLOW}docker compose logs -f backend${NC}"
echo ""
echo -e "${BLUE}🛑 Stop services:${NC}"
echo -e "   ${YELLOW}docker compose down${NC}"
echo -e "   Or use: ${YELLOW}./stop.sh${NC}"
echo ""
