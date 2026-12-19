import http from 'k6/http';
import { check, sleep } from 'k6';

// Switch between 'low', 'normal', and 'peak' using:
// k6 run -e SCENARIO=low load-test.js
const scenario = __ENV.SCENARIO || 'low';

const profiles = {
  low:    { vus: 10,  duration: '30s' },
  normal: { vus: 50,  duration: '60s' },
  peak:   { vus: 150, duration: '60s' },
};

export const options = profiles[scenario];

export default function () {
  const res = http.get('http://localhost:5003/api/health');
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(0.5);
}