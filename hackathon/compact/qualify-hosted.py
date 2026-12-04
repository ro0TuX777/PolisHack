#!/usr/bin/env python3
"""Bounded synthetic qualification of the explicitly labelled hosted TEST only."""
import concurrent.futures, gzip, json, os, statistics, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
STATE = json.loads((ROOT / 'hackathon/compact/evidence/hosted-consultations.json').read_text())
TEST, LIVE = STATE['TEST'], STATE['LIVE']
BASE = TEST['url'].rsplit('/', 1)[0]
OUT = ROOT / 'hackathon/compact/evidence'
SCRATCH = ROOT / 'scratch/hosted'; SCRATCH.mkdir(parents=True, exist_ok=True)

def request(method, path, data=None, token=None):
    headers = {'Content-Type': 'application/json'}
    if token: headers['Authorization'] = 'Bearer ' + token
    req = urllib.request.Request(BASE + path, method=method, headers=headers,
        data=None if data is None else json.dumps(data).encode())
    start = time.perf_counter()
    with urllib.request.urlopen(req, timeout=45) as response:
        raw = response.read()
        if raw.startswith(b'\x1f\x8b'): raw = gzip.decompress(raw)
        return json.loads(raw), time.perf_counter() - start

def main():
    assert TEST['conversation_id'] != LIVE['conversation_id']
    assert len(TEST['seed_tids']) == 12
    conv, _ = request('GET', '/api/v3/conversations?conversation_id=' + TEST['conversation_id'])
    assert 'SYNTHETIC ONLY' in conv['topic'], 'Refusing activity without TEST label'
    tokens = SCRATCH / 'participants.json'
    assert not tokens.exists(), 'Existing synthetic activity must be retained and reviewed, not duplicated'
    def participant(index):
        token, latencies = None, []
        for position, tid in enumerate(TEST['seed_tids']):
            vote = 0 if position == 2 else (-1 if index % 3 == position % 3 else 1)
            body, latency = request('POST', '/api/v3/votes', {
                'conversation_id': TEST['conversation_id'], 'tid': tid, 'vote': vote, 'lang': 'en'
            }, token)
            token = body.get('auth', {}).get('token', token)
            assert token, 'Native participant token missing'
            latencies.append(latency)
        return {'token': token, 'latencies': latencies}
    started = time.perf_counter(); people, errors = [], []
    with concurrent.futures.ThreadPoolExecutor(max_workers=50) as pool:
        for future in concurrent.futures.as_completed([pool.submit(participant, i) for i in range(50)]):
            try: people.append(future.result())
            except Exception as error: errors.append(str(error))
    elapsed = time.perf_counter() - started
    with os.fdopen(os.open(tokens, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), 'w') as stream:
        json.dump(people, stream)
    latencies = sorted(t for p in people for t in p['latencies'])
    math = {}; count = 0; deadline = time.monotonic() + 90
    while time.monotonic() < deadline:
        math, _ = request('GET', '/api/v3/math/pca2?conversation_id=' + TEST['conversation_id'])
        count = sum(math.get('base-clusters', {}).get('count', [])) if isinstance(math, dict) else 0
        if count >= 50 and len(math.get('group-clusters', [])) >= 2: break
        time.sleep(3)
    result = {'status': 'PASS' if len(people) == 50 and not errors and count >= 50 and len(math.get('group-clusters', [])) >= 2 else 'FAIL',
        'participants_completed': len(people), 'vote_requests_completed': len(latencies),
        'errors': errors, 'elapsed_seconds': round(elapsed, 3),
        'latency_seconds': {'p50': round(statistics.median(latencies), 3) if latencies else None,
            'p95': round(latencies[int(.95 * (len(latencies)-1))], 3) if latencies else None,
            'max': round(max(latencies), 3) if latencies else None},
        'math_participants': count, 'groups': len(math.get('group-clusters', [])),
        'scope': '50 synthetic clients on explicitly labelled hosted TEST; no LIVE writes. One burst is not a sustained capacity guarantee.'}
    (OUT / 'hosted-load-results.json').write_text(json.dumps(result, indent=2) + '\n')
    print(json.dumps(result, indent=2))
    if result['status'] != 'PASS': raise SystemExit(1)

if __name__ == '__main__': main()
