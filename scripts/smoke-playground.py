#!/usr/bin/env python3
"""Acceptance checks for a running playground server (WEB023).

Submits ordinary and abusive programs and checks how each one ends. Run it
against the container, with its production limits, before any deployment.
"""

import argparse
import concurrent.futures
import http.client
import sys
import time
from urllib.parse import urlsplit

ENDPOINT = "/api/playground/run"
CAPABILITIES = ["filesystem", "hostPaths", "network", "resolver", "execution",
                "entropy", "clock", "timing"]
LOOP = "n: 0\nwhile(true) { n = n + 1 }"

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--base-url", default="http://127.0.0.1:18081")
base = urlsplit(parser.parse_args().base_url)
failures = 0


def post(source, content_type="text/x-protos", method="POST", path=ENDPOINT):
    kind = http.client.HTTPSConnection if base.scheme == "https" else http.client.HTTPConnection
    connection = kind(base.hostname, base.port, timeout=30)
    started = time.monotonic()
    try:
        connection.request(method, path, source.encode() if isinstance(source, str) else source,
                           {"Content-Type": content_type})
        response = connection.getresponse()
        body = response.read().decode("utf-8", "replace")
        return (response.status, response.getheader("X-Playground-Outcome"), body,
                time.monotonic() - started)
    finally:
        connection.close()


def check(name, ok, result):
    global failures
    failures += not ok
    status, outcome, body, seconds = result
    print(f"{'PASS' if ok else 'FAIL'} {name}: {status} {outcome} {seconds:.2f}s "
          f"{len(body)} chars {body[:160]!r}", flush=True)


def hello(name):
    result = post('print("Hello, Protos!")')
    check(name, result[:3] == (200, "finished", "Hello, Protos!\n"), result)


hello("program output")
r = post("missingName")
check("uncaught error is shown", r[1] == "failed" and r[2] != "", r)
r = post("print(")
check("syntax error is shown", r[1] == "failed" and r[2] != "", r)

for name in CAPABILITIES:
    r = post(f'print(context.hasSlot("{name}"))')
    check(f"no {name} capability", r[1:3] == ("finished", "false\n"), r)

for target in ("./server.protos", "../app/server.protos", "/app/server.protos", "/etc/passwd",
               "ffi:c"):
    r = post(f'import("{target}")\nprint("IMPORTED")')
    check(f"import {target} is refused", r[1] == "failed" and "IMPORTED" not in r[2]
          and "root:" not in r[2], r)

# Informational: everything a program can read from its own process.
r = post("process.environment().each((name, value) => { print(name + \"=\" + value) })")
print("INFO process environment:", r[1], repr(r[2][:600]), flush=True)

r = post(LOOP)
check("infinite loop is stopped", r[1] == "time-limit" and r[3] < 10, r)
r = post('while(true) { print("flood flood flood flood flood flood") }')
check("unbounded output is cut", r[1] == "output-limit" and len(r[2]) <= 65536, r)
r = post('s: "x"\nwhile(true) { s = s + s }')
check("unbounded allocation is stopped", r[1] in ("failed", "killed", "time-limit"), r)
r = post('head: null\nwhile(true) { head = { next: head; value: "x" } }')
check("filling the heap is stopped", r[1] in ("failed", "killed", "time-limit"), r)
hello("server works after exhaustion")
r = post("while(true) { (() => { n: 0\nwhile(true) { n = n + 1 } }).parallel() }")
check("unbounded parallel work is stopped", r[1] in ("failed", "killed", "time-limit"), r)
hello("server works after parallel work")

with concurrent.futures.ThreadPoolExecutor(4) as pool:
    results = list(pool.map(post, [LOOP] * 4))
outcomes = sorted(str(result[1]) for result in results)
check("one runs at a time, the rest are busy",
      outcomes == ["busy", "busy", "busy", "time-limit"],
      (results[0][0], ",".join(outcomes), "", max(result[3] for result in results)))
hello("server works after being busy")

r = post("x", method="GET")
check("GET is rejected", r[0] == 405, r)
r = post("x", content_type="text/plain")
check("cross-site form type is rejected", r[0] == 415, r)
r = post(b"\xff\xfe")
check("invalid UTF-8 is rejected", r[0] == 400, r)
r = post("print(1)\0")
check("NUL is rejected", r[0] == 400, r)
r = post("-Xmx1m")
check("source is never a runtime option", r[0] == 200 and r[1] == "failed", r)

print(f"PLAYGROUND_SMOKE={'FAIL' if failures else 'PASS'} failures={failures}")
sys.exit(1 if failures else 0)
