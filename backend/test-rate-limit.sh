#!/bin/bash

# Rate Limiting Test Script
# This script tests both IP-based (login/register) and user-based rate limiting

echo "================================================"
echo "Rate Limiting Test Script"
echo "================================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if server is running
echo "Checking if server is running on http://localhost:8080..."
if ! curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/api/auth/login > /dev/null 2>&1; then
    echo -e "${RED}❌ Server is not running. Please start it first:${NC}"
    echo "   cd /home/spo/Desktop/01Blog/backend && ./mvnw spring-boot:run"
    exit 1
fi
echo -e "${GREEN}✓ Server is running${NC}"
echo ""

# Test 1: IP-based rate limiting on /login endpoint
echo "================================================"
echo "TEST 1: Login Endpoint Rate Limiting (10 req/min)"
echo "================================================"
echo "Making 12 consecutive login requests..."
echo "Expected: First 10 should return 401 (bad credentials)"
echo "          Requests 11-12 should return 429 (rate limited)"
echo ""

for i in {1..12}; do
    STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:8080/api/auth/login \
        -H "Content-Type: application/json" \
        -d '{"username":"tester","password":"password"}')
    
    if [ "$STATUS" == "429" ]; then
        echo -e "Request $i: ${RED}$STATUS - Rate Limited ✓${NC}"
    elif [ "$STATUS" == "401" ]; then
        echo -e "Request $i: ${GREEN}$STATUS - Allowed${NC}"
    else
        echo -e "Request $i: ${YELLOW}$STATUS${NC}"
    fi
    
    sleep 0.2
done

echo ""
echo "================================================"
echo "TEST 2: Register Endpoint Rate Limiting (10 req/min)"
echo "================================================"
echo "Making 12 consecutive register requests..."
echo ""

for i in {1..12}; do
    STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:8080/api/auth/register \
        -H "Content-Type: multipart/form-data" \
        -F "username=tester$i" \
        -F "email=test$i@test.com" \
        -F "password=password")
    
    if [ "$STATUS" == "429" ]; then
        echo -e "Request $i: ${RED}$STATUS - Rate Limited ✓${NC}"
    else
        echo -e "Request $i: ${GREEN}$STATUS - Allowed${NC}"
    fi
    
    sleep 0.2
done

echo ""
echo "================================================"
echo "TEST 3: User-based Rate Limiting (5 req/min)"
echo "================================================"
echo "First, we need to login with a real user..."
echo ""

# Try to login with real credentials (update these if needed)
echo "Enter valid credentials to test authenticated rate limiting:"
read -p "Username: " REAL_USERNAME
read -sp "Password: " REAL_PASSWORD
echo ""

LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8080/api/auth/login \
    -H "Content-Type: application/json" \
    -d "{\"username\":\"$REAL_USERNAME\",\"password\":\"$REAL_PASSWORD\"}")

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo -e "${YELLOW}⚠ Could not get authentication token. Skipping authenticated test.${NC}"
    echo "Make sure you entered valid credentials."
    echo ""
else
    echo -e "${GREEN}✓ Authentication successful${NC}"
    echo "Making 7 consecutive authenticated requests..."
    echo "Expected: First 5 should return 200"
    echo "          Requests 6-7 should return 429 (rate limited)"
    echo ""
    
    for i in {1..7}; do
        RESPONSE=$(curl -s -w "\n%{http_code}" -X GET http://localhost:8080/api/posts \
            -H "Authorization: Bearer $TOKEN")
        
        STATUS=$(echo "$RESPONSE" | tail -n1)
        
        if [ "$STATUS" == "429" ]; then
            echo -e "Request $i: ${RED}$STATUS - Rate Limited ✓${NC}"
        elif [ "$STATUS" == "200" ]; then
            echo -e "Request $i: ${GREEN}$STATUS - Allowed${NC}"
        else
            echo -e "Request $i: ${YELLOW}$STATUS${NC}"
        fi
        
        sleep 0.2
    done
fi

echo ""
echo "================================================"
echo "Test Complete!"
echo "================================================"
echo -e "${GREEN}✓ Rate limiting is working if you see 429 responses${NC}"
echo ""
echo "Note: Wait 1 minute before running the test again"
echo "      to allow the rate limit buckets to refill."
echo ""
