const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");
// Only the Deferred boundary is doubled; execute the real preload module.
function Deferred() {
  let state = "pending",
    args;
  const good = [],
    bad = [];
  const d = {
    state: () => state,
    resolve(...a) {
      if (state === "pending") {
        state = "resolved";
        args = a;
        good.forEach((f) => f(...a));
      }
      return d;
    },
    reject(...a) {
      if (state === "pending") {
        state = "rejected";
        args = a;
        bad.forEach((f) => f(...a));
      }
      return d;
    },
    done(fn) {
      if (state === "resolved") fn(...args);
      else if (state === "pending") good.push(fn);
      return d;
    },
    fail(fn) {
      if (state === "rejected") fn(...args);
      else if (state === "pending") bad.push(fn);
      return d;
    },
    then(onGood, onBad) {
      const next = Deferred();
      const call =
        (fn, resolve) =>
        (...a) => {
          try {
            if (!fn) {
              next[resolve](...a);
              return;
            }
            const result = fn(...a);
            if (result && result.then)
              result.then(
                (...x) => next.resolve(...x),
                (...x) => next.reject(...x)
              );
            else next.resolve(result);
          } catch (err) {
            next.reject(err);
          }
        };
      d.done(call(onGood, "resolve"));
      d.fail(call(onBad, "reject"));
      return next;
    },
    promise: () => d
  };
  d.pipe = d.then;
  return d;
}

function load(preload) {
  const module = { exports: {} };
  const filename = path.join(__dirname, "../preloadHelper.js");
  vm.runInNewContext(fs.readFileSync(filename, "utf8"), {
    module, window: { preload },
    require(name) {
      if (name === "jquery") return { Deferred };
      if (name === "lodash") return require("lodash");
      throw Error(name);
    }
  }, { filename });
  return module.exports;
}
for (const early of [true, false]) {
  test(`completed voter and anonymous identity initialize, response early=${early}`, () => {
    const response = { firstComment: null, firstUser: null, firstPtpt: null };
    const preload = early ? { ...response } : {};
    const helper = load(preload);
    for (const [key, value] of Object.entries(response)) {
      const promise = helper[key + "Promise"];
      let initialized = false;
      promise.then(result => { assert.equal(result, value); initialized = true; });
      if (!early) preload[key + "Listener"](0, value);
      assert.equal(initialized, true, key + " must release initialization");
    }
  });
  for (const wrapped of [true, false]) {
    test(`math record reaches consumer, response early=${early}, cached=${wrapped}`, () => {
      const math = { n: 50, pca: { comps: [[1], [2]] }, "group-votes": {} };
      const response = wrapped ? { asPOJO: math, asJSON: JSON.stringify(math), expiration: 100 } : math;
      const preload = early ? { firstMath: response } : {};
      const helper = load(preload);
      let parsed = false;
      helper.firstMathPromise.then(record => {
        assert.equal(record, math);
        assert.equal(record.pca.comps.length, 2);
        parsed = true;
      });
      if (!early) preload.firstMathListener(0, response);
      assert.equal(parsed, true);
    });
  }
  test(`missing math releases normal polling fallback, response early=${early}`, () => {
    const preload = early ? { firstMath: null } : {};
    const helper = load(preload);
    let called = false;
    helper.firstMathPromise.then(value => { assert.equal(value, null); called = true; });
    if (!early) preload.firstMathListener(0, null);
    assert.equal(called, true);
  });
}
test("late request failure still rejects", () => {
  const preload = {};
  const helper = load(preload);
  preload.firstMathListener(new Error("request failed"));
  assert.equal(helper.firstMathPromise.state(), "rejected");
});
