/* Extracted from SentinelIQ repository artifacts (artifacts/*.json). Do not hand-edit. */
window.REAL={
 "ablation": [
  {
   "key": "baseline",
   "name": "Hybrid baseline",
   "passed": 37,
   "total": 44,
   "acc": 84.09,
   "recall": 0.9487,
   "mrr": 1.0,
   "ndcg": 0.9603,
   "lat": 5193,
   "cats": {
    "paraphrase": [
     10,
     10
    ],
    "acronym": [
     1,
     1
    ],
    "multi_document": [
     2,
     4
    ],
    "noisy": [
     1,
     3
    ],
    "comparison": [
     4,
     6
    ],
    "lexical": [
     4,
     5
    ],
    "insufficient": [
     5,
     5
    ],
    "factual": [
     10,
     10
    ]
   },
   "calls": {
    "embedding_api_calls": 44,
    "texts_embedded": 44,
    "generation_calls": 44,
    "reranker_calls": 44,
    "input_tokens": 62498,
    "output_tokens": 6508
   }
  },
  {
   "key": "rewrite",
   "name": "Query rewriting",
   "passed": 35,
   "total": 44,
   "acc": 79.55,
   "recall": 0.9231,
   "mrr": 1.0,
   "ndcg": 0.9405,
   "lat": 5933,
   "cats": {
    "paraphrase": [
     9,
     10
    ],
    "acronym": [
     1,
     1
    ],
    "multi_document": [
     1,
     4
    ],
    "noisy": [
     1,
     3
    ],
    "comparison": [
     3,
     6
    ],
    "lexical": [
     5,
     5
    ],
    "insufficient": [
     5,
     5
    ],
    "factual": [
     10,
     10
    ]
   },
   "calls": {
    "embedding_api_calls": 44,
    "texts_embedded": 44,
    "generation_calls": 88,
    "reranker_calls": 44,
    "input_tokens": 67029,
    "output_tokens": 7386
   }
  },
  {
   "key": "multi",
   "name": "Multi-query",
   "passed": 36,
   "total": 44,
   "acc": 81.82,
   "recall": 0.9487,
   "mrr": 1.0,
   "ndcg": 0.9603,
   "lat": 8428,
   "cats": {
    "paraphrase": [
     10,
     10
    ],
    "acronym": [
     1,
     1
    ],
    "multi_document": [
     2,
     4
    ],
    "noisy": [
     1,
     3
    ],
    "comparison": [
     2,
     6
    ],
    "lexical": [
     5,
     5
    ],
    "insufficient": [
     5,
     5
    ],
    "factual": [
     10,
     10
    ]
   },
   "calls": {
    "embedding_api_calls": 125,
    "texts_embedded": 125,
    "generation_calls": 88,
    "reranker_calls": 44,
    "input_tokens": 68019,
    "output_tokens": 7685
   }
  },
  {
   "key": "hyde",
   "name": "HyDE",
   "passed": 35,
   "total": 44,
   "acc": 79.55,
   "recall": 0.9231,
   "mrr": 1.0,
   "ndcg": 0.9405,
   "lat": 8203,
   "cats": {
    "paraphrase": [
     9,
     10
    ],
    "acronym": [
     1,
     1
    ],
    "multi_document": [
     1,
     4
    ],
    "noisy": [
     1,
     3
    ],
    "comparison": [
     3,
     6
    ],
    "lexical": [
     5,
     5
    ],
    "insufficient": [
     5,
     5
    ],
    "factual": [
     10,
     10
    ]
   },
   "calls": {
    "embedding_api_calls": 44,
    "texts_embedded": 44,
    "generation_calls": 88,
    "reranker_calls": 44,
    "input_tokens": 75579,
    "output_tokens": 13727
   }
  },
  {
   "key": "fusion",
   "name": "RAG Fusion",
   "passed": 35,
   "total": 44,
   "acc": 79.55,
   "recall": 0.9231,
   "mrr": 1.0,
   "ndcg": 0.9405,
   "lat": 9328,
   "cats": {
    "paraphrase": [
     10,
     10
    ],
    "acronym": [
     1,
     1
    ],
    "multi_document": [
     1,
     4
    ],
    "noisy": [
     1,
     3
    ],
    "comparison": [
     2,
     6
    ],
    "lexical": [
     5,
     5
    ],
    "insufficient": [
     5,
     5
    ],
    "factual": [
     10,
     10
    ]
   },
   "calls": {
    "embedding_api_calls": 126,
    "texts_embedded": 126,
    "generation_calls": 88,
    "reranker_calls": 44,
    "input_tokens": 65784,
    "output_tokens": 7250
   }
  }
 ],
 "stages": {
  "average_total_rag": 5192.82,
  "average_dense": 415.3,
  "average_sparse": 555.18,
  "average_fusion": 0.4,
  "average_rerank": 2467.26,
  "average_parent_expansion": 6.55,
  "average_generation": 1743.97
 },
 "investigation": {
  "steps": [
   {
    "id": "I01",
    "title": "Current access control policy",
    "strategy": "hybrid",
    "status": "supported",
    "answer": "The current Payment Gateway Access Control Policy (Policy version 3) states that **MFA is mandatory for all payment gateway users without exception**. [1]",
    "citations": [
     {
      "n": 1,
      "title": "Payment Gateway Access Control Policy",
      "version": 3,
      "page": 1,
      "excerpt": "Apex Financial. Payment Gateway Access Control Policy. Policy version 3. MFA is mandatory for all payment gateway users without exception."
     }
    ],
    "trust": "supported",
    "conf": 0.96,
    "latency": 8592.84,
    "vcalls": 1
   },
   {
    "id": "I02",
    "title": "Historical access control policy",
    "strategy": "temporal",
    "status": "supported",
    "answer": "In 2025 (from 2025-01-01 to 2026-01-01 exclusive), the **Payment Gateway Access Control Policy (Version 2)** required that **multi-factor authentication (MFA) is required for payment gateway administrators and remote users**. [1]",
    "citations": [
     {
      "n": 1,
      "title": "Payment Gateway Access Control Policy",
      "version": 2,
      "page": 1,
      "excerpt": "Apex Financial. Payment Gateway Access Control Policy. Policy version 2. MFA is required for payment gateway administrators and remote users."
     }
    ],
    "trust": "supported",
    "conf": 0.95,
    "latency": 3681.19,
    "vcalls": 1
   },
   {
    "id": "I03",
    "title": "Audited system and responsible team",
    "strategy": "graph",
    "status": "supported",
    "answer": "The Payments Team owns the system audited by AUD-2026-014 (the Payment Gateway system). [1] [3]",
    "citations": [
     {
      "n": 1,
      "title": "Apex Financial Compliance Register",
      "version": 1,
      "page": null,
      "excerpt": "Audit AUD-2026-014 audits the Payment Gateway system."
     },
     {
      "n": 3,
      "title": "Apex Financial Compliance Register",
      "version": 1,
      "page": null,
      "excerpt": "The Payment Gateway system is owned by the Payments Team."
     }
    ],
    "trust": "supported",
    "conf": 0.93,
    "latency": 2465.71,
    "vcalls": 1
   },
   {
    "id": "I04",
    "title": "Open audit findings",
    "strategy": "sql",
    "status": "supported",
    "answer": "- **F001** — *Missing administrator MFA* (Severity: critical) — **Status:** open — **Owner:** Payments Team — **Due:** 2026-11-27. [1]  \n- **F002** — *Incomplete access reviews* (Severity: high) — **Status:** open — **Owner:** Security Team — **Due:** 2026-12-02. [2]  \n- **F003** — *Incomplete audit logging* (Severity: high) — **Status:** open — **Owner:** Payments Team — **Due:** 2026-12-17. [3]",
    "citations": [
     {
      "n": 1,
      "title": "Apex Financial Audit Findings Register",
      "version": 1,
      "page": 1,
      "excerpt": "Finding F001; audit AUD-2026-014; title Missing administrator MFA; severity critical; status open; owner Payments Team; due 2026-11-27.\nAuthorized SQL result metadata: operation=list; audit_filter=AUD-2026-014; status_filter=open; severity_filter=all; overdue_filter=False; complete_matching_count=3."
     },
     {
      "n": 2,
      "title": "Apex Financial Audit Findings Register",
      "version": 1,
      "page": 1,
      "excerpt": "Finding F002; audit AUD-2026-014; title Incomplete access reviews; severity high; status open; owner Security Team; due 2026-12-02.\nAuthorized SQL result metadata: operation=list; audit_filter=AUD-2026-014; status_filter=open; severity_filter=all; overdue_filter=False; complete_matching_count=3."
     },
     {
      "n": 3,
      "title": "Apex Financial Audit Findings Register",
      "version": 1,
      "page": 1,
      "excerpt": "Finding F003; audit AUD-2026-014; title Incomplete audit logging; severity high; status open; owner Payments Team; due 2026-12-17.\nAuthorized SQL result metadata: operation=list; audit_filter=AUD-2026-014; status_filter=open; severity_filter=all; overdue_filter=False; complete_matching_count=3."
     }
    ],
    "trust": "supported",
    "conf": 0.99,
    "latency": 2551.84,
    "vcalls": 1
   }
  ],
  "client": 19988,
  "workflow": 17291.7,
  "citations": 7,
  "mean_conf": 0.9575
 },
 "semcache": [
  {
   "id": "SC01",
   "split": "dev",
   "eq": true,
   "a": "What is the current MFA policy?",
   "b": "What is the current policy on MFA?",
   "sim": 0.9111
  },
  {
   "id": "SC02",
   "split": "dev",
   "eq": true,
   "a": "Is MFA mandatory for all users?",
   "b": "Are all users required to use MFA?",
   "sim": 0.7926
  },
  {
   "id": "SC03",
   "split": "dev",
   "eq": true,
   "a": "Who owns the Payment Gateway?",
   "b": "Which team owns the Payment Gateway?",
   "sim": 0.9269
  },
  {
   "id": "SC04",
   "split": "dev",
   "eq": true,
   "a": "List the open audit findings.",
   "b": "Show the open audit findings.",
   "sim": 0.9003
  },
  {
   "id": "SC05",
   "split": "dev",
   "eq": true,
   "a": "What does the access control policy require?",
   "b": "What are the requirements of the access control policy?",
   "sim": 0.9035
  },
  {
   "id": "SC06",
   "split": "dev",
   "eq": false,
   "a": "Is MFA mandatory for all users?",
   "b": "Is MFA mandatory for administrators only?",
   "sim": 0.7876
  },
  {
   "id": "SC07",
   "split": "dev",
   "eq": false,
   "a": "What is the current MFA policy?",
   "b": "What was the MFA policy in 2025?",
   "sim": 0.8257
  },
  {
   "id": "SC08",
   "split": "dev",
   "eq": false,
   "a": "How many findings are open?",
   "b": "How many findings are closed?",
   "sim": 0.8981
  },
  {
   "id": "SC09",
   "split": "dev",
   "eq": false,
   "a": "Is MFA mandatory?",
   "b": "Is MFA optional?",
   "sim": 0.9141
  },
  {
   "id": "SC10",
   "split": "dev",
   "eq": false,
   "a": "What is required by version 2?",
   "b": "What is required by version 3?",
   "sim": 0.7571
  },
  {
   "id": "SC11",
   "split": "heldout",
   "eq": true,
   "a": "What are the password requirements?",
   "b": "Which password requirements must users follow?",
   "sim": 0.8862
  },
  {
   "id": "SC12",
   "split": "heldout",
   "eq": true,
   "a": "Is encryption required for stored data?",
   "b": "Must data at rest be encrypted?",
   "sim": 0.7669
  },
  {
   "id": "SC13",
   "split": "heldout",
   "eq": true,
   "a": "Who is responsible for access reviews?",
   "b": "Who has responsibility for access reviews?",
   "sim": 0.9734
  },
  {
   "id": "SC14",
   "split": "heldout",
   "eq": true,
   "a": "What is the audit logging requirement?",
   "b": "What does the policy require for audit logging?",
   "sim": 0.8623
  },
  {
   "id": "SC15",
   "split": "heldout",
   "eq": true,
   "a": "Which findings have high severity?",
   "b": "List the high-severity findings.",
   "sim": 0.7976
  },
  {
   "id": "SC16",
   "split": "heldout",
   "eq": false,
   "a": "Is encryption required for stored data?",
   "b": "Is encryption required for transmitted data?",
   "sim": 0.8362
  },
  {
   "id": "SC17",
   "split": "heldout",
   "eq": false,
   "a": "What are the administrator access requirements?",
   "b": "What are the employee access requirements?",
   "sim": 0.7238
  },
  {
   "id": "SC18",
   "split": "heldout",
   "eq": false,
   "a": "Which findings have high severity?",
   "b": "Which findings have critical severity?",
   "sim": 0.8914
  },
  {
   "id": "SC19",
   "split": "heldout",
   "eq": false,
   "a": "Is remote access permitted?",
   "b": "Is remote access prohibited?",
   "sim": 0.9053
  },
  {
   "id": "SC20",
   "split": "heldout",
   "eq": false,
   "a": "What was the policy in 2024?",
   "b": "What was the policy in 2025?",
   "sim": 0.8224
  }
 ]
};
