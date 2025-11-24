#!/bin/bash

# Colors for output
BLUE='\033[0;34m'
GREEN='\033[0;32m'
NC='\033[0m' # No Color

echo -e "${BLUE}📊 Viewing logs...${NC}"
echo -e "${GREEN}Press Ctrl+C to exit${NC}"
echo ""

# Check if a service name was provided
if [ -z "$1" ]; then
    docker compose logs -f
else
    docker compose logs -f "$1"
fi
