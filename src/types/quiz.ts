export type Difficulty = "beginner" | "intermediate" | "advanced";

export type ChallengeTestCase = {
  args: unknown[];
  expected: unknown;
};

export type ConceptChallenge = {
  kind: "concept";
  title: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint: string;
};

export type CodingChallenge = {
  kind: "coding";
  title: string;
  prompt: string;
  functionName: string;
  starterCode: string;
  tests: ChallengeTestCase[];
  hint: string;
};

export type JavaScriptQuestion = {
  id: string;
  term: string;
  category: string;
  difficulty: Difficulty;
  explanation: string;
  example: string;
  tip: string;
  doc: {
    label: string;
    url: string;
  };
  source?: {
    repo: string;
    mdnPath: string;
    fetchedAt: string;
    mode: "live" | "fallback";
  };
  conceptChallenge: ConceptChallenge;
  codingChallenge?: CodingChallenge;
};

export type FailedCase = {
  input: unknown[];
  expected: unknown;
  actual: unknown;
};

export type AnswerCheckResult = {
  challengeKind: "concept" | "coding";
  isCorrect: boolean;
  summary: string;
  usageExplanation: string;
  hint?: string;
  doc: {
    label: string;
    url: string;
  };
  passedCount: number;
  totalCount: number;
  failedCases: FailedCase[];
  runtimeError?: string;
};
