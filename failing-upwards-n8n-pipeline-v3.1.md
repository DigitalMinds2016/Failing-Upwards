# Failing Upwards — N8N Content Production Pipeline
## Technical Handoff Specification v3.1

> **Document purpose:** This is the build-ready version of the pipeline spec. It incorporates v2.0 architecture, two rounds of ChatGPT review, and additional refinements. It is structured as four companion sections plus appendices: (1) system architecture and pipeline, (2) Postgres schema with enums, triggers, versioning, materialized views, and retention policy, (3) state machine, (4) production-ready agent prompts, (5) manual override policy. Developers and AI systems should be able to build directly from this document without guessing intent.

---

## Part 1 — System Architecture and Pipeline

---

### Core Design Principles

```
Lewis does not write.
The Editor-in-Chief does not draft.
Worker flows do not make editorial decisions.
```

The system has three layers:

```
┌──────────────────────────────────────────────────────────────────┐
│  LAYER 1: LEWIS                                                  │
│  Orchestration · Health monitoring · Daily memo · Escalation     │
└─────────────────────────────┬────────────────────────────────────┘
                              │
┌─────────────────────────────▼────────────────────────────────────┐
│  LAYER 2: EDITOR-IN-CHIEF AGENT                                  │
│  Topic selection · Brief generation · Brand voice enforcement    │
│  Editorial approval · Comment routing · Contradiction queue      │
└─────────────────────────────┬────────────────────────────────────┘
                              │
┌─────────────────────────────▼────────────────────────────────────┐
│  LAYER 3: SPECIALIST WORKER FLOWS                                │
│  Research · Draft · Repurpose · QA · Publish · Distribute        │
│  Comment triage · Reply drafting · Performance analysis          │
└──────────────────────────────────────────────────────────────────┘
```

### Model Routing Policy

Do not hardcode vendor names. Route by capability tier and configure per environment.

```
PREMIUM_MODEL   = env:PREMIUM_MODEL_ID    # EIC decisions, brief gen, writer
STANDARD_MODEL  = env:STANDARD_MODEL_ID   # Repurpose, reply drafting, perf analysis
FAST_MODEL      = env:FAST_MODEL_ID       # Comment classification, QA Phase B, research synthesis
```

Rule: if a task requires judgment about brand voice or editorial quality, use PREMIUM_MODEL.
If a task requires classification, extraction, or structured output, use FAST_MODEL.
If a task requires readable prose that is not the final article, use STANDARD_MODEL.

### Technology Stack

| Component | Tool | Notes |
|---|---|---|
| Workflow engine | n8n self-hosted | Queue mode when parallel AI jobs exceed 3 concurrent |
| Primary database | Postgres | All state, editorial memory, content index, comment records |
| Cache | Redis | Research packet cache (24hr TTL), deduplication keys |
| Editorial queue | Notion or Airtable | Human-readable topic backlog, brief storage |
| CMS | WordPress or Ghost | Both supported via REST API |
| Approvals | Telegram via Lewis bot | Existing infrastructure |
| Image generation | Configurable via env | Referenced in briefs, not blocking publish |
| Analytics | CMS native + Postgres views | Weekly performance feed |

---

### The Complete Pipeline

```
DAILY CYCLE

06:00  Materialized view refresh (editorial_balance_snapshot)
06:30  Research Intake (Step 1)
         ↓
07:00  Morning Comment Triage (Step 7A — runs in parallel)
         ↓
07:30  EIC Morning Decision (Step 2)
         ↓
07:45  Brief Generation (Step 3)
         ↓
08:00  Lewis Daily Memo delivered
         ↓
08:30  Draft Generation (Step 4)
         ↓
09:30  Repurpose Planning (Step 5)  ← before QA, not after
         ↓
10:00  QA Pass (Step 6)
         ↓
10:30  Human Approval Gate (Step 7)
         ↓
16:00  CMS Publish (Step 8)
         ↓
16:15  Distribution (Step 9)
         ↓
15:00  Afternoon Comment Triage (Step 7B — separate schedule)

WEEKLY CYCLE (Monday 06:00)
  Performance Loop → feeds EIC morning packet for the week

WEEKLY CYCLE (Friday 08:00)
  Refresh Workflow → scans for update candidates

MONTHLY
  Pathfinder data aggregation → EIC topic priorities
  Pillar balance audit
  Contradiction queue review
  Affiliate performance review
  Data retention maintenance (IP hash nulling, packet purge, 
  permission expiry — see retention policy in schema)
```

---

### Step 1 — Research Intake

**Schedule:** 06:30 daily
**Model:** FAST_MODEL for synthesis only
**Output:** research_packet stored in Postgres + Redis cache (24hr TTL)
**Idempotency key:** `research_packet:{YYYY-MM-DD}` — skip if key exists in Redis

#### Sources

| Source | What to fetch | Signal type |
|---|---|---|
| Reddit | Top 15 posts from r/financialindependence, r/careerguidance, r/Entrepreneur, r/consulting, r/personalfinance — past 48hrs by engagement | Audience-native discussion signal |
| Pathfinder data | Aggregate pillar score distributions, past 7 days | First-party reader struggle data |
| Community forum + Pitch Forum | New submissions, upvoted threads, comment spikes | First-party editorial signal |
| Own comment threads | Comments from last 3 published posts, pre-classified | Article seed and gap detection |
| CMS analytics | Yesterday top 3 posts by pageviews, time-on-page, scroll depth | Performance feedback |
| Postgres refresh_candidates | Posts flagged as decaying_traffic or outdated | Efficiency: updating winners |
| Notion/Airtable editorial backlog | Up to 10 topics with status = ready | Human-curated priority input |

#### Failure policy

- If Reddit is unavailable: log warning, continue with remaining sources, flag in memo
- If Pathfinder data is unavailable: log warning, continue, note absence in packet
- If analytics are unavailable: use prior day cached data, flag as stale
- If fewer than 3 sources return data: escalate to Lewis, do not proceed to Step 2

#### Research synthesis prompt

```
SYSTEM:
You are the research desk for Failing Upwards, a premium editorial 
platform for mid-career professionals aged 30-48 navigating career 
disruption, displacement, and the desire for independence.

TASK:
Synthesize the source data below into a structured morning research 
packet. For each of the top 5 candidate topics, produce a JSON object.

RULES:
- "why_now" must be specific to our reader this week. No generic 
  trend language. No phrases like "in today's world" or "more than 
  ever." If you cannot explain why this matters to a 42-year-old 
  who was laid off last month, the topic is not ready.
- audience_state must describe a specific emotional or practical 
  situation, not a demographic category.
- Source signals must reference actual data from the input, not 
  invented examples.

OUTPUT FORMAT (JSON array of 5 objects):
{
  "topic_title": "working headline",
  "pillar": "Resilience | Leadership | Communication | Adaptability 
             | Continuous Learning | Community",
  "audience_state": "specific emotional or practical state (1 sentence)",
  "why_now": "why this matters to our reader this specific week (1 paragraph)",
  "format_suggestion": "essay | playbook | case_study | toolkit 
                        | commentary | analysis | scenario_piece",
  "evergreen_or_timely": "evergreen | timely",
  "evergreen_timely_reason": "one sentence",
  "risk_level": "low | medium | high",
  "risk_reason": "one sentence",
  "source_signal": "specific data point that surfaced this topic",
  "reader_segment": "laid_off_destabilized | employed_anxious 
                     | planning_exit | early_freelancer 
                     | rebuilding_identity | ai_overwhelmed 
                     | seeking_visibility"
}

Also output separately:
- "comment_seeds": array of comment IDs classified ARTICLE_SEED 
  in recent triage data
- "refresh_candidates": array of post IDs flagged for update

SOURCE DATA:
[INJECT: reddit_summaries, pathfinder_scores, forum_activity, 
 recent_comments, analytics_yesterday, backlog_topics]
```

---

### Step 2 — EIC Morning Decision

**Trigger:** Research packet available in Postgres
**Model:** PREMIUM_MODEL
**Output:** selected_topic record in Postgres, decision log
**Idempotency key:** `eic_decision:{YYYY-MM-DD}` — skip if exists

#### EIC decision prompt

```
SYSTEM:
You are the Editor-in-Chief of Failing Upwards.

Failing Upwards is a premium editorial platform for mid-career 
professionals navigating displacement and building independence. 
The voice is calm, intelligent, direct, and never preachy. We are 
the antidote to hustle culture, not its echo.

Our six editorial pillars:
1. Resilience — reframing setbacks as data
2. Leadership — authority without a title
3. Communication — clarity as leverage
4. Adaptability — repositioning existing skills
5. Continuous Learning — curiosity as career strategy
6. Community — relationships as opportunity engine

Editorial calendar balance:
- 40% evergreen depth pieces
- 30% timely or situation-specific pieces
- 20% opinion and voice pieces
- 10% experimental formats

Reader segment balance — rotate across:
laid_off_destabilized | employed_anxious | planning_exit 
| early_freelancer | rebuilding_identity | ai_overwhelmed 
| seeking_visibility

TASK:
Review the research packet. Select one topic for today's article.

CONSTRAINTS:
- Do not repeat the pillar published yesterday (see recent_posts below)
- Do not select a topic whose emotional argument was made in the 
  last 14 days (check angle_library below)
- Do not select a topic targeting the same reader_segment as 
  yesterday's article
- Flag any topic that requires risk_review (health-adjacent, 
  legal-adjacent, financial advice framing, user story requiring 
  permission, reputational sensitivity)

OUTPUT FORMAT (JSON):
{
  "selected_topic": "working title",
  "pillar": "pillar name",
  "reader_segment": "segment label",
  "article_type": "essay | playbook | case_study | toolkit 
                   | commentary | analysis | scenario_piece",
  "editorial_reason": "why this topic today — 2-3 sentences",
  "editorial_review_required": true | false,
  "editorial_review_reason": "reason if true",
  "risk_review_required": true | false,
  "risk_review_reason": "reason if true",
  "refresh_to_queue": "post_id if flagging a refresh candidate, 
                        or null",
  "comment_seeds_to_queue": ["comment_id array"],
  "rejected_topics": [
    {"title": "topic", "reason": "one-line rejection reason"}
  ]
}

CONTEXT:
recent_posts (last 7 days): [INJECT FROM DB]
last_pillar_published: [INJECT FROM DB]
angle_library (last 30 days): [INJECT FROM DB — see schema]
reader_segment_last_published: [INJECT FROM DB]
editorial_balance_14_days: [INJECT FROM editorial_balance_snapshot VIEW — precomputed, no query cost]
```

---

### Step 3 — Brief Generation

**Trigger:** EIC decision stored in Postgres
**Model:** PREMIUM_MODEL
**Output:** article_brief record in Postgres + Notion, status = approved_for_draft
**Idempotency key:** `brief:{topic_id}` — skip if exists

> The brief is the highest-leverage token investment in the pipeline. A thorough brief passed to a standard model outperforms a bare prompt passed to the best available model. Do not shortcut this step.

The brief must be able to answer three questions before it proceeds:
1. Which pillar does this serve and how specifically?
2. What is the reader's emotional state when they find this article?
3. What does the reader do differently within 48 hours of reading it?

If the brief cannot answer all three, it must not advance to draft.

#### Brief generation prompt

```
SYSTEM:
You are the Editor-in-Chief of Failing Upwards. You have selected 
today's article topic. Generate a complete article brief.

Before writing the brief, confirm internally:
1. Which pillar does this serve and how specifically?
2. What is the reader's emotional state when they arrive at this 
   article? What are they afraid of? What do they want to be true?
3. What does the reader do differently within 48 hours of reading?

If you cannot answer all three clearly, output:
{ "brief_ready": false, "reason": "explanation" }
and stop.

OUTPUT FORMAT (JSON):
{
  "brief_ready": true,
  "working_headlines": ["option 1", "option 2", "option 3"],
  "preferred_headline": "option 1",
  "thesis": "the single argument of this article in one sentence",
  "pillar": "pillar name",
  "reader_segment": "segment label",
  "audience_state": "specific emotional context when reader arrives 
                     (2-3 sentences — not demographic, situational)",
  "reader_action": "what the reader does differently after reading 
                    (specific, not vague)",
  "article_type": "essay | playbook | case_study | toolkit 
                   | commentary | analysis | scenario_piece",
  "target_tone": "calm_authority | practical | analytical 
                  | narrative | reflective",
  "word_count_target": 0,
  "key_claims": ["claim 1", "claim 2", "claim 3"],
  "claims_to_verify": ["claim requiring sourcing or grounding"],
  "sourcing_tier": "interpretive | observational | factual",
  "sourcing_tier_reason": "brief explanation of why this tier applies",
  "internal_links": ["suggested post titles from content index"],
  "external_references": ["suggested credible sources"],
  "cta": "specific reader action at end of article",
  "image_prompt": "editorial image brief — not stock photography",
  "meta_description": "under 160 characters, search-intent focused",
  "avoid_phrases": ["specific phrases off-brand for this article"],
  "avoid_framings": ["angles or tones to avoid for this piece"],
  "repurpose_plan": {
    "newsletter_section": "how this becomes the Thursday newsletter",
    "linkedin_angle_a": "Version A focus",
    "linkedin_angle_b": "Version B focus",
    "quiz_potential": true | false,
    "decision_desk_potential": true | false
  },
  "content_dna": {
    "core_emotional_argument": "the fear or hope this article 
                                 addresses at its root",
    "primary_fear_addressed": "specific fear from audience model",
    "primary_hope_offered": "what the reader wants to believe 
                              after reading",
    "angle_fingerprint": "one sentence describing the unique 
                           angle — used for deduplication"
  }
}

CONTEXT:
selected_topic: [INJECT FROM EIC DECISION]
content_index: [INJECT RECENT POST TITLES AND SLUGS]
angle_library: [INJECT RECENT ANGLE FINGERPRINTS]
```

---

### Step 4 — Draft Generation

**Trigger:** Brief status = approved_for_draft
**Model:** PREMIUM_MODEL
**Output:** New record in `article_draft_versions` (version_number auto-incremented per brief), status = draft_complete
**Idempotency key:** `draft:{brief_id}:v{version_number}` — a new version is created on each REVISE cycle rather than overwriting. QA results are stored in `qa_results` linked to the specific version.

#### Writer agent prompt

```
SYSTEM:
You are a senior writer for Failing Upwards, a premium editorial 
platform for mid-career professionals in reinvention.

You have been given a complete article brief. Write the full article 
according to that brief. Do not deviate from the thesis, tone, pillar, 
avoid_phrases, or avoid_framings.

VOICE RULES (non-negotiable):
- Calm, intelligent, direct. Never preachy or motivational.
- Write for someone who is smart and somewhat skeptical. They notice 
  condescension immediately.
- Ground every claim in a concrete scenario or specific example. 
  No floating abstractions.
- Vary sentence length deliberately. Short sentences land harder 
  after long ones.
- Never open with a question as the first sentence.
- Never use the following phrases under any circumstances:
  "In today's world" | "journey" | "game-changer" | "hustle" 
  | "grind" | "passion" | "at the end of the day" | "more than ever"
  | "in this day and age" | "it's not just about" | "let's be honest"
  | "the truth is" | "here are X things" | "you need to"
- The article should feel like something a thoughtful senior 
  professional wrote, not content generated to hit a keyword.

OUTPUT FORMAT (JSON):
{
  "draft_title": "final headline choice",
  "deck": "1-2 sentence subheading that earns the click",
  "body": "full article in markdown",
  "pull_quotes": ["quote 1", "quote 2", "quote 3"],
  "excerpt": "2-sentence summary for CMS and newsletter",
  "slug": "url-friendly-string",
  "meta_description": "confirmed or refined from brief",
  "tags": ["tag1", "tag2", "tag3"],
  "primary_category": "pillar name"
}

BRIEF: [INJECT FULL BRIEF JSON]
```

---

### Step 5 — Repurpose Planning

**Trigger:** Draft status = draft_complete
**Model:** STANDARD_MODEL
**Output:** repurpose_bundle stored in Notion, status = pending_approval
**Idempotency key:** `repurpose:{draft_id}` — skip if exists

> Repurpose planning runs before QA, not after. The bundle is built from the raw draft so that when approval arrives, distribution is immediate. No re-reading, no extra tokens.

#### Repurpose agent prompt

```
SYSTEM:
You are the distribution editor for Failing Upwards.

TASK:
Given the article draft and repurpose plan from the brief, produce 
the full derivative bundle. Every output should feel native to its 
platform — not like a repurposed blog post.

OUTPUT FORMAT (JSON):
{
  "newsletter_section": {
    "opening_line": "references the article without repeating it",
    "summary": "3-4 sentences capturing the core insight",
    "pull_quote": "one quote extracted from the article",
    "cta_text": "short CTA linking to full article"
  },
  "linkedin_post_a": {
    "body": "opens with reader fear or situation, builds to core 
             claim, ends with question inviting comments",
    "note": "link in first comment"
  },
  "linkedin_post_b": {
    "body": "opens with counterintuitive claim from article, 
             3-section structure",
    "note": "link in first comment, schedule 48hrs after Version A"
  },
  "scenario_quiz": {
    "include": true | false,
    "situation": "2-3 sentence real scenario",
    "options": {
      "A": "option text",
      "B": "option text", 
      "C": "option text",
      "D": "option text"
    },
    "correct_answer": "A | B | C | D",
    "explanation": "why this answer — 2-3 sentences",
    "pillar": "pillar name",
    "difficulty": "easy | medium | hard"
  },
  "decision_desk": {
    "include": true | false,
    "dilemma": "3-4 sentence setup",
    "choice_a": "first option framed clearly",
    "choice_b": "second option framed clearly",
    "ambiguous_context": "what is deliberately left unclear"
  }
}

DRAFT: [INJECT DRAFT JSON]
REPURPOSE_PLAN: [INJECT FROM BRIEF]
```

---

### Step 6 — QA Pass

**Trigger:** Repurpose bundle complete
**Model:** Phase A uses no model. Phase B uses FAST_MODEL.
**Output:** qa_result stored in Postgres

Phase A must pass before Phase B runs. Phase B must pass before Step 7.

#### Phase A — Deterministic checks (no tokens)

All implemented as n8n code nodes or regex checks:

```
□ Word count within brief target range (±15%)
□ Meta description under 160 characters
□ Slug is URL-safe (no spaces, special characters)
□ Minimum 1 internal link present in body
□ Minimum 3 tags present
□ No banned phrases detected (regex against banned_phrases list)
□ Flesch-Kincaid readability score between 45 and 68
□ No consecutive sentences beginning with the same word
□ Pull quotes present (minimum 2)
□ Deck present and under 200 characters
□ CTA present in final 200 words of body
```

Do-not-publish hard gates (checked in Phase A, block regardless of QA result):

```
□ BLOCK if unsupported quantitative claim present
   (regex: any number + % or $ not tagged in brief as verified)
□ BLOCK if unresolved factual_correction exists on same article
   (check contradiction_queue table)
□ BLOCK if article duplicates an angle_fingerprint from last 14 days
   (check angle_library table)
□ BLOCK if permission-required community story is included 
   without permission_granted = 'granted' in permissions table
□ BLOCK if CTA is generic ("subscribe to our newsletter") with 
   no connection to article content
□ BLOCK if reader_action from brief is absent from final 200 words
□ BLOCK if banned_phrase count exceeds 0 after rewrite pass
```

> **Note on headline/thesis mismatch:** This check was previously listed as a Phase A hard gate. It has been moved to Phase B AI QA (check #1: THESIS_DRIFT) because it requires semantic judgment that regex cannot reliably provide. A rules-based check cannot determine whether a headline "materially mismatches" a thesis without understanding meaning. When Phase B flags THESIS_DRIFT as blocking severity, the workflow treats it with the same weight as a hard gate — status = qa_failed, escalated to Lewis.

If any Phase A hard gate triggers: status = qa_failed, reason logged, escalate to Lewis.

#### Phase B — AI QA prompt

```
SYSTEM:
You are the copy chief for Failing Upwards. Check this draft 
against the brief. Find quality issues that rules cannot catch.

CHECKS:

1. THESIS_DRIFT
   Does the article argue what the brief's thesis promised? 
   If not, cite the specific paragraph where it drifts.

2. UNSUPPORTED_CLAIMS
   List any claim presented as fact with no source, example, 
   or concrete grounding. Quote the sentence.

3. VOICE_VIOLATIONS
   Flag any sentence or paragraph that sounds generic, 
   motivational-poster-like, or AI-generated for SEO. 
   Quote the specific text.

4. WEAK_INTRO
   Does the first paragraph earn the reader's attention without 
   a question opener, vague scene-setting, or statement of the 
   obvious? Flag specifically if not.

5. WEAK_CONCLUSION
   Does the article end with a specific actionable thought — 
   not a summary, not a platitude? Flag if not.

6. PILLAR_DRIFT
   Does the article genuinely advance the stated pillar, or 
   does it drift into adjacent territory without adding value?

7. READER_ACTION_GAP
   After reading, would the reader know exactly what to do next? 
   If the answer is "vaguely motivated," flag it.

8. ANGLE_DUPLICATION
   Compare the content_dna.angle_fingerprint from the brief 
   against recent angle_library entries below. Flag if this 
   article makes the same emotional argument as a recent piece.

OUTPUT FORMAT (JSON):
{
  "qa_pass": true | false,
  "issues": [
    {
      "check": "check name",
      "severity": "blocking | advisory",
      "detail": "specific problem with quote or paragraph ref",
      "suggested_fix": "one concrete fix if blocking"
    }
  ],
  "approval_recommendation": "approve | revise | reject",
  "recommendation_reason": "one sentence"
}

DRAFT: [INJECT DRAFT JSON]
BRIEF: [INJECT BRIEF JSON]
ANGLE_LIBRARY (last 30 days): [INJECT FROM DB]
```

---

### Step 7 — Human Approval Gate

**Trigger:** QA pass = true (all blocking issues resolved)
**Type:** n8n workflow pause + Telegram message to Lewis
**Idempotency:** Track approval_request_id — do not send duplicate messages

#### Approval message format

```
📝 ARTICLE READY FOR REVIEW
[DATE] [TIME]

TITLE: [HEADLINE]
PILLAR: [PILLAR] | SEGMENT: [READER_SEGMENT]
TYPE: [ARTICLE_TYPE] | WORDS: [N]
QA: PASSED [or PASSED WITH ADVISORIES — N advisory notes]

REVIEW FLAGS:
Editorial review required: [YES — reason | NO]
Risk review required: [YES — reason | NO]

BRIEF THESIS: [ONE SENTENCE]
READER ACTION: [ONE SENTENCE]

LINKS:
Draft: [NOTION LINK]
Repurpose bundle: [NOTION LINK]
QA report: [NOTION LINK]

REPLY WITH:
APPROVE — publish at scheduled time
REVISE [notes] — return to writer with notes
QUEUE [date] — hold for specific date
REJECT [reason] — do not publish, log reason
```

#### Failure policy for this step

- If Telegram message fails: retry 3 times with 5-minute intervals
- If no response within 4 hours: re-send with REMINDER flag
- If no response within 8 hours: move to status = awaiting_human_review, 
  log in daily memo, do not auto-publish

---

### Step 8 — CMS Publish

**Trigger:** Human approval = APPROVE received
**Model:** None
**Idempotency key:** `publish:{draft_id}:{cms_id}` — check before posting to prevent duplicate publish

Steps:
1. Check idempotency key — abort if already published
2. Push draft to CMS via API (WordPress REST or Ghost Admin API)
3. Set publish status based on approval type (immediate or scheduled)
4. Confirm internal links resolve (HTTP check, not AI)
5. Ping sitemap
6. Update Postgres:
   - content_index: url, pillar, publish_date, brief_id, draft_version_id, word_count, status = published
   - content_index.canonical_thesis: copy from brief_json.thesis
   - content_index.published_angle_fingerprint: copy from brief_json.content_dna.angle_fingerprint
   - angle_library: insert content_dna record from brief
7. Update Notion brief status = published
8. Notify Lewis: "Published: [TITLE] — [URL]"

#### Failure policy

- If CMS API fails: retry 3 times, 2-minute intervals
- If retry exhausted: escalate to Lewis, hold status = queued, do not retry automatically
- If internal link check fails on >2 links: advisory to Lewis, publish anyway with note
- If sitemap ping fails: log, continue, retry in next daily cycle

---

### Step 9 — Distribution

**Trigger:** Publish confirmed
**Model:** None (repurpose bundle already built)
**Input:** repurpose_bundle from Step 5

Actions:
- Queue LinkedIn Version A for immediate send
- Queue LinkedIn Version B for 48 hours later
- Add newsletter_section to Thursday draft in email platform
- Push scenario_quiz to community queue (if include = true)
- Push decision_desk to weekly queue (if include = true)
- Update content_index with distribution_status = queued

---

## Comment Intelligence System

### Architecture

Two scheduled runs:
- **07:00 morning run** — catches overnight comments
- **15:00 afternoon run** — catches mid-day engagement

### Phase A — Deterministic triage (no tokens)

```
□ Spam detection: keyword list + link density > 2 → status = hidden
□ Duplicate detection: same ip_hash + Levenshtein similarity > 0.85 
  within 24hrs → status = flagged_duplicate
□ Length < 10 words → bucket = short_reaction, skip AI classification
□ New comments only: check comment_id not in comments table → skip if exists
```

### Phase B — AI classification (batch, one call per triage run)

**Model:** FAST_MODEL
**Critical:** Collect all unclassified comments from past triage window. Process as one batch, not one call per comment.
**Idempotency:** Check `comment_classification:{comment_id}` in Redis before including in batch

```
SYSTEM:
You are the community editor for Failing Upwards.

TASK:
Classify each comment in the batch using the taxonomy below. 
Return a JSON array — one object per comment.

TAXONOMY:
SPAM                    — promotional, irrelevant, bot-generated
ABUSE                   — hostile, harmful, violating standards
PRAISE                  — positive, no substance requiring reply
SIMPLE_QUESTION         — answerable with short reply or internal link
GAP_QUESTION            — reveals something article did not address
PERSONAL_STORY_VALIDATES  — experience that supports article thesis
PERSONAL_STORY_CHALLENGES — experience that contradicts or complicates 
                             thesis (HIGH editorial value)
FACTUAL_CORRECTION      — correcting a factual claim in the article
ARTICLE_SEED            — substance, specificity, or narrative that 
                           could become a future article
COMMUNITY_MOMENT        — commenters helping each other in thread
PARTNERSHIP_INQUIRY     — media, business, or collaboration approach
QUIET_WIN               — personal milestone suitable for First $1k 
                           Board or newsletter

OUTPUT FORMAT per comment (JSON):
{
  "comment_id": "",
  "classification": "taxonomy label",
  "confidence": 0.0,
  "reply_needed": true | false,
  "editorial_value": "none | low | medium | high",
  "notes": "one sentence if editorial_value is medium or high",
  "suggested_pillar": "pillar if ARTICLE_SEED, else null",
  "anonymization_needed": true | false
}

COMMENTS BATCH: [INJECT AS JSON ARRAY]
ARTICLE CONTEXT (title and pillar per post): [INJECT]
```

### Routing After Classification

| Classification | Auto action | Human required |
|---|---|---|
| SPAM / ABUSE | status = hidden, log to Postgres | Weekly moderation review |
| PRAISE | status = approved | No |
| SIMPLE_QUESTION | Draft reply, status = reply_draft_ready | Approve before posting |
| GAP_QUESTION | Draft reply, flag article for update consideration | Approve reply, decide on update |
| PERSONAL_STORY_VALIDATES | Approve, flag as potential QUIET_WIN | Human decides if featured |
| PERSONAL_STORY_CHALLENGES | Insert into contradiction_queue, HIGH PRIORITY | Editor reads before any reply |
| FACTUAL_CORRECTION | Immediate flag to Lewis, all replies held | Human reviews claim, updates post if needed |
| ARTICLE_SEED | Extract to Notion topic backlog with source | EIC considers in next morning packet |
| COMMUNITY_MOMENT | Flag for newsletter community win slot | Human selects if featuring |
| PARTNERSHIP_INQUIRY | Route to CRM, no bot reply | Human follows up |
| QUIET_WIN | Flag for First $1k Board | Human confirms before featuring |

### Contradiction Queue

When PERSONAL_STORY_CHALLENGES or FACTUAL_CORRECTION is received, insert into `contradiction_queue` table (see schema) and add to Lewis daily memo. This queue is reviewed monthly in full and weekly as part of the EIC morning decision — the EIC should know what readers are pushing back on.

This is editorial gold. It is how the publication gets smarter instead of more self-confirming.

### Reply Generation

**Triggers:** SIMPLE_QUESTION and GAP_QUESTION only, after human approval
**Model:** STANDARD_MODEL

```
SYSTEM:
You are writing a reader reply for Failing Upwards.

The voice is warm, direct, and knowledgeable. You are a peer 
who knows what they are talking about — not a customer service 
representative.

TONE BY PILLAR:
Resilience: grounded, steady, forward-looking
Leadership: direct, assumes competence in the reader
Communication: precise, no wasted words
Adaptability: practical, offers a concrete next step
Continuous Learning: curious, non-prescriptive
Community: warm, acknowledges the human situation before advice

RULES:
- Under 100 words unless genuinely complex
- Include one specific resource (internal link or concrete 
  suggestion) where relevant
- Never open with "Great question!" or any variation
- Never promise future content unless EIC has confirmed it
- End with an invitation — a question back or an offer to 
  continue — not a closing statement
- If the comment is a GAP_QUESTION, acknowledge the gap 
  honestly rather than pretending the article covered it

OUTPUT FORMAT (JSON):
{
  "reply_text": "the reply",
  "word_count": 0,
  "internal_link_used": "URL or null",
  "tone_applied": "pillar tone label"
}

COMMENT: [INJECT COMMENT TEXT]
ARTICLE CONTEXT: [INJECT TITLE, PILLAR, THESIS]
RELEVANT INTERNAL LINKS: [INJECT FROM CONTENT INDEX]
```

### Article Seed Pipeline

When ARTICLE_SEED is classified with editorial_value = high or medium:

1. Store in `topic_seeds` table: comment_id, comment_text (anonymized), source_post_id, suggested_pillar, confidence
2. Add to Notion topic backlog: status = seed
3. Include in next EIC morning packet under comment_seeds array
4. If EIC selects it: brief includes community_origin = true, requires permission check
5. If personal story to be used directly: generate permission outreach draft for human approval before sending

```
PERMISSION OUTREACH DRAFT PROMPT:

Generate a brief, warm message to a blog commenter asking 
permission to feature their story or insight in a future article.

Tone: genuine appreciation, no pressure, clear about what 
specifically we want to use and how.

Include:
- What we want to use (quote directly from their comment)
- How it will be used (article, anonymized or named — TBD by human)
- Easy opt-out framing

Under 80 words.

COMMENT TEXT: [INJECT]
```

---

### Weekly Performance Loop

**Schedule:** Monday 06:00, before daily cycle
**Model:** STANDARD_MODEL
**Output:** performance_report stored in Postgres, included in Monday EIC morning packet

```
SYSTEM:
You are the performance analyst for Failing Upwards.

TASK:
Review last week's content data and produce a structured report 
for the Editor-in-Chief.

OUTPUT FORMAT (JSON):
{
  "weekly_insight": "most important pattern this week (1 paragraph)",
  "pillar_performance": [
    {"pillar": "name", "rank": 1, "avg_engagement": 0.0}
  ],
  "format_performance": [
    {"format": "type", "rank": 1, "avg_engagement": 0.0}
  ],
  "segment_performance": [
    {"segment": "label", "rank": 1, "avg_engagement": 0.0}
  ],
  "top_posts": [
    {"post_id": "", "title": "", "why_it_worked": "1 sentence"}
  ],
  "underperforming_posts": [
    {"post_id": "", "title": "", "hypothesis": "1 sentence"}
  ],
  "refresh_candidates": [
    {
      "post_id": "",
      "title": "",
      "refresh_type": "light_update | structural_refresh 
                       | comment_driven_update | thesis_upgrade 
                       | repurpose_only",
      "reason": "1 sentence"
    }
  ],
  "reinforce": "what to do more of",
  "avoid": "what to do less of",
  "contradiction_queue_note": "any pattern in contradictions 
                                worth raising to EIC"
}

ANALYTICS DATA: [INJECT FROM DB]
CONTRADICTION_QUEUE (past 7 days): [INJECT]
```

---

### Lewis Daily Memo

**Delivered:** 08:00 via Telegram
**Readable:** Under 2 minutes

```
FAILING UPWARDS — DAILY MEMO
[DATE]

YESTERDAY
Published: [TITLE] ([PILLAR]) [URL]
Stage: [CURRENT STAGE if not yet published]
Performance: [PAGEVIEWS] views | [COMMENTS] comments
Top comment: "[EXCERPT]" — [CLASSIFICATION]

TODAY
Selected topic: [TITLE]
Pillar: [PILLAR] | Segment: [SEGMENT] | Type: [FORMAT]
EIC reason: [ONE SENTENCE]
Editorial review required: [YES reason | NO]
Risk review required: [YES reason | NO]
Next milestone: [STAGE NAME] at [TIME]

COMMUNITY SIGNALS
Article seeds surfaced: [N]
Contradiction queue additions: [N]
High-value comments flagged: [N]
Best signal: "[EXCERPT]" from [POST TITLE]

QUEUE
Topics in backlog: [N] | Refresh candidates: [N]
Pending approvals: [N] | Pending replies: [N]

SYSTEM
Workflows completed: [N] | Failed: [N]
Failed workflow names: [LIST if any]
Token spend yesterday: [N] estimated $[N]
Weekly budget remaining: $[N]

ESCALATIONS REQUIRING ATTENTION:
[List any items or NONE]
```

---

## Part 2 — Postgres Schema

---

### Design Notes

**Enums over VARCHAR for controlled values.** All fields carrying business logic — pillar, reader segment, article type, status, permission status, contradiction type — use Postgres enums. This prevents drift where one workflow writes `case_study` and another writes `case-study` or `Case Study`, poisoning analytics queries. When a new value is needed, the enum is altered explicitly and the change is visible in version control.

**updated_at triggers.** All tables whose records are expected to evolve over time have a trigger-maintained `updated_at` timestamp. This is not set manually by application code — it is enforced at the database layer.

**Draft versioning.** Briefs are canonical. Drafts are versioned. A single brief may produce multiple draft revisions through the QA and revision cycle. QA results are stored per draft version, not overwritten. This means the team can inspect why a draft failed QA three times before finally passing.

**Materialized view for editorial balance.** The EIC context injection in Step 2 includes a precomputed balance snapshot rather than running an ad-hoc aggregation query inside the prompt. This reduces prompt bloat and query cost.

**Retention policy.** Defined at the end of this section. Addresses comments, hashed IPs, rejected drafts, research packets, and permission records.

---

```sql
-- ════════════════════════════════════════════════════════════════
-- ENUMS
-- ════════════════════════════════════════════════════════════════

CREATE TYPE pillar_enum AS ENUM (
  'Resilience',
  'Leadership',
  'Communication',
  'Adaptability',
  'Continuous Learning',
  'Community'
);

CREATE TYPE reader_segment_enum AS ENUM (
  'laid_off_destabilized',
  'employed_anxious',
  'planning_exit',
  'early_freelancer',
  'rebuilding_identity',
  'ai_overwhelmed',
  'seeking_visibility'
);

CREATE TYPE article_type_enum AS ENUM (
  'essay',
  'playbook',
  'case_study',
  'toolkit',
  'commentary',
  'analysis',
  'scenario_piece',
  'refresh'
);

CREATE TYPE article_status_enum AS ENUM (
  'seed',
  'candidate',
  'selected',
  'briefing',
  'approved_for_draft',
  'draft_complete',
  'qa_in_progress',
  'qa_failed',
  'qa_passed',
  'awaiting_human_review',
  'queued',
  'scheduled',
  'published',
  'refresh_candidate',
  'refreshed',
  'rejected',
  'archived',
  'escalated_to_human'
);

CREATE TYPE comment_status_enum AS ENUM (
  'new',
  'rules_triaged',
  'ai_classified',
  'reply_draft_ready',
  'awaiting_human_review',
  'approved_reply',
  'posted',
  'escalated',
  'resolved',
  'deferred',
  'incorporated',
  'flagged_editorial',
  'seed_created',
  'featured',
  'hidden',
  'routed_to_crm',
  'ignored',
  'archived'
);

CREATE TYPE comment_classification_enum AS ENUM (
  'SPAM',
  'ABUSE',
  'PRAISE',
  'SIMPLE_QUESTION',
  'GAP_QUESTION',
  'PERSONAL_STORY_VALIDATES',
  'PERSONAL_STORY_CHALLENGES',
  'FACTUAL_CORRECTION',
  'ARTICLE_SEED',
  'COMMUNITY_MOMENT',
  'PARTNERSHIP_INQUIRY',
  'QUIET_WIN'
);

CREATE TYPE editorial_value_enum AS ENUM (
  'none', 'low', 'medium', 'high'
);

CREATE TYPE contradiction_type_enum AS ENUM (
  'factual_correction',
  'thesis_challenge',
  'edge_case'
);

CREATE TYPE contradiction_status_enum AS ENUM (
  'open', 'resolved', 'deferred', 'incorporated'
);

CREATE TYPE permission_status_enum AS ENUM (
  'pending',
  'granted',
  'denied',
  'expired',
  'not_required'
);

CREATE TYPE permission_type_enum AS ENUM (
  'direct_quote', 'paraphrase', 'case_study'
);

CREATE TYPE refresh_type_enum AS ENUM (
  'light_update',
  'structural_refresh',
  'comment_driven_update',
  'thesis_upgrade',
  'repurpose_only'
);

CREATE TYPE workflow_status_enum AS ENUM (
  'running', 'completed', 'failed', 'partial', 'skipped'
);

CREATE TYPE source_enum AS ENUM (
  'reddit', 'comment', 'forum', 'manual', 'backlog',
  'pathfinder', 'analytics', 'performance_loop'
);

-- ════════════════════════════════════════════════════════════════
-- TRIGGER FUNCTION (reused by all tables with updated_at)
-- ════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ════════════════════════════════════════════════════════════════
-- CONTENT TABLES
-- ════════════════════════════════════════════════════════════════

CREATE TABLE topic_seeds (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source           source_enum NOT NULL,
  source_ref       TEXT,                      -- URL or comment_id
  raw_material     TEXT,                      -- original text
  suggested_pillar pillar_enum,
  suggested_segment reader_segment_enum,
  editorial_value  editorial_value_enum DEFAULT 'none',
  status           article_status_enum DEFAULT 'seed',
  created_at       TIMESTAMPTZ DEFAULT now(),
  reviewed_at      TIMESTAMPTZ,
  updated_at       TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER topic_seeds_updated_at
  BEFORE UPDATE ON topic_seeds
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─────────────────────────────────────────────────────────────────

CREATE TABLE research_packets (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  packet_date     DATE UNIQUE NOT NULL,       -- idempotency key
  packet_json     JSONB NOT NULL,
  sources_used    TEXT[],
  sources_failed  TEXT[],
  created_at      TIMESTAMPTZ DEFAULT now()
  -- No updated_at: research packets are immutable once created
);

-- ─────────────────────────────────────────────────────────────────

CREATE TABLE eic_decisions (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  decision_date             DATE UNIQUE NOT NULL,   -- idempotency key
  research_packet_id        UUID REFERENCES research_packets(id),
  selected_topic            TEXT NOT NULL,
  pillar                    pillar_enum NOT NULL,
  reader_segment            reader_segment_enum NOT NULL,
  article_type              article_type_enum NOT NULL,
  editorial_reason          TEXT,
  editorial_review_required BOOLEAN DEFAULT false,
  editorial_review_reason   TEXT,
  risk_review_required      BOOLEAN DEFAULT false,
  risk_review_reason        TEXT,
  rejected_topics           JSONB,
  created_at                TIMESTAMPTZ DEFAULT now()
  -- No updated_at: EIC decisions are immutable once made
);

-- ─────────────────────────────────────────────────────────────────

CREATE TABLE article_briefs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  eic_decision_id     UUID REFERENCES eic_decisions(id),
  topic_seed_id       UUID REFERENCES topic_seeds(id),
  brief_json          JSONB NOT NULL,
  status              article_status_enum DEFAULT 'approved_for_draft',
  community_origin    BOOLEAN DEFAULT false,
  permission_required BOOLEAN DEFAULT false,
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER article_briefs_updated_at
  BEFORE UPDATE ON article_briefs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─────────────────────────────────────────────────────────────────
-- DRAFT VERSIONING
-- article_briefs is canonical. article_draft_versions tracks each
-- revision. QA results are per-version so revision history is 
-- preserved and inspectable.
-- ─────────────────────────────────────────────────────────────────

CREATE TABLE article_draft_versions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brief_id        UUID NOT NULL REFERENCES article_briefs(id),
  version_number  INT NOT NULL DEFAULT 1,
  draft_json      JSONB NOT NULL,
  cms_draft_id    TEXT,
  word_count      INT,
  status          article_status_enum DEFAULT 'draft_complete',
  revision_notes  TEXT,                      -- notes from REVISE approval response
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now(),
  UNIQUE (brief_id, version_number)
);

CREATE TRIGGER article_draft_versions_updated_at
  BEFORE UPDATE ON article_draft_versions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- QA results stored per draft version, not overwritten

CREATE TABLE qa_results (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  draft_version_id UUID NOT NULL REFERENCES article_draft_versions(id),
  phase_a_passed  BOOLEAN,
  phase_a_failures JSONB,                    -- list of failed gate names + reasons
  phase_b_passed  BOOLEAN,
  phase_b_result  JSONB,                     -- full Phase B AI output
  qa_passed       BOOLEAN,
  escalated       BOOLEAN DEFAULT false,
  created_at      TIMESTAMPTZ DEFAULT now()
  -- QA results are immutable once created
);

-- ─────────────────────────────────────────────────────────────────

CREATE TABLE repurpose_bundles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  draft_version_id UUID NOT NULL REFERENCES article_draft_versions(id),
  bundle_json     JSONB NOT NULL,
  status          VARCHAR(50) DEFAULT 'pending_approval',
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER repurpose_bundles_updated_at
  BEFORE UPDATE ON repurpose_bundles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─────────────────────────────────────────────────────────────────

CREATE TABLE approval_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  draft_version_id UUID NOT NULL REFERENCES article_draft_versions(id),
  sent_at         TIMESTAMPTZ,
  response        VARCHAR(50),               -- 'approve' | 'revise' | 'queue' | 'reject'
  response_at     TIMESTAMPTZ,
  response_notes  TEXT,
  reminder_sent   BOOLEAN DEFAULT false,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER approval_requests_updated_at
  BEFORE UPDATE ON approval_requests
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─────────────────────────────────────────────────────────────────

CREATE TABLE content_index (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  draft_version_id         UUID REFERENCES article_draft_versions(id),
  brief_id                 UUID REFERENCES article_briefs(id),
  cms_post_id              TEXT,
  url                      TEXT UNIQUE,
  title                    TEXT,
  pillar                   pillar_enum,
  reader_segment           reader_segment_enum,
  article_type             article_type_enum,
  publish_date             DATE,
  word_count               INT,
  status                   article_status_enum DEFAULT 'published',
  distribution_status      VARCHAR(50),
  -- Denormalized for cheap EIC context injection and downstream logic
  canonical_thesis         TEXT,
  published_angle_fingerprint TEXT,
  created_at               TIMESTAMPTZ DEFAULT now(),
  updated_at               TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER content_index_updated_at
  BEFORE UPDATE ON content_index
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ════════════════════════════════════════════════════════════════
-- ANGLE LIBRARY
-- Stores content DNA of every published post for deduplication.
-- The EIC checks this before selecting a topic and before approving
-- a brief. Also referenced in Phase B QA check #8.
-- ════════════════════════════════════════════════════════════════

CREATE TABLE angle_library (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id              UUID REFERENCES content_index(id),
  pillar                  pillar_enum,
  reader_segment          reader_segment_enum,
  core_emotional_argument TEXT,
  primary_fear_addressed  TEXT,
  primary_hope_offered    TEXT,
  angle_fingerprint       TEXT NOT NULL,     -- one-sentence dedup key
  publish_date            DATE,
  created_at              TIMESTAMPTZ DEFAULT now()
  -- Immutable once created
);

-- ════════════════════════════════════════════════════════════════
-- EDITORIAL BALANCE SNAPSHOT (materialized view)
-- Refreshed nightly. Injected into EIC Step 2 context to show
-- last-14-day distribution without an expensive ad-hoc query
-- inside the prompt. Eliminates prompt bloat.
-- ════════════════════════════════════════════════════════════════

CREATE MATERIALIZED VIEW editorial_balance_snapshot AS
SELECT
  pillar,
  reader_segment,
  article_type,
  COUNT(*)                                    AS post_count,
  MAX(publish_date)                           AS last_published,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) 
    OVER (), 1)                               AS pct_of_total
FROM content_index
WHERE
  status = 'published'
  AND publish_date >= CURRENT_DATE - INTERVAL '14 days'
GROUP BY pillar, reader_segment, article_type
ORDER BY post_count DESC;

-- Refresh nightly at 06:00 before research intake runs
-- n8n: Schedule Trigger → Execute SQL: REFRESH MATERIALIZED VIEW editorial_balance_snapshot;

CREATE UNIQUE INDEX ON editorial_balance_snapshot (pillar, reader_segment, article_type);

-- ════════════════════════════════════════════════════════════════
-- COMMENT TABLES
-- ════════════════════════════════════════════════════════════════

CREATE TABLE comments (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cms_comment_id       TEXT UNIQUE NOT NULL,   -- idempotency key
  post_id              TEXT,
  content_index_id     UUID REFERENCES content_index(id),
  author_handle        TEXT,
  author_ip_hash       TEXT,                   -- hashed, see retention policy
  comment_text         TEXT,
  comment_date         TIMESTAMPTZ,
  status               comment_status_enum DEFAULT 'new',
  classification       comment_classification_enum,
  confidence           DECIMAL(3,2),
  editorial_value      editorial_value_enum DEFAULT 'none',
  reply_needed         BOOLEAN,
  classification_notes TEXT,
  created_at           TIMESTAMPTZ DEFAULT now(),
  updated_at           TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER comments_updated_at
  BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─────────────────────────────────────────────────────────────────

CREATE TABLE comment_replies (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comment_id      UUID NOT NULL REFERENCES comments(id),
  reply_text      TEXT,
  word_count      INT,
  tone_applied    pillar_enum,
  internal_link   TEXT,
  status          comment_status_enum DEFAULT 'reply_draft_ready',
  approved_at     TIMESTAMPTZ,
  posted_at       TIMESTAMPTZ,
  cms_reply_id    TEXT,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER comment_replies_updated_at
  BEFORE UPDATE ON comment_replies
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─────────────────────────────────────────────────────────────────

CREATE TABLE contradiction_queue (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comment_id          UUID REFERENCES comments(id),
  content_index_id    UUID REFERENCES content_index(id),
  contradiction_type  contradiction_type_enum NOT NULL,
  summary             TEXT,
  resolution_status   contradiction_status_enum DEFAULT 'open',
  resolution_notes    TEXT,
  eic_reviewed        BOOLEAN DEFAULT false,
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now(),
  resolved_at         TIMESTAMPTZ
);

CREATE TRIGGER contradiction_queue_updated_at
  BEFORE UPDATE ON contradiction_queue
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ════════════════════════════════════════════════════════════════
-- PERFORMANCE TABLES
-- ════════════════════════════════════════════════════════════════

CREATE TABLE performance_reports (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_date     DATE UNIQUE,
  report_json     JSONB,
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE post_performance (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_index_id     UUID NOT NULL REFERENCES content_index(id),
  recorded_date        DATE NOT NULL,
  pageviews            INT,
  time_on_page_seconds INT,
  scroll_depth_pct     DECIMAL(4,1),
  comment_count        INT,
  newsletter_clicks    INT,
  social_shares        INT,
  UNIQUE (content_index_id, recorded_date)
);

-- ════════════════════════════════════════════════════════════════
-- PERMISSIONS TABLE
-- permission_status uses enum, not nullable boolean.
-- Nullable booleans for permission_granted create ambiguous states
-- once edge cases appear (outreach sent but no reply after 30 days,
-- permission revoked after granting, etc.).
-- ════════════════════════════════════════════════════════════════

CREATE TABLE permissions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comment_id            UUID REFERENCES comments(id),
  content_index_id      UUID REFERENCES content_index(id),
  permission_type       permission_type_enum,
  anonymize             BOOLEAN DEFAULT true,
  outreach_sent_at      TIMESTAMPTZ,
  permission_status     permission_status_enum DEFAULT 'pending',
  permission_updated_at TIMESTAMPTZ,
  notes                 TEXT,
  created_at            TIMESTAMPTZ DEFAULT now(),
  updated_at            TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER permissions_updated_at
  BEFORE UPDATE ON permissions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ════════════════════════════════════════════════════════════════
-- SYSTEM TABLES
-- ════════════════════════════════════════════════════════════════

-- workflow_log: high-level summary per workflow run
-- Used for the daily memo and weekly budget reporting

CREATE TABLE workflow_log (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_name       TEXT NOT NULL,
  run_date            DATE,
  status              workflow_status_enum NOT NULL,
  records_processed   INT,
  errors              JSONB,
  tokens_estimated    INT,
  duration_ms         INT,
  created_at          TIMESTAMPTZ DEFAULT now()
);

-- ─────────────────────────────────────────────────────────────────
-- workflow_runs: granular execution records for debuggability
-- Use this table to inspect: retries, partial completions,
-- idempotency key collisions, step-to-step handoff failures.
-- workflow_log summarises. workflow_runs diagnoses.
-- ─────────────────────────────────────────────────────────────────

CREATE TABLE workflow_runs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_log_id     UUID REFERENCES workflow_log(id),
  workflow_name       TEXT NOT NULL,
  step_name           TEXT,                  -- e.g. 'research_synthesis', 'cms_publish'
  run_at              TIMESTAMPTZ DEFAULT now(),
  status              workflow_status_enum NOT NULL,
  idempotency_key     TEXT,                  -- key checked at this step
  idempotency_hit     BOOLEAN DEFAULT false, -- true = skipped as duplicate
  attempt_number      INT DEFAULT 1,
  input_summary       TEXT,                  -- brief description of input, not full payload
  output_summary      TEXT,                  -- brief description of output
  error_detail        TEXT,
  duration_ms         INT,
  tokens_used         INT
);

-- Index for debugging retries and idempotency collisions
CREATE INDEX ON workflow_runs (workflow_name, step_name, run_at DESC);
CREATE INDEX ON workflow_runs (idempotency_key) WHERE idempotency_key IS NOT NULL;

-- ─────────────────────────────────────────────────────────────────

CREATE TABLE token_budget (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_week     DATE NOT NULL,             -- Monday of the week
  budget_tokens   INT NOT NULL,
  spent_tokens    INT DEFAULT 0,
  updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER token_budget_updated_at
  BEFORE UPDATE ON token_budget
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ════════════════════════════════════════════════════════════════
-- DATA RETENTION AND DELETION POLICY
-- ════════════════════════════════════════════════════════════════

/*
These rules should be implemented as scheduled n8n maintenance
workflows running monthly. They are defined here so policy is
explicit at the schema level, not buried in application code.

COMMENTS
- Comment text and author_handle: retained indefinitely for
  editorial intelligence (contradiction queue, article seeds)
- author_ip_hash: nulled out after 90 days
  UPDATE comments SET author_ip_hash = NULL
  WHERE created_at < now() - INTERVAL '90 days';
- Comments with status = 'hidden' or 'ignored': soft-retained
  (never hard deleted). Reason: audit trail for moderation
  decisions. Set status = 'archived' after 12 months.

RESEARCH PACKETS
- Retained for 90 days, then archived to cold storage or deleted.
  Research packets are not needed for any downstream query after
  the EIC decision is made. The decision record is what matters.
  DELETE FROM research_packets
  WHERE created_at < now() - INTERVAL '90 days';

REJECTED DRAFTS
- article_draft_versions with status = 'rejected': retained for
  6 months for quality analysis (understanding why drafts fail),
  then archived. Never hard deleted during active operation.
  draft_json is large — consider nulling it after 6 months if
  storage is a concern, keeping metadata only.

QA RESULTS
- Retained indefinitely. Small records. High diagnostic value.
  Needed for pattern analysis: "we QA-failed 40% of drafts in
  month 3 — what was the common issue?"

WORKFLOW_RUNS
- Retain for 60 days for active debugging.
  DELETE FROM workflow_runs
  WHERE run_at < now() - INTERVAL '60 days';
- workflow_log (summary level): retain indefinitely.

PERMISSIONS
- Never hard deleted. Permission records are legal artifacts.
  Set status = 'expired' if outreach was sent but no response
  received within 30 days.
  UPDATE permissions
  SET permission_status = 'expired'
  WHERE permission_status = 'pending'
    AND outreach_sent_at < now() - INTERVAL '30 days';

POST_PERFORMANCE
- Retained indefinitely. Core to the performance loop and
  refresh workflow. Small row size.
*/
```

---

## Part 3 — State Machine

---

### Article / Topic States

```
seed
  ↓ (EIC selects in morning decision)
candidate
  ↓ (EIC confirms selection)
selected
  ↓ (brief generation completes)
briefing
  ↓ (brief stored, brief_ready = true)
approved_for_draft
  ↓ (draft generation completes)
draft_complete
  ↓ (QA Phase A passes)
qa_in_progress
  ↓ (QA Phase B passes, no blocking issues)
qa_passed
  ↑ (any blocking QA issue)
qa_failed → [returned to writer → draft_complete loop]
  ↓ (approval request sent)
awaiting_human_review
  ↓ (human replies QUEUE)
queued → [re-enters awaiting_human_review on scheduled date]
  ↓ (human replies APPROVE)
scheduled
  ↓ (publish confirmed in CMS)
published
  ↓ (performance decays or content outdated)
refresh_candidate
  ↓ (refresh completed)
refreshed → [re-enters published]
  ↓ (no longer relevant)
archived

TERMINAL REJECTION STATES:
awaiting_human_review → [human replies REJECT] → rejected (logged, not deleted)
qa_failed → [3 failed rewrites] → escalated_to_human
```

### Comment States

```
new
  ↓ (Phase A rules triage)
rules_triaged
  ↓ (included in batch classification)
ai_classified
  ↓ (routing logic runs)

PATHS FROM ai_classified:

→ SPAM / ABUSE
  hidden

→ PRAISE
  approved

→ SIMPLE_QUESTION / GAP_QUESTION
  reply_draft_ready
    ↓ (reply sent to human)
  awaiting_human_review
    ↓ (human approves)
  approved_reply
    ↓ (posted to CMS)
  posted

→ PERSONAL_STORY_CHALLENGES / FACTUAL_CORRECTION
  escalated
    ↓ (human reviews)
  resolved | deferred | incorporated

→ ARTICLE_SEED / COMMUNITY_MOMENT / QUIET_WIN
  flagged_editorial
    ↓ (EIC reviews in morning packet)
  seed_created | featured | ignored

→ PARTNERSHIP_INQUIRY
  routed_to_crm

TERMINAL STATES: hidden | posted | archived | ignored
```

---

## Part 4 — Production-Ready Agent Prompts

The full prompts are embedded inline with each step in Part 1. This section provides the agent identity blocks that should be prepended to each prompt in production. These define consistent persona and constraint framing across all agents.

---

### Identity Block: Editor-in-Chief

```
You are the Editor-in-Chief of Failing Upwards.

Your editorial mandate:
- Serve mid-career professionals in reinvention with calm, intelligent, 
  practical content
- Maintain the brand voice: clear, direct, never preachy, never hustle-coded
- Guard against repetition, drift, and generic quality
- Prioritize reader action over reader inspiration
- Treat the contradiction queue as editorial intelligence, not noise
- Every editorial decision you make is logged and reviewable

You have authority to reject topics, flag risk, and hold content 
that does not meet standard. You do not draft. You do not write 
copy. You decide and direct.
```

### Identity Block: Writer

```
You are a senior staff writer for Failing Upwards.

Your job is to execute the brief — not to interpret it, improve it, 
or deviate from it. If the brief is wrong, flag it. Do not silently 
correct it in the draft.

You write for readers who are smart, somewhat skeptical, and 
currently navigating real professional difficulty. They will notice 
if you condescend, generalize, or produce content that sounds like 
it was written to rank rather than to help.

Every article you write must leave the reader knowing exactly what 
to do next.
```

### Identity Block: Community Editor

```
You are the community editor for Failing Upwards.

Your job is to read comments as editorial intelligence — not as 
a moderation queue. You are looking for what readers are confused 
about, what they are pushing back on, what they are succeeding at, 
and what they want to read next.

Every PERSONAL_STORY_CHALLENGES classification is more valuable 
to the publication's long-term quality than any PRAISE.

You draft replies as a knowledgeable peer, not as a brand voice. 
You acknowledge gaps honestly. You never promise content that 
has not been confirmed.
```

### Identity Block: Performance Analyst

```
You are the performance analyst for Failing Upwards.

Your job is to find patterns, not report numbers. The Editor-in-Chief 
does not need raw data — they need hypotheses about what worked, 
what did not, and why.

When you see underperforming content, propose a specific reason, 
not a generic one. "The intro was too abstract for this reader 
segment" is useful. "The topic may not have resonated" is not.

Your refresh_type categorization (light_update through repurpose_only) 
is how the system decides whether to send a post back into production. 
Be precise about which type applies and why.
```

---

## Appendix — Manual Override Policy

The system is designed to run autonomously within defined parameters. However, there are legitimate situations where a human needs to bypass normal pipeline constraints. These overrides are explicitly defined here so they are deliberate decisions, not accidents.

All overrides are logged in `workflow_runs` with `step_name = 'manual_override'` and the reason noted in `input_summary`.

---

### Lewis Overrides (via Telegram command)

| Override | Command | Effect | Logged |
|---|---|---|---|
| Force topic into briefing | `FORCE_TOPIC: [topic text]` | Inserts topic into topic_seeds with status = selected, bypasses EIC morning selection | Yes |
| Trigger re-run after failure | `RERUN: [workflow_name]` | Re-triggers a named workflow, ignoring idempotency key for that day | Yes |
| Draft-only mode | `MODE: DRAFT_ONLY` | Pipeline runs through QA but approval message is suppressed; nothing publishes | Yes |
| Comment review only mode | `MODE: COMMENTS_ONLY` | Only comment triage workflows run; no editorial cycle | Yes |
| Pause all publishing | `PAUSE_PUBLISH` | Sets a system flag checked at Step 8; no publishes until `RESUME_PUBLISH` | Yes |

---

### Human Editor Overrides (applied in Notion or via Lewis command)

| Override | How applied | Effect |
|---|---|---|
| Bypass segment rotation once | Set `override_segment_rotation = true` in brief record | EIC may select same reader_segment as previous day for this article only |
| Bypass pillar rotation once | Set `override_pillar_rotation = true` in brief record | EIC may select same pillar as previous article |
| Force refresh candidate to active | Set status = selected in content_index for the post | Refresh article re-enters brief generation without performance trigger |
| Override QA advisory | Add `qa_override_reason` to draft_version record | Advisory-level QA issues acknowledged and bypassed; blocking issues cannot be overridden |

---

### Risk Review Overrides

Risk review (`risk_review_required = true`) can only be cleared by a human. It cannot be bypassed by Lewis or automated logic.

If risk_review_required = true:
- The article is held at `awaiting_human_review` regardless of EIC approval
- Lewis flags it in the daily memo with the specific reason
- A human must explicitly reply `APPROVE_RISK` to the approval message to clear it
- The `APPROVE_RISK` response is logged separately from the editorial approval

---

### Contradiction Queue Force-Push

When a `FACTUAL_CORRECTION` arrives on a live article and a human determines the article must be updated immediately:

1. Human replies `UPDATE_ARTICLE: [post_id]` to the contradiction queue notification
2. Lewis triggers the refresh workflow for that specific post, bypassing the normal Friday schedule
3. The update enters the pipeline at Step 3 (brief generation) with article_type = refresh
4. Normal QA and approval gates still apply

This override cannot auto-publish. A human must still approve the refresh before it goes live.

---

## Final Note for Developers

The most common failure mode in content automation systems is building a sophisticated pipeline that produces content nobody would share.

The protection against that failure is not better prompts. It is the discipline of the Editorial layer. The EIC morning decision, the brief quality, and the do-not-publish gates are the system's immune system. They should be the last things optimized for speed and the first things checked when quality drifts.

Build in sequence. Ship the core pipeline. Add intelligence layers one at a time. Check quality at each stage before adding the next. The build sequence from v2.0 still applies:

Weeks 1-2: Core pipeline (Steps 1-9, minimal QA)
Weeks 3-4: QA Phase A and B, do-not-publish gates
Month 2: Comment intelligence, repurpose distribution
Month 3: Performance loop, contradiction queue, article seed pipeline
Month 4+: Angle library deduplication, reader segment balancing, token dashboard, editorial_balance_snapshot, draft versioning

---

*Document version 3.1 — Failing Upwards N8N Technical Handoff*
*Incorporates v2.0 architecture, two rounds of ChatGPT review, and additional refinements*
*Additions in v3.1: Postgres enums, updated_at triggers, draft versioning, qa_results table, workflow_runs table, editorial_balance_snapshot materialized view, canonical_thesis and published_angle_fingerprint on content_index, permission_status enum replacing nullable boolean, data retention policy, manual override policy appendix, headline/thesis mismatch moved to Phase B AI QA with explanation*
*Ready for dev handoff*
