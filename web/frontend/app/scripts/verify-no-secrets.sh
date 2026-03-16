#!/bin/bash

# Verify No Hardcoded Secrets Script
# This script checks for accidentally hardcoded credentials in the codebase

echo "🔍 Checking for hardcoded secrets..."
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Track if any issues found
ISSUES_FOUND=0

# Check for Stripe keys
echo "Checking for Stripe keys..."
STRIPE_KEYS=$(grep -r "pk_live\|sk_live\|sk_test" src/ --include="*.ts" --include="*.tsx" 2>/dev/null | grep -v "env.ts" | grep -v "stripe.ts" | grep -v "// " | grep -v "* ")
if [ ! -z "$STRIPE_KEYS" ]; then
    echo -e "${RED}❌ Found potential Stripe keys:${NC}"
    echo "$STRIPE_KEYS"
    ISSUES_FOUND=1
else
    echo -e "${GREEN}✅ No hardcoded Stripe keys found${NC}"
fi
echo ""

# Check for Sender.net tokens
echo "Checking for Sender.net tokens..."
SENDER_TOKENS=$(grep -r "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9" src/ --include="*.ts" --include="*.tsx" 2>/dev/null | grep -v "// " | grep -v "* ")
if [ ! -z "$SENDER_TOKENS" ]; then
    echo -e "${RED}❌ Found hardcoded Sender.net tokens:${NC}"
    echo "$SENDER_TOKENS"
    ISSUES_FOUND=1
else
    echo -e "${GREEN}✅ No hardcoded Sender.net tokens found${NC}"
fi
echo ""

# Check for API keys
echo "Checking for API keys..."
API_KEYS=$(grep -r "api_key.*=.*['\"][a-zA-Z0-9]" src/ --include="*.ts" --include="*.tsx" 2>/dev/null | grep -v "env.ts" | grep -v "// " | grep -v "* " | grep -v "useState")
if [ ! -z "$API_KEYS" ]; then
    echo -e "${YELLOW}⚠️  Found potential API keys (review manually):${NC}"
    echo "$API_KEYS"
else
    echo -e "${GREEN}✅ No hardcoded API keys found${NC}"
fi
echo ""

# Check for hardcoded URLs
echo "Checking for hardcoded URLs..."
HARDCODED_URLS=$(grep -r "http://localhost:8000\|https://api\." src/ --include="*.ts" --include="*.tsx" 2>/dev/null | grep -v "env.ts" | grep -v "stripe.ts" | grep -v "// " | grep -v "* ")
if [ ! -z "$HARDCODED_URLS" ]; then
    echo -e "${YELLOW}⚠️  Found hardcoded URLs (review manually):${NC}"
    echo "$HARDCODED_URLS"
else
    echo -e "${GREEN}✅ No hardcoded URLs found${NC}"
fi
echo ""

# Check for passwords
echo "Checking for passwords..."
PASSWORDS=$(grep -ri "password.*=.*['\"][a-zA-Z0-9]" src/ --include="*.ts" --include="*.tsx" 2>/dev/null | grep -v "password:" | grep -v "// " | grep -v "* " | grep -v "placeholder" | grep -v "type=" | grep -v "useState('')" | grep -v "Password" | grep -v "errors\." | grep -v "label ===" | grep -v "\.label")
if [ ! -z "$PASSWORDS" ]; then
    echo -e "${RED}❌ Found potential hardcoded passwords:${NC}"
    echo "$PASSWORDS"
    ISSUES_FOUND=1
else
    echo -e "${GREEN}✅ No hardcoded passwords found${NC}"
fi
echo ""

# Check if .env is in .gitignore
echo "Checking .gitignore..."
if grep -q "^\.env$" .gitignore 2>/dev/null; then
    echo -e "${GREEN}✅ .env is in .gitignore${NC}"
else
    echo -e "${RED}❌ .env is NOT in .gitignore${NC}"
    ISSUES_FOUND=1
fi
echo ""

# Check if .env.example exists
echo "Checking for .env.example..."
if [ -f ".env.example" ]; then
    echo -e "${GREEN}✅ .env.example exists${NC}"
else
    echo -e "${YELLOW}⚠️  .env.example not found${NC}"
fi
echo ""

# Check if .env exists
echo "Checking for .env..."
if [ -f ".env" ]; then
    echo -e "${GREEN}✅ .env exists${NC}"
    
    # Check if .env has required variables
    echo "Checking required environment variables..."
    REQUIRED_VARS=("VITE_API_BASE_URL" "VITE_APP_NAME" "VITE_APP_URL")
    for var in "${REQUIRED_VARS[@]}"; do
        if grep -q "^$var=" .env 2>/dev/null; then
            echo -e "${GREEN}  ✅ $var is set${NC}"
        else
            echo -e "${YELLOW}  ⚠️  $var is not set${NC}"
        fi
    done
else
    echo -e "${YELLOW}⚠️  .env not found (copy from .env.example)${NC}"
fi
echo ""

# Final summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ $ISSUES_FOUND -eq 0 ]; then
    echo -e "${GREEN}✅ No critical security issues found!${NC}"
    echo ""
    echo "Your codebase appears to be free of hardcoded credentials."
    exit 0
else
    echo -e "${RED}❌ Security issues found!${NC}"
    echo ""
    echo "Please review the issues above and move any hardcoded"
    echo "credentials to environment variables."
    exit 1
fi
