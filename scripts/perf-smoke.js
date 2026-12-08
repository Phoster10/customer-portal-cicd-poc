// Performance smoke test: fails the pipeline if the 95th percentile latency
// exceeds the threshold or any request fails. Not a replacement for load testing.
const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';
const REQUESTS = Number(process.env.PERF_REQUESTS || 200);
const CONCURRENCY = Number(process.env.PERF_CONCURRENCY || 10);
const P95_LIMIT_MS = Number(process.env.PERF_P95_MS || 500);

async function main() {
  const durations = [];
  let failures = 0;
  let next = 0;

  async function worker() {
    while (next < REQUESTS) {
      next += 1;
      const start = performance.now();
      try {
        const res = await fetch(`${BASE_URL}/api/tickets`);
        if (!res.ok) failures += 1;
        await res.arrayBuffer();
      } catch {
        failures += 1;
      }
      durations.push(performance.now() - start);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  durations.sort((a, b) => a - b);
  const p95 = durations[Math.ceil(durations.length * 0.95) - 1];
  console.log(`requests=${durations.length} failures=${failures} p95=${p95.toFixed(1)}ms limit=${P95_LIMIT_MS}ms`);
  if (failures > 0 || p95 > P95_LIMIT_MS) {
    console.error('performance smoke test FAILED');
    process.exit(1);
  }
  console.log('performance smoke test passed');
}

main();
