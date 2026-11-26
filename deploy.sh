#!/bin/bash
# VPS Deploy Script - Execute this locally on Windows

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Building Clinic Companion locally...${NC}"
npm install
npx expo export -p web --output-dir dist

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Build successful${NC}"
else
    echo -e "${YELLOW}Build failed!${NC}"
    exit 1
fi

echo -e "${YELLOW}Uploading dist to VPS...${NC}"
scp -r dist/* root@72.61.115.120:/opt/apps/app1/dist/

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Upload successful${NC}"
else
    echo -e "${YELLOW}Upload failed!${NC}"
    exit 1
fi

echo -e "${YELLOW}Restarting containers on VPS...${NC}"
ssh root@72.61.115.120 "cd /opt/apps/app1 && sudo docker compose restart clinic-companion-app clinic-companion-app-5001"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Containers restarted${NC}"
else
    echo -e "${YELLOW}Restart failed!${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Deployment complete! App updates live.${NC}"
