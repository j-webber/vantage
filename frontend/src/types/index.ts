// ---------------------------------------------------------------------------
// Session metadata — collected from the form before transcript analysis.
// All fields except repName and transcript are optional so managers can
// submit quickly without filling everything in. Claude uses whatever context
// is provided; more context produces more targeted coaching.
// ---------------------------------------------------------------------------

export type MeetingType =
  | 'Discovery'
  | 'Technical Deep Dive'
  | 'Executive Presentation'
  | 'POC Review'
  | 'QBR'
  | 'Other';

export type DealStage =
  | 'Prospecting'
  | 'Discovery'
  | 'Technical Evaluation'
  | 'Proposal'
  | 'Negotiation'
  | 'Closed Lost'
  | '';

export interface SessionMetadata {
  repName: string;
  account: string;
  meetingType: MeetingType;
  dealStage: DealStage;
  notes: string;
}

// ---------------------------------------------------------------------------
// The full request sent to POST /api/analyze
// ---------------------------------------------------------------------------

export interface AnalysisRequest {
  metadata: SessionMetadata;
  transcript: string;
}

// ---------------------------------------------------------------------------
// Coaching report — mirrors the JSON schema Claude returns.
// Filled in fully during Step 3.
// ---------------------------------------------------------------------------

export interface ScorecardDimension {
  score: number;
  rationale: string;
}

export interface Scorecard {
  discoveryQuality: ScorecardDimension;
  businessValueArticulation: ScorecardDimension;
  technicalCredibility: ScorecardDimension;
  objectionHandling: ScorecardDimension;
  dealAdvancement: ScorecardDimension;
  overallScore: number;
}

export interface Strength {
  headline: string;
  quote: string;
  whyItMatters: string;
}

export interface CoachingOpportunity {
  headline: string;
  quote: string;
  impact: string;
  reframe: string;
}

export type BusinessValueAssessment = 'Capitalized' | 'Partially Capitalized' | 'Missed';

export interface BusinessValueMoment {
  prospectStatement: string;
  seResponse: string;
  assessment: BusinessValueAssessment;
  note?: string;
}

export interface CoachingReport {
  executiveSummary: string;
  scorecard: Scorecard;
  strengths: Strength[];
  coachingOpportunities: CoachingOpportunity[];
  businessValueMoments: BusinessValueMoment[];
  suggestedNextSteps: string[];
  oneLinerBrief: string;
}

// ---------------------------------------------------------------------------
// StoredSession — a completed analysis persisted to localStorage.
// id is a UUID generated at save time, used as the React key and delete handle.
// ---------------------------------------------------------------------------

export interface StoredSession {
  id: string;
  metadata: SessionMetadata;
  report: CoachingReport;
  analyzedAt: string;
}
