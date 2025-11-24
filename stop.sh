#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     Stopping Library System Services  ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
echo ""

# Ask for confirmation
read -p "$(echo -e "${YELLOW}Do you want to remove volumes (database data will be lost)? [y/N]:${NC} ")" -n 1 -r
echo

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}🗑️  Stopping containers and removing volumes...${NC}"
    docker compose down -v
    echo -e "${GREEN}✓ Containers stopped and volumes removed${NC}"
else
    echo -e "${YELLOW}🛑 Stopping containers (keeping volumes)...${NC}"
    docker compose down
    echo -e "${GREEN}✓ Containers stopped (data preserved)${NC}"
fi

echo ""
echo -e "${GREEN}✓ Services stopped successfully!${NC}"
echo ""
