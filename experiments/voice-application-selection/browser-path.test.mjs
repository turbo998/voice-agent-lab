import assert from "node:assert/strict";
import test from "node:test";
import { browserControlInput, browserControlReview, browserHostingInput, browserHostingPlan } from "./browser-path.mjs";

test("direct provider media retains control-plane cost while an own media relay adds its own workload", () => {
  const direct = browserHostingPlan(browserHostingInput, "provider-direct");
  const relay = browserHostingPlan(browserHostingInput, "app-media-relay");
  assert.equal(direct.specifiedInfrastructurePlanUsd, 530.16);
  assert.equal(direct.ownMediaOutboundGb, 0);
  assert.equal(relay.specifiedInfrastructurePlanUsd, 881.76);
  assert.equal(relay.relayPlanUsd, 351.6);
  assert.equal(relay.completeTcoUsd, null);
});

test("zero media usage does not erase provisioned control and operations allocations", () => {
  const zero = { ...browserHostingInput, cloudMinutes: 0, controlOutboundGb: 0, relayOutboundGb: 0 };
  assert.equal(browserHostingPlan(zero, "provider-direct").specifiedInfrastructurePlanUsd, 530);
  assert.equal(browserHostingPlan(zero, "app-media-relay").specifiedInfrastructurePlanUsd, 730);
});

test("live audio cannot prove a required transcript channel is available", () => {
  const r = browserControlReview({ ...browserControlInput, transcript: "lost" });
  assert.equal(r.mediaConnected, true);
  assert.equal(r.decision, "hold-controlled-business-review");
  assert.deepEqual(r.blockers, ["required-transcript-not-ready"]);
});

test("optional transcript loss remains visible without inventing media failure", () => {
  const r = browserControlReview({ ...browserControlInput, transcript: "lost", transcriptRequired: false });
  assert.equal(r.mediaConnected, true);
  assert.equal(r.decision, "eligible-for-human-control-review");
  assert.equal(r.observation, "transcript-lost");
  assert.ok(r.warnings.length > 0);
});

test("control, business identity and SDK contract remain independent review gates", () => {
  for (const mutation of [{ trustedControl: "lost" }, { businessIdentity: "unverified" },
    { sdkContract: "unknown" }, { media: "ended" }]) {
    assert.equal(browserControlReview({ ...browserControlInput, ...mutation }).decision, "hold-controlled-business-review");
  }
});

test("missing status, missing rates and invalid routes fail explicitly", () => {
  assert.throws(() => browserControlReview({ ...browserControlInput, transcriptRequired: undefined }));
  assert.throws(() => browserControlReview({ ...browserControlInput, trustedControl: "audio-live" }));
  assert.throws(() => browserHostingPlan({ ...browserHostingInput, outboundRatePerGb: null }, "app-media-relay"));
  assert.throws(() => browserHostingPlan(browserHostingInput, "session-proxy-means-all-media"));
});
