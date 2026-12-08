#!/usr/bin/env bash
# Deploys one immutable image to an environment (namespace) and rolls back on failure.
# Usage: scripts/deploy.sh <staging|production> <image:tag>
set -euo pipefail
ENVIRONMENT="$1"
IMAGE="$2"

echo "Deploying $IMAGE to $ENVIRONMENT"
kubectl create namespace "$ENVIRONMENT" --dry-run=client -o yaml | kubectl apply -f -
kubectl -n "$ENVIRONMENT" create secret generic portal-secrets \
  --from-literal=DATABASE_URL=postgres://portal:portal-poc@postgres:5432/portal \
  --dry-run=client -o yaml | kubectl apply -f -

# Render the environment overlay with the exact image that passed the tests
kubectl kustomize "k8s/overlays/$ENVIRONMENT" | sed "s|IMAGE_PLACEHOLDER|$IMAGE|" \
  | kubectl -n "$ENVIRONMENT" apply -f -

# Database first: wait for it, then apply versioned migrations with Flyway
kubectl -n "$ENVIRONMENT" rollout status deploy/postgres --timeout=120s
kubectl -n "$ENVIRONMENT" port-forward svc/postgres 5432:5432 >/dev/null 2>&1 &
PF_PID=$!
trap 'kill $PF_PID 2>/dev/null || true' EXIT
for _ in $(seq 1 30); do (echo > /dev/tcp/127.0.0.1/5432) 2>/dev/null && break; sleep 1; done
docker run --rm --network host -v "$PWD/db/migrations:/flyway/sql" flyway/flyway:10 \
  -url=jdbc:postgresql://127.0.0.1:5432/portal -user=portal -password=portal-poc \
  -connectRetries=10 migrate

# Rolling update; readiness probes gate traffic. Roll back automatically if it does not complete.
if ! kubectl -n "$ENVIRONMENT" rollout status deploy/portal --timeout=180s; then
  echo "Rollout failed - rolling back to the previous version"
  kubectl -n "$ENVIRONMENT" rollout undo deploy/portal || true
  exit 1
fi
echo "Deployment to $ENVIRONMENT succeeded"
