import vm from "node:vm";

import { getQuestionById } from "@/lib/question-store";
import type { AnswerCheckResult } from "@/types/quiz";

type CheckAnswerRequest = {
  questionId?: string;
  challengeKind?: "concept" | "coding";
  answer?: string;
  selectedOptionIndex?: number;
};

type RuntimeCase = {
  args: unknown[];
  expected: unknown;
};

function hydrateArgs(args: unknown[]) {
  return args.map((arg) => {
    if (
      arg &&
      typeof arg === "object" &&
      "__promiseResolvedValue" in arg &&
      Object.keys(arg).length === 1
    ) {
      return Promise.resolve(
        (arg as { __promiseResolvedValue: unknown }).__promiseResolvedValue
      );
    }

    return arg;
  });
}

function isDeepEqual(left: unknown, right: unknown) {
  return JSON.stringify(left) === JSON.stringify(right);
}

async function runTests(
  sourceCode: string,
  functionName: string,
  tests: RuntimeCase[]
) {
  const context = vm.createContext({});
  const script = new vm.Script(
    `${sourceCode}
globalThis.__submittedFunction = typeof ${functionName} === "function" ? ${functionName} : null;`
  );

  script.runInContext(context, { timeout: 1000 });

  const submittedFunction = context.__submittedFunction as
    | ((...args: unknown[]) => unknown)
    | null;

  if (!submittedFunction) {
    throw new Error(
      `\`${functionName}\` という関数が見つかりません。関数名を確認してください。`
    );
  }

  const failedCases: AnswerCheckResult["failedCases"] = [];
  let passedCount = 0;

  for (const testCase of tests) {
    const hydratedArgs = hydrateArgs(testCase.args);
    const actual = await submittedFunction(...hydratedArgs);

    if (isDeepEqual(actual, testCase.expected)) {
      passedCount += 1;
      continue;
    }

    failedCases.push({
      input: testCase.args,
      expected: testCase.expected,
      actual,
    });
  }

  return {
    failedCases,
    passedCount,
    totalCount: tests.length,
  };
}

function conceptResponse(
  isCorrect: boolean,
  summary: string,
  usageExplanation: string,
  hint: string | undefined,
  doc: { label: string; url: string }
): AnswerCheckResult {
  return {
    challengeKind: "concept",
    isCorrect,
    summary,
    usageExplanation,
    hint,
    doc,
    passedCount: isCorrect ? 1 : 0,
    totalCount: 1,
    failedCases: [],
  };
}

export async function POST(request: Request) {
  const body = (await request.json()) as CheckAnswerRequest;

  if (!body.questionId || !body.challengeKind) {
    return Response.json(
      { message: "questionId と challengeKind は必須です。" },
      { status: 400 }
    );
  }

  const question = await getQuestionById(body.questionId);

  if (!question) {
    return Response.json(
      { message: "指定された問題が見つかりませんでした。" },
      { status: 404 }
    );
  }

  if (body.challengeKind === "concept") {
    if (typeof body.selectedOptionIndex !== "number") {
      return Response.json(
        { message: "selectedOptionIndex は必須です。" },
        { status: 400 }
      );
    }

    const isCorrect =
      body.selectedOptionIndex === question.conceptChallenge.correctIndex;

    return Response.json(
      conceptResponse(
        isCorrect,
        isCorrect
          ? "正しい説明を選べました。"
          : "惜しいです。説明を見直してもう一度試せます。",
        question.conceptChallenge.explanation,
        isCorrect ? undefined : question.conceptChallenge.hint,
        question.doc
      )
    );
  }

  if (!question.codingChallenge) {
    return Response.json({
      challengeKind: "coding",
      isCorrect: false,
      summary: "この用語にはまだ自動判定つきの実装チャレンジがありません。",
      usageExplanation: `${question.term} は概念クイズと MDN ドキュメントから学べます。`,
      hint: "まずは意味クイズと使用例を見て、何をするときに使う用語かをつかむのがおすすめです。",
      doc: question.doc,
      passedCount: 0,
      totalCount: 0,
      failedCases: [],
    } satisfies AnswerCheckResult);
  }

  if (!body.answer) {
    return Response.json(
      { message: "コード回答の answer は必須です。" },
      { status: 400 }
    );
  }

  try {
    const result = await runTests(
      body.answer,
      question.codingChallenge.functionName,
      question.codingChallenge.tests
    );

    const isCorrect = result.failedCases.length === 0;

    return Response.json({
      challengeKind: "coding",
      isCorrect,
      summary: isCorrect
        ? "すべてのテストに通りました。実装チャレンジは正解です。"
        : `テスト ${result.passedCount}/${result.totalCount} 件が成功しました。あと少しです。`,
      usageExplanation: `${question.term} は ${question.explanation} 今回の実装チャレンジでは「${question.codingChallenge.title}」を通して、その使いどころを確認できます。${question.tip}`,
      hint: isCorrect ? undefined : question.codingChallenge.hint,
      doc: question.doc,
      passedCount: result.passedCount,
      totalCount: result.totalCount,
      failedCases: result.failedCases,
    } satisfies AnswerCheckResult);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "コードの実行中にエラーが発生しました。";

    return Response.json({
      challengeKind: "coding",
      isCorrect: false,
      summary: "コードを実行できませんでした。",
      usageExplanation: `${question.term} の使い方を見直して、関数名や return の有無を確認してください。${question.tip}`,
      hint: question.codingChallenge.hint,
      doc: question.doc,
      passedCount: 0,
      totalCount: question.codingChallenge.tests.length,
      failedCases: [],
      runtimeError: message,
    } satisfies AnswerCheckResult);
  }
}
