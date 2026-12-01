
#!/usr/bin/env bash

BASE_URL="${BASE_URL:-http://localhost:3000}"
RESULT_FILE="${RESULT_FILE:-smoke-results.txt}"

: > "$RESULT_FILE"

pass() {
  echo "PASSED: $1" | tee -a "$RESULT_FILE"
}

fail() {
  echo "FAILED: $1" | tee -a "$RESULT_FILE"
  echo "SMOKE TEST RESULT: FAILED" | tee -a "$RESULT_FILE"
  exit 1
}

# GET /health
health=$(curl -fsS "$BASE_URL/health") || fail "GET /health"
echo "$health" | grep -q '"status":"ok"' || fail "GET /health status"
pass "GET /health"

# GET /api/tasks
curl -fsS "$BASE_URL/api/tasks" > /dev/null || fail "GET /api/tasks"
pass "GET /api/tasks"

# POST /api/tasks
created=$(curl -fsS -X POST "$BASE_URL/api/tasks" \
  -H "Content-Type: application/json" \
  -d '{"title":"Smoke Test Task"}') || fail "POST /api/tasks"

id=$(echo "$created" | grep -o '"id":[0-9]*' | head -1 | cut -d: -f2)
[ -n "$id" ] || fail "POST task ID"
pass "POST /api/tasks"

# PUT /api/tasks/:id
updated=$(curl -fsS -X PUT "$BASE_URL/api/tasks/$id" \
  -H "Content-Type: application/json" \
  -d '{"title":"Smoke Test Modified","done":true}') || fail "PUT /api/tasks"

echo "$updated" | grep -q '"done":true' || fail "PUT task verification"
pass "PUT /api/tasks/$id"

# DELETE /api/tasks/:id
curl -fsS -X DELETE "$BASE_URL/api/tasks/$id" || fail "DELETE /api/tasks"
pass "DELETE /api/tasks/$id"

echo "SMOKE TEST RESULT: PASSED" | tee -a "$RESULT_FILE"
