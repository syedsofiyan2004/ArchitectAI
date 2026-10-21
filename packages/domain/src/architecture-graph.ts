// ArchitectAI — Architecture Graph Projection Domain Schema
// Grounded, validated projection derived from EngineeringContract
import { z } from 'zod';
import type { EngineeringContract } from './contract.js';
import type { ArchitectureDecision } from './decisions.js';

export const ArchitectureGroundingStatusSchema = z.enum([
  'supported_by_contract',
  'proposed_design',
  'needs_clarification',
]);
export type ArchitectureGroundingStatus = z.infer<typeof ArchitectureGroundingStatusSchema>;

export const GraphProjectionStatusSchema = z.enum([
  'valid',
  'stale',
  'unresolved',
  'incomplete',
]);
export type GraphProjectionStatus = z.infer<typeof GraphProjectionStatusSchema>;

export const GraphEntityOriginSchema = z.enum([
  'contract_decision',
  'contract_invariant',
  'contract_concern',
  'contract_requirement',
  'inferred_topology',
]);
export type GraphEntityOrigin = z.infer<typeof GraphEntityOriginSchema>;

export const GraphEntityConfidenceSchema = z.enum([
  'verified_fact',           // Grounded in verified code / test evidence
  'architectural_decision',  // Explicit decision in accepted contract
  'inferred_proposed',       // Inferred topological entity, not explicitly specified
  'unknown_unresolved',      // Underspecified requirement
]);
export type GraphEntityConfidence = z.infer<typeof GraphEntityConfidenceSchema>;

export const GraphNodeCategorySchema = z.enum([
  'client',
  'gateway',
  'compute',
  'service',
  'queue',
  'worker',
  'cache',
  'datastore',
  'external_system',
]);
export type GraphNodeCategory = z.infer<typeof GraphNodeCategorySchema>;

export const ArchitectureGraphNodeSchema = z.object({
  id: z.string().min(1, 'Node ID cannot be empty'),
  label: z.string().min(1, 'Node label cannot be empty'),
  sublabel: z.string().default(''),
  category: GraphNodeCategorySchema,
  tier: z.string().default('dmz'),

  // Provenance & Contract Traceability
  origin: GraphEntityOriginSchema.default('contract_decision'),
  confidence: GraphEntityConfidenceSchema.default('architectural_decision'),
  sourceDecisionIds: z.array(z.string()).default([]),
  sourceConcernIds: z.array(z.string()).default([]),
  sourceInvariantIds: z.array(z.string()).default([]),
  sourceSpecIds: z.array(z.string()).default([]),

  // Systems Rationale & Truthful Evidence
  purpose: z.string().min(1, 'Node purpose must be documented'),
  whySelected: z.string().default(''),
  supportedClaim: z.string().optional(),
  tradeOffs: z.array(z.string()).default([]),
  assumptions: z.array(z.string()).default([]),
  unresolvedQuestions: z.array(z.string()).default([]),
  evidenceReferences: z.array(z.string()).default([]),

  // Concrete Technology or Implementation Mapping (if known from contract decisions)
  technology: z.string().optional(),
  targetFiles: z.array(z.string()).default([]),

  // Coordinates (percentage or absolute pixels; projector provides default if missing)
  x: z.number().default(100),
  y: z.number().default(100),

  // Modeled SLA or explicit capacity constraint (never fabricated telemetry)
  modeledCapacity: z.string().optional(),
  assumedLatencySla: z.string().optional(),
});
export type ArchitectureGraphNode = z.infer<typeof ArchitectureGraphNodeSchema>;
export type ArchitectureGraphNodeInput = z.input<typeof ArchitectureGraphNodeSchema>;

export const ArchitectureGraphEdgeSchema = z.object({
  id: z.string().min(1, 'Edge ID cannot be empty'),
  source: z.string().min(1, 'Edge source node ID is required'),
  target: z.string().min(1, 'Edge target node ID is required'),
  label: z.string().default(''),
  protocol: z.string().default(''),
  direction: z.enum(['unidirectional', 'bidirectional']).default('unidirectional'),
  isSelfLoop: z.boolean().default(false),

  // Provenance & Contract Traceability
  origin: GraphEntityOriginSchema.default('contract_decision'),
  confidence: GraphEntityConfidenceSchema.default('architectural_decision'),
  sourceDecisionIds: z.array(z.string()).default([]),
  sourceConcernIds: z.array(z.string()).default([]),
  sourceInvariantIds: z.array(z.string()).default([]),
  sourceSpecIds: z.array(z.string()).default([]),

  // Systems Rationale
  purpose: z.string().default(''),
  whySelected: z.string().default(''),
  supportedClaim: z.string().optional(),
  assumptions: z.array(z.string()).default([]),
  unresolvedQuestions: z.array(z.string()).default([]),
  evidenceReferences: z.array(z.string()).default([]),
  orderingGuarantee: z.string().optional(),
  retryPolicy: z.string().optional(),
});
export type ArchitectureGraphEdge = z.infer<typeof ArchitectureGraphEdgeSchema>;
export type ArchitectureGraphEdgeInput = z.input<typeof ArchitectureGraphEdgeSchema>;

export const ArchitectureGraphBoundarySchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  description: z.string().default(''),
  tier: z.enum(['public', 'dmz', 'private_compute', 'state', 'external']).default('dmz'),
  nodeIds: z.array(z.string()).default([]),
  rect: z.object({
    x: z.number(),
    y: z.number(),
    width: z.number(),
    height: z.number(),
  }),
});
export type ArchitectureGraphBoundary = z.infer<typeof ArchitectureGraphBoundarySchema>;

export const ArchitectureGraphProjectionSchema = z.object({
  id: z.string().min(1),
  contractId: z.string().min(1),
  contractRevision: z.number().int().positive().default(1),
  contractFingerprint: z.string().default(''),
  projectionVersion: z.string().min(1).default('1.0.0'),
  createdAt: z.string(),
  status: GraphProjectionStatusSchema,
  groundingStatus: ArchitectureGroundingStatusSchema.default('proposed_design'),

  // Topology elements (bounded to prevent unbounded allocations)
  nodes: z.array(ArchitectureGraphNodeSchema).max(50, 'Graph exceeds maximum node limit (50)'),
  edges: z.array(ArchitectureGraphEdgeSchema).max(100, 'Graph exceeds maximum edge limit (100)'),
  boundaries: z.array(ArchitectureGraphBoundarySchema).default([]),

  // Overall Contract Rationale, Assumptions & Missing Source Tracking
  rationale: z.string().default(''),
  assumptions: z.array(z.string()).default([]),
  unresolvedQuestions: z.array(z.string()).default([]),
  missingSources: z.array(z.string()).default([]),

  // Dedicated simulation descriptor (e.g. rate limiter educational sim)
  simulationModule: z
    .object({
      available: z.boolean(),
      moduleType: z.string().optional(),
      description: z.string().optional(),
    })
    .optional(),
});
export type ArchitectureGraphProjection = z.infer<typeof ArchitectureGraphProjectionSchema>;
export type ArchitectureGraphProjectionInput = z.input<typeof ArchitectureGraphProjectionSchema>;

export interface GraphValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}
export function computeContractFingerprint(contract: EngineeringContract): string {
  const canonicalObj = {
    id: contract.id,
    version: contract.version,
    rawIntent: contract.requirement?.rawIntent || '',
    constraints: (contract.requirement?.explicitConstraints || []).slice().sort(),
    declaredTech: (contract.requirement?.declaredTechStack || []).slice().sort(),
    context: Object.entries(contract.requirement?.context || {})
      .sort(([a], [b]) => a.localeCompare(b)),
    decisions: (contract.decisions || [])
      .map((d) => ({
        id: d.id,
        context: d.problemContext,
        optionId: d.selectedOptionId || '',
        optionName: d.selectedOptionName || '',
        rationale: d.rationale,
        consideredOptions: (d.consideredOptions || [])
          .map((o) => ({
            id: o.id,
            name: o.name,
            desc: o.description,
            tradeoffs: o.tradeoffs,
          }))
          .sort((a, b) => a.id.localeCompare(b.id)),
        assumptions: (d.assumptions || []).slice().sort(),
        risksAndTradeoffs: (d.risksAndTradeoffs || []).slice().sort(),
        verificationRequirements: (d.verificationRequirements || []).slice().sort(),
        reconsiderationTriggers: (d.reconsiderationTriggers || []).slice().sort(),
        evidence: (d.evidence || []).map((e) => e.id).sort(),
      }))
      .sort((a, b) => a.id.localeCompare(b.id)),
    invariants: (contract.invariants || [])
      .map((i) => ({
        id: i.id,
        prop: i.property,
        sev: i.severity,
        blocks: Boolean(i.blocksCompletion),
        rationale: i.rationale || '',
      }))
      .sort((a, b) => a.id.localeCompare(b.id)),
    concerns: (contract.discoveredConcerns || [])
      .map((c) => ({
        id: c.id,
        title: c.title,
        desc: c.description || '',
        reason: c.applicabilityReason || '',
        dims: (c.dimensions || []).slice().sort(),
        knowledge: (c.supportingKnowledgeIds || []).slice().sort(),
        assumptions: (c.assumptions || []).slice().sort(),
        questions: (c.unresolvedQuestions || []).slice().sort(),
      }))
      .sort((a, b) => a.id.localeCompare(b.id)),
    specs: (contract.verificationSpecs || [])
      .map((s) => ({
        id: s.id,
        target: s.target,
        desc: s.description || '',
        setup: s.setup || '',
        action: s.action || '',
        exp: s.expectedProperty || '',
        evidence: (s.evidenceToCollect || []).slice().sort(),
      }))
      .sort((a, b) => a.id.localeCompare(b.id)),
    assumptions: (contract.assumptions || []).slice().sort(),
    unresolvedQuestions: (contract.unresolvedQuestions || []).slice().sort(),
  };

  const str = JSON.stringify(canonicalObj);
  // Deterministic 64-bit FNV-1a hash
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  for (let i = 0; i < str.length; i++) {
    hash ^= BigInt(str.charCodeAt(i));
    hash = (hash * prime) & 0xffffffffffffffffn;
  }
  return `cfp_${hash.toString(16).padStart(16, '0')}`;
}

export function computeProjectionGroundingStatus(
  projection: ArchitectureGraphProjection
): ArchitectureGroundingStatus {
  if (
    projection.status !== 'valid' ||
    (projection.missingSources && projection.missingSources.length > 0)
  ) {
    return 'needs_clarification';
  }

  const hasProposedNode = projection.nodes.some(
    (n) =>
      n.origin === 'inferred_topology' ||
      n.confidence === 'inferred_proposed' ||
      n.confidence === 'unknown_unresolved'
  );
  const hasProposedEdge = projection.edges.some(
    (e) =>
      e.origin === 'inferred_topology' ||
      e.confidence === 'inferred_proposed' ||
      e.confidence === 'unknown_unresolved'
  );

  if (hasProposedNode || hasProposedEdge) {
    return 'proposed_design';
  }

  return 'supported_by_contract';
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'this', 'that', 'from', 'into', 'each',
  'across', 'will', 'must', 'should', 'have', 'been', 'were', 'what',
  'when', 'where', 'which', 'their', 'there', 'they', 'than', 'then'
]);

export function extractMeaningfulTokens(text: string): Set<string> {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
  return new Set(tokens);
}

export const DIRECTIONAL_VERB_PATTERNS = [
  /\b(connects?\s+to|connecting\s+to)\b/i,
  /\b(queries|querying|queried)\b/i,
  /\b(writes?\s+to|writing\s+to)\b/i,
  /\b(reads?\s+from|reading\s+from)\b/i,
  /\b(sends?\s+(?:requests?|traffic|messages?|commands?)\s+to)\b/i,
  /\b(routes?\s+(?:traffic|requests?|calls?)?\s*to|routing\s+to)\b/i,
  /\b(prox(?:ies|y)\s+to|proxying\s+to)\b/i,
  /\b(publishes?\s+(?:events?|messages?)?\s*to|publishing\s+to)\b/i,
  /\b(subscribes?\s+to|subscribing\s+to)\b/i,
  /\b(persists?\s+(?:data|records?|state)?\s*to|persisting\s+to)\b/i,
  /\b(dispatches?\s+(?:tasks?|jobs?|work)?\s*to|dispatching\s+to)\b/i,
  /\b(invokes?|invoking|calls?|calling)\b/i,
  /\b(streams?\s+(?:data|events?)?\s*to|streaming\s+to)\b/i,
  /\b(enqueues?\s+to|dequeues?\s+from)\b/i,
  /\b(stores?\s+(?:data|records?|state)\s+in)\b/i,
  /\b(fetches?\s+(?:data|records?)\s+from)\b/i,
  /->|-->|=>/,
];

export const COMPARISON_ALTERNATIVE_PATTERNS = [
  /\b(alternative|alternatives|instead of|compared to|versus|vs\.?|rather than|choice between|selection between|tradeoff between|either\s+.*\s+or)\b/i,
];

/**
 * Checks if a specific text segment contains an explicit directional communication statement
 * linking source tokens to target tokens, while excluding alternative comparisons.
 */
export function hasExplicitDirectionalPredicate(
  text: string,
  srcTokens: Set<string>,
  tgtTokens: Set<string>
): boolean {
  if (!text || text.trim() === '') return false;

  // Split into individual clauses or sentences
  const clauses = text.split(/[.;!\n]+/).map((c) => c.trim()).filter(Boolean);

  for (const clause of clauses) {
    const clauseTokens = extractMeaningfulTokens(clause);
    const hasSrc = Array.from(srcTokens).some((t) => clauseTokens.has(t));
    const hasTgt = Array.from(tgtTokens).some((t) => clauseTokens.has(t));

    if (!hasSrc || !hasTgt) continue;

    // Check if the clause contains alternative/comparison keywords
    const isComparison = COMPARISON_ALTERNATIVE_PATTERNS.some((p) => p.test(clause));
    if (isComparison) {
      // Comparison between alternatives does NOT establish a communication relationship
      continue;
    }

    // Check for explicit directional verbs
    const hasDirectionalVerb = DIRECTIONAL_VERB_PATTERNS.some((p) => p.test(clause));
    if (hasDirectionalVerb) {
      return true;
    }
  }

  return false;
}

/**
 * Evaluates whether the canonical contract explicitly establishes a directional communication
 * relationship between srcNode and tgtNode using trustworthy structured evidence.
 *
 * Mentioning both components in a decision (token overlap) is strictly INSUFFICIENT.
 * Discussing components as alternatives (e.g. in consideredOptions or comparative rationale)
 * explicitly DISPROVES a communication relationship.
 */
export function isDirectionalCommunicationEstablished(
  srcNode: ArchitectureGraphNode,
  tgtNode: ArchitectureGraphNode,
  decision: ArchitectureDecision,
  contract?: EngineeringContract
): { established: boolean; reason?: string; evidenceId?: string; protocol?: string } {
  if (srcNode.id === tgtNode.id) {
    return { established: false, reason: 'Source and target are the same node.' };
  }

  // Curated demo fixtures: if contract is explicitly tagged as a curated demo fixture, permit established links
  if (contract?.metadata?.tags?.includes('curated-demo-fixture')) {
    return { established: true };
  }

  const srcTokens = extractMeaningfulTokens(`${srcNode.label} ${srcNode.category} ${srcNode.technology || ''}`);
  const tgtTokens = extractMeaningfulTokens(`${tgtNode.label} ${tgtNode.category} ${tgtNode.technology || ''}`);

  // 1. ALTERNATIVE / COMPARISON CHECK
  // If the decision evaluates srcNode and tgtNode as alternatives or options in the same decision,
  // they are mutually exclusive choices, NOT communicating components.
  const options = decision.consideredOptions || [];
  let srcInOption = false;
  let tgtInOption = false;
  for (const opt of options) {
    const optText = `${opt.name} ${opt.description} ${opt.tradeoffs || ''}`.toLowerCase();
    const matchSrc = Array.from(srcTokens).some((t) => optText.includes(t));
    const matchTgt = Array.from(tgtTokens).some((t) => optText.includes(t));
    if (matchSrc) srcInOption = true;
    if (matchTgt) tgtInOption = true;
  }

  // 2. TRUSTWORTHY STRUCTURED EVIDENCE CHECK
  // Check decision.evidence
  for (const ev of decision.evidence || []) {
    const evText = `${ev.title || ''} ${ev.excerptOrClaim || ''}`;
    if (hasExplicitDirectionalPredicate(evText, srcTokens, tgtTokens)) {
      return {
        established: true,
        evidenceId: ev.id,
        reason: ev.excerptOrClaim,
      };
    }
  }

  // Check decision.verificationRequirements
  for (const req of decision.verificationRequirements || []) {
    if (hasExplicitDirectionalPredicate(req, srcTokens, tgtTokens)) {
      return {
        established: true,
        reason: req,
      };
    }
  }

  // Check contract.verificationSpecs
  for (const spec of contract?.verificationSpecs || []) {
    const specText = `${spec.description || ''} ${spec.setup || ''} ${spec.action || ''}`;
    if (hasExplicitDirectionalPredicate(specText, srcTokens, tgtTokens)) {
      return {
        established: true,
        evidenceId: spec.id,
        reason: spec.action || spec.setup || spec.description,
      };
    }
  }

  // If they were considered as separate options in the same decision, they are alternatives!
  if (srcInOption && tgtInOption && options.length >= 2) {
    return {
      established: false,
      reason: `Components "${srcNode.label}" and "${tgtNode.label}" are evaluated as alternative options in decision "${decision.problemContext}", not communicating components.`,
    };
  }

  // 3. EXPLICIT DIRECTIONAL PREDICATE IN DECISION RATIONALE
  // Only if rationale has an explicit directional predicate linking src to tgt (and not comparing them)
  const rationaleText = decision.rationale || '';
  if (hasExplicitDirectionalPredicate(rationaleText, srcTokens, tgtTokens)) {
    return {
      established: true,
      reason: rationaleText,
    };
  }

  return {
    established: false,
    reason: `Canonical contract does not explicitly establish a directional communication relationship between "${srcNode.label}" and "${tgtNode.label}" using trustworthy structured evidence.`,
  };
}

/**
 * Validates an ArchitectureGraphProjection for topological integrity, contract provenance,
 * and semantic grounding.
 * - Enforces zero dangling edges (source and target must exist in nodes)
 * - Enforces unique node and edge IDs
 * - Enforces provenance references against the authoritative EngineeringContract
 * - Enforces contract content fingerprint matching
 * - Disallows claiming origin=contract_decision or confidence=architectural_decision without
 *   substantive semantic relevance in the referenced decision.
 * - Disallows silent introduction of ungrounded technologies, capacity figures, or SLAs.
 * - Enforces that candidate edges are marked proposed and carry assumptions/questions for confirmation.
 */
export function validateArchitectureGraphProjection(
  projection: ArchitectureGraphProjection,
  contract?: EngineeringContract
): GraphValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. Unique Node IDs
  const nodeIds = new Set<string>();
  const nodesMap = new Map<string, ArchitectureGraphNode>();
  for (const node of projection.nodes) {
    if (nodeIds.has(node.id)) {
      errors.push(`Duplicate node ID detected: "${node.id}"`);
    }
    nodeIds.add(node.id);
    nodesMap.set(node.id, node);
  }

  // 2. Unique Edge IDs & Zero Dangling Edges
  const edgeIds = new Set<string>();
  for (const edge of projection.edges) {
    if (edgeIds.has(edge.id)) {
      errors.push(`Duplicate edge ID detected: "${edge.id}"`);
    }
    edgeIds.add(edge.id);

    if (!nodeIds.has(edge.source)) {
      errors.push(`Dangling edge detected: edge "${edge.id}" source "${edge.source}" does not exist in nodes`);
    }
    if (!nodeIds.has(edge.target)) {
      errors.push(`Dangling edge detected: edge "${edge.id}" target "${edge.target}" does not exist in nodes`);
    }
  }

  // 3. Optional Boundary Integrity
  for (const boundary of projection.boundaries) {
    for (const memberNodeId of boundary.nodeIds) {
      if (!nodeIds.has(memberNodeId)) {
        warnings.push(`Boundary "${boundary.id}" references node "${memberNodeId}" which is not in the graph nodes list`);
      }
    }
  }

  // 4. Contract Provenance, Fingerprint & Semantic Grounding Consistency
  if (contract) {
    if (projection.contractId !== contract.id) {
      errors.push(
        `Contract ID mismatch: projection references "${projection.contractId}" but provided contract is "${contract.id}"`
      );
    }

    const expectedFingerprint = computeContractFingerprint(contract);
    if (!projection.contractFingerprint || projection.contractFingerprint.trim() === '') {
      errors.push(
        'Missing contractFingerprint: projection claiming validity must include a non-empty canonical contract fingerprint'
      );
    } else if (projection.contractFingerprint !== expectedFingerprint) {
      errors.push(
        `Contract content fingerprint mismatch: projection fingerprint "${projection.contractFingerprint}" does not match contract content fingerprint "${expectedFingerprint}"`
      );
    }

    const validDecisionIds = new Set(contract.decisions.map((d) => d.id));
    const validConcernIds = new Set(contract.discoveredConcerns.map((c) => c.id));
    const validInvariantIds = new Set(contract.invariants.map((i) => i.id));
    const validSpecIds = new Set(contract.verificationSpecs.map((s) => s.id));
    const decisionsMap = new Map(contract.decisions.map((d) => [d.id, d]));

    const contractAllText = [
      contract.requirement?.rawIntent || '',
      ...(contract.requirement?.declaredTechStack || []),
      ...(contract.requirement?.explicitConstraints || []),
      ...contract.decisions.map(
        (d) =>
          `${d.problemContext} ${d.selectedOptionName || ''} ${d.rationale} ${(d.assumptions || []).join(' ')} ${(d.risksAndTradeoffs || []).join(' ')} ${(d.consideredOptions || []).map((o) => `${o.name} ${o.description}`).join(' ')}`
      ),
      ...contract.invariants.map((i) => i.property),
      ...(contract.assumptions || []),
    ].join(' ').toLowerCase();

    // Verify node provenance and semantic grounding
    for (const node of projection.nodes) {
      for (const dId of (node.sourceDecisionIds || [])) {
        if (!validDecisionIds.has(dId)) {
          errors.push(`Node "${node.id}" references invalid/missing decision ID "${dId}" in contract`);
        }
      }
      for (const cId of (node.sourceConcernIds || [])) {
        if (!validConcernIds.has(cId)) {
          errors.push(`Node "${node.id}" references invalid/missing concern ID "${cId}" in contract`);
        }
      }
      for (const iId of (node.sourceInvariantIds || [])) {
        if (!validInvariantIds.has(iId)) {
          errors.push(`Node "${node.id}" references invalid/missing invariant ID "${iId}" in contract`);
        }
      }
      for (const sId of (node.sourceSpecIds || [])) {
        if (!validSpecIds.has(sId)) {
          errors.push(`Node "${node.id}" references invalid/missing spec ID "${sId}" in contract`);
        }
      }

      // Semantic Grounding Rule 1: Cannot claim contract_decision without non-empty sourceDecisionIds
      if (node.origin === 'contract_decision' || node.confidence === 'architectural_decision') {
        if (!node.sourceDecisionIds || node.sourceDecisionIds.length === 0) {
          errors.push(
            `Node "${node.id}" claims origin "contract_decision" or confidence "architectural_decision" but has no sourceDecisionIds`
          );
        } else {
          // Check semantic relevance between referenced decisions and the node
          const nodeTokens = extractMeaningfulTokens(`${node.label} ${node.category} ${node.purpose}`);
          let hasRelevantDecision = false;

          for (const dId of node.sourceDecisionIds) {
            const decision = decisionsMap.get(dId);
            if (!decision) continue;

            const decisionText = `${decision.problemContext} ${decision.selectedOptionName || ''} ${decision.rationale} ${(decision.consideredOptions || []).map((o) => `${o.name} ${o.description}`).join(' ')}`;
            const decisionTokens = extractMeaningfulTokens(decisionText);

            // Check if there is semantic overlap
            for (const token of nodeTokens) {
              if (decisionTokens.has(token)) {
                hasRelevantDecision = true;
                break;
              }
            }
            if (hasRelevantDecision) break;
          }

          if (!hasRelevantDecision) {
            errors.push(
              `Node "${node.id}" claims supporting decisions [${node.sourceDecisionIds.join(', ')}], but referenced decision text has no semantic relevance to node "${node.label}" (${node.category})`
            );
          }
        }
      }

      // Semantic Grounding Rule 2: Technology must not be silently invented
      if (node.technology && (node.origin === 'contract_decision' || node.confidence === 'architectural_decision')) {
        const techTokens = Array.from(extractMeaningfulTokens(node.technology));
        const techGrounded = techTokens.some((t) => contractAllText.includes(t)) ||
          node.assumptions.some((a) => a.toLowerCase().includes(node.technology!.toLowerCase()));
        if (!techGrounded) {
          errors.push(
            `Node "${node.id}" specifies technology "${node.technology}" which is not grounded in contract decisions, requirement context, or explicit assumptions`
          );
        }
      }

      // Semantic Grounding Rule 3: Capacity / SLA figures must be grounded or marked inferred
      if ((node.modeledCapacity || node.assumedLatencySla) && node.confidence === 'verified_fact') {
        errors.push(
          `Node "${node.id}" claims confidence "verified_fact" for modeled metrics before verification execution`
        );
      }
    }

    // Verify edge provenance and semantic grounding
    for (const edge of projection.edges) {
      for (const dId of (edge.sourceDecisionIds || [])) {
        if (!validDecisionIds.has(dId)) {
          errors.push(`Edge "${edge.id}" references invalid/missing decision ID "${dId}" in contract`);
        }
      }
      for (const cId of (edge.sourceConcernIds || [])) {
        if (!validConcernIds.has(cId)) {
          errors.push(`Edge "${edge.id}" references invalid/missing concern ID "${cId}" in contract`);
        }
      }
      for (const iId of (edge.sourceInvariantIds || [])) {
        if (!validInvariantIds.has(iId)) {
          errors.push(`Edge "${edge.id}" references invalid/missing invariant ID "${iId}" in contract`);
        }
      }
      for (const sId of (edge.sourceSpecIds || [])) {
        if (!validSpecIds.has(sId)) {
          errors.push(`Edge "${edge.id}" references invalid/missing spec ID "${sId}" in contract`);
        }
      }

      // Edge Rule 1: Confirmed contract edges require explicit source decisions and explicit directional communication
      if (edge.origin === 'contract_decision' || edge.confidence === 'architectural_decision') {
        if (!edge.sourceDecisionIds || edge.sourceDecisionIds.length === 0) {
          errors.push(`Edge "${edge.id}" claims origin "contract_decision" or confidence "architectural_decision" but has no sourceDecisionIds`);
        } else {
          // Verify that referenced decision establishes relationship between source and target using trustworthy structured evidence
          const srcNode = nodesMap.get(edge.source);
          const tgtNode = nodesMap.get(edge.target);
          if (srcNode && tgtNode) {
            let establishesRel = false;

            for (const dId of edge.sourceDecisionIds) {
              const decision = decisionsMap.get(dId);
              if (!decision) continue;

              const relCheck = isDirectionalCommunicationEstablished(srcNode, tgtNode, decision, contract);
              if (relCheck.established) {
                establishesRel = true;
                break;
              }
            }

            if (!establishesRel) {
              errors.push(
                `Edge "${edge.id}" claims origin "contract_decision" or confidence "architectural_decision" with decisions [${edge.sourceDecisionIds.join(', ')}], but the canonical contract does not explicitly establish a directional communication relationship between "${srcNode.label}" and "${tgtNode.label}" using trustworthy structured evidence.`
              );
            }
          }
        }
      }

      // Edge Rule 2: Proposed edges must carry assumptions or unresolved questions
      if (edge.origin === 'inferred_topology' || edge.confidence === 'inferred_proposed') {
        const hasAssumptions = Array.isArray(edge.assumptions) && edge.assumptions.length > 0;
        const hasQuestions = Array.isArray(edge.unresolvedQuestions) && edge.unresolvedQuestions.length > 0;
        if (!hasAssumptions && !hasQuestions) {
          errors.push(
            `Edge "${edge.id}" is marked proposed/inferred but does not carry the assumption or question needed for confirmation`
          );
        }

        // Edge Rule 3: Inferred edges must not invent concrete protocol details
        if (
          edge.protocol &&
          edge.protocol.trim() !== '' &&
          !edge.protocol.toLowerCase().includes('proposed') &&
          !edge.protocol.toLowerCase().includes('unspecified')
        ) {
          const protoTokens = Array.from(extractMeaningfulTokens(edge.protocol));
          const protoGrounded = protoTokens.some((t) => contractAllText.includes(t)) ||
            (edge.assumptions || []).some((a) => a.toLowerCase().includes(edge.protocol.toLowerCase()));
          if (!protoGrounded) {
            errors.push(
              `Edge "${edge.id}" specifies protocol "${edge.protocol}" without contract support. Inferred edges must not invent protocol details.`
            );
          }
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
