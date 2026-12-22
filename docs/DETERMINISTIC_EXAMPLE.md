# Walk through a deterministic engineering contract

The CLI walking skeleton demonstrates how an engineering concern becomes a contract, not how a deployed service is proven safe. It constructs a fixed example from local fixtures; it does not discover new concerns from an arbitrary prompt or call a model.

## Run the example

Use the Node.js and pnpm versions in the [README](../README.md). From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run cli:skeleton
pnpm exec vitest run apps/cli/src/skeleton.test.ts
```

The typecheck builds the workspace packages so the CLI can resolve their compiled entry points.

The sample was checked against revision `6b27a6b86d55a50609fe638356db92008fca1cdb`. The frozen install and typecheck passed with Node.js 24.24.0 and pnpm 11.25.0. The sandbox disallowed the tsx CLI's IPC socket, so the equivalent local invocation `node --import tsx apps/cli/src/index.ts skeleton` was used after the typecheck; it completed successfully, and both focused tests passed. The README's recommended toolchain was not tested in this environment. No API key, paid model, real sensor or external target repository is needed.

## Input and output

The fixed [sample input and contract builder](../apps/cli/src/skeleton.ts) describe streaming binary telemetry from 10,000 edge sensors into an ingestion pipeline, with a constraint that memory must not grow indefinitely if downstream stalls. The builder loads [three local knowledge fixtures](../packages/knowledge/src/fixtures.ts), validates them, queries an in-memory repository, constructs a contract, serializes it, and validates the JSON against the [contract schema](../packages/domain/src/contract.ts).

Look for the contract ID `contract-skeleton-001`, the marker `--- Serialized Engineering Contract ---`, and the final `Walking skeleton completed successfully.` The excerpt selects fields from the observed example contract; it omits other fields for readability and is not itself a complete valid contract.

```json
{
  "id": "contract-skeleton-001",
  "discoveredConcerns": [
    {
      "id": "concern-memory-saturation",
      "supportingKnowledgeIds": [
        "fundamental-bounded-memory-buffers",
        "pattern-unbounded-consumer-overflow",
        "tech-nodejs-stream-backpressure"
      ]
    }
  ],
  "decisions": [
    {
      "id": "decision-bounded-stream-pipeline",
      "selectedOptionName": "Bounded Stream Pipeline with highWaterMark Flow Control"
    }
  ],
  "invariants": [
    {
      "id": "inv-bounded-heap",
      "blocksCompletion": true
    }
  ],
  "verificationSpecs": [
    {
      "id": "verif-stream-backpressure",
      "target": "inv-bounded-heap"
    }
  ]
}
```

## Interpret the chain

| Contract element | What it means in this example |
| --- | --- |
| Concern | A producer can outpace its consumer. Buffers may accumulate when downstream processing slows. The concern references three knowledge items and records a TCP assumption and an unresolved question about sensor tolerance for backpressure. |
| Evidence | The L1 (finite memory) and L2 (unbounded consumer overflow) items are synthetic manual analyses. The L3 item, `tech-nodejs-stream-backpressure`, references the [Node.js writable stream documentation](https://nodejs.org/api/stream.html#writablewritechunk-encoding-callback). The decision carries that evidence record, not a benchmark result. |
| Decision | Prefer a backpressure-aware stream pipeline over an unbounded in-memory queue. The threshold is a flow-control signal rather than proof of a hard memory cap. The fixture records a reconsideration trigger if the transport changes. |
| Invariant | The example requires the V8 heap to stabilize below 128 MB and total process RSS below 256 MB under its stated workload. These are proposed scenario limits, not measured production results. |
| Verification specification | `verif-stream-backpressure` targets `inv-bounded-heap`. Its setup and stimulus describe a hypothetical downstream slowdown and telemetry burst; it calls for heap/RSS, writable length, write-return values and drain timestamps as evidence. |

The [architecture ADRs](adr) explain the surrounding architectural decisions. The [CLI skeleton tests](../apps/cli/src/skeleton.test.ts) check that the example runs, repeated serialization is deterministic, consumer JSON validates against the schema, and the verification target points to its invariant.

The CLI does **not** run the proposed memory benchmark or produce independent runtime measurements. Its successful result means the fixture was assembled and schema-validated. The example's `accepted` contract status is not a `verified` status. Real systems still require their own workload, measurement and verification evidence.
