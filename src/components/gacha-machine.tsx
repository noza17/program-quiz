'use client';

import { useEffect, useMemo, useState } from "react";

import type {
  AnswerCheckResult,
  Difficulty,
  JavaScriptQuestion,
} from "@/types/quiz";

const difficultyOptions: Array<{ value: Difficulty; label: string }> = [
  { value: "beginner", label: "初級" },
  { value: "intermediate", label: "中級" },
  { value: "advanced", label: "上級" },
];

function getRandomIndex(length: number, currentIndex?: number) {
  if (length <= 1) {
    return 0;
  }

  let nextIndex = Math.floor(Math.random() * length);

  while (nextIndex === currentIndex) {
    nextIndex = Math.floor(Math.random() * length);
  }

  return nextIndex;
}

export default function GachaMachine() {
  const [difficulty, setDifficulty] = useState<Difficulty>("beginner");
  const [questions, setQuestions] = useState<JavaScriptQuestion[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedConceptIndex, setSelectedConceptIndex] = useState<number | null>(
    null
  );
  const [conceptResult, setConceptResult] = useState<AnswerCheckResult | null>(
    null
  );
  const [codingAnswer, setCodingAnswer] = useState("");
  const [codingResult, setCodingResult] = useState<AnswerCheckResult | null>(null);
  const [isCheckingConcept, setIsCheckingConcept] = useState(false);
  const [isCheckingCoding, setIsCheckingCoding] = useState(false);

  useEffect(() => {
    let isActive = true;

    async function loadQuestions() {
      setIsLoading(true);
      setConceptResult(null);
      setCodingResult(null);

      const response = await fetch(`/api/questions?difficulty=${difficulty}`);
      const data = (await response.json()) as { questions: JavaScriptQuestion[] };

      if (!isActive) {
        return;
      }

      setQuestions(data.questions);
      const nextIndex = getRandomIndex(data.questions.length);
      const question = data.questions[nextIndex];
      setSelectedIndex(nextIndex);
      setSelectedConceptIndex(null);
      setCodingAnswer(question?.codingChallenge?.starterCode ?? "");
      setIsLoading(false);
    }

    void loadQuestions();

    return () => {
      isActive = false;
    };
  }, [difficulty]);

  const selected = questions[selectedIndex];

  const searchResults = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();

    if (!normalized) {
      return [];
    }

    return questions
      .map((question, index) => ({ question, index }))
      .filter(({ question }) => {
        const haystacks = [
          question.term,
          question.category,
          question.explanation,
          question.doc.label,
        ];

        return haystacks.some((value) =>
          value.toLowerCase().includes(normalized)
        );
      })
      .slice(0, 8);
  }, [questions, searchTerm]);

  function resetResults(nextQuestion?: JavaScriptQuestion) {
    setConceptResult(null);
    setCodingResult(null);
    setSelectedConceptIndex(null);
    setCodingAnswer(nextQuestion?.codingChallenge?.starterCode ?? "");
  }

  function jumpToQuestion(index: number) {
    const question = questions[index];
    setSelectedIndex(index);
    resetResults(question);
    setSearchTerm("");
  }

  function rollQuestion() {
    if (!questions.length) {
      return;
    }

    setIsRolling(true);

    window.setTimeout(() => {
      setSelectedIndex((current) => {
        const nextIndex = getRandomIndex(questions.length, current);
        resetResults(questions[nextIndex]);
        return nextIndex;
      });
      setIsRolling(false);
    }, 420);
  }

  async function submitConceptAnswer() {
    if (!selected || selectedConceptIndex === null) {
      return;
    }

    setIsCheckingConcept(true);

    const response = await fetch("/api/check-answer", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        questionId: selected.id,
        challengeKind: "concept",
        selectedOptionIndex: selectedConceptIndex,
      }),
    });

    const data = (await response.json()) as AnswerCheckResult;
    setConceptResult(data);
    setIsCheckingConcept(false);
  }

  async function submitCodingAnswer() {
    if (!selected?.codingChallenge) {
      return;
    }

    setIsCheckingCoding(true);

    const response = await fetch("/api/check-answer", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        questionId: selected.id,
        challengeKind: "coding",
        answer: codingAnswer,
      }),
    });

    const data = (await response.json()) as AnswerCheckResult;
    setCodingResult(data);
    setIsCheckingCoding(false);
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_#fff6d6_0%,_#ffe2b8_28%,_#f7d4c8_56%,_#f3efe7_100%)] text-stone-900">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-6 py-10 sm:px-10 lg:px-12">
        <section className="grid gap-6 xl:grid-cols-[0.88fr_1.12fr]">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/60 bg-white/75 p-7 shadow-[0_24px_80px_rgba(104,56,24,0.12)] backdrop-blur md:p-10">
            <div className="absolute -left-8 top-8 h-24 w-24 rounded-full bg-amber-300/40 blur-2xl" />
            <div className="absolute bottom-8 right-2 h-28 w-28 rounded-full bg-rose-300/30 blur-2xl" />

            <div className="relative flex flex-col gap-6">
              <div className="space-y-4">
                <p className="text-sm font-semibold uppercase tracking-[0.34em] text-amber-700">
                  JavaScript Doc Gacha
                </p>
                <div className="space-y-3">
                  <h1 className="max-w-xl text-4xl font-black tracking-tight text-stone-900 sm:text-5xl">
                    ドキュメントを入口に、
                    <span className="block text-amber-700">
                      迷ったら検索して先回りする。
                    </span>
                  </h1>
                  <p className="max-w-xl text-base leading-8 text-stone-700 sm:text-lg">
                    MDN の JavaScript リファレンスから用語を自動発見し、意味クイズと実装チャレンジを出します。
                    間違えたときはヒントを見ながら進められます。
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold text-stone-600">
                  わからない用語を探す
                </p>
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="例: 関数, if, 配列, map"
                  className="w-full rounded-2xl border border-stone-200 bg-white/90 px-4 py-3 text-sm outline-none transition focus:border-amber-500"
                />
                {searchResults.length > 0 && (
                  <div className="space-y-2 rounded-2xl border border-stone-200 bg-white/90 p-3">
                    {searchResults.map(({ question, index }) => (
                      <button
                        key={question.id}
                        type="button"
                        onClick={() => jumpToQuestion(index)}
                        className="block w-full rounded-xl px-3 py-2 text-left transition hover:bg-stone-100"
                      >
                        <span className="block text-sm font-bold text-stone-900">
                          {question.term}
                        </span>
                        <span className="block text-xs text-stone-600">
                          {question.category} / {question.difficulty}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                {searchTerm.trim() && searchResults.length === 0 && (
                  <p className="text-sm text-stone-600">
                    この難易度では見つかりませんでした。難易度を変えるか、別のキーワードで試せます。
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold text-stone-600">
                  難易度を選ぶ
                </p>
                <div className="flex flex-wrap gap-3">
                  {difficultyOptions.map((option) => {
                    const isActive = difficulty === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setDifficulty(option.value)}
                        className={[
                          "rounded-full px-4 py-2 text-sm font-bold transition",
                          isActive
                            ? "bg-stone-950 text-white"
                            : "bg-stone-100 text-stone-700 hover:bg-stone-200",
                        ].join(" ")}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-3xl border border-amber-200/70 bg-amber-50/90 p-4">
                  <p className="text-sm text-stone-600">現在の候補数</p>
                  <p className="mt-2 text-3xl font-black text-stone-900">
                    {questions.length}
                  </p>
                </div>
                <div className="rounded-3xl border border-rose-200/70 bg-rose-50/90 p-4">
                  <p className="text-sm text-stone-600">現在の難易度</p>
                  <p className="mt-2 text-lg font-black text-stone-900">
                    {difficultyOptions.find((option) => option.value === difficulty)
                      ?.label ?? "-"}
                  </p>
                </div>
                <div className="rounded-3xl border border-sky-200/70 bg-sky-50/90 p-4">
                  <p className="text-sm text-stone-600">学習の流れ</p>
                  <p className="mt-2 text-lg font-bold text-stone-900">
                    検索 → 意味 → 実装
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={rollQuestion}
                disabled={isRolling || isLoading || questions.length === 0}
                className="inline-flex w-full items-center justify-center rounded-full bg-stone-950 px-6 py-4 text-lg font-bold text-white transition hover:-translate-y-0.5 hover:bg-amber-700 disabled:cursor-wait disabled:opacity-70 sm:w-fit"
              >
                {isRolling ? "ガチャを回しています..." : "新しい項目を引く"}
              </button>
            </div>
          </div>

          <div className="rounded-[2rem] border border-stone-900/10 bg-stone-950 p-1 shadow-[0_28px_90px_rgba(57,29,12,0.22)]">
            <article className="flex h-full flex-col rounded-[1.7rem] bg-[linear-gradient(160deg,_#1c1917_0%,_#292524_45%,_#111827_100%)] p-6 text-stone-100 md:p-8">
              {isLoading || !selected ? (
                <div className="flex min-h-[680px] items-center justify-center rounded-[1.5rem] border border-white/10 bg-white/5 p-6 text-lg text-stone-300">
                  MDN から項目を読み込んでいます...
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-3">
                      <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-amber-200">
                        {selected.category}
                      </span>
                      <span className="rounded-full border border-sky-300/30 bg-sky-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-sky-100">
                        {selected.difficulty}
                      </span>
                    </div>
                    <a
                      href={selected.doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-amber-200 underline decoration-amber-400/50 underline-offset-4"
                    >
                      {selected.doc.label}
                    </a>
                  </div>

                  <div
                    className={[
                      "mt-6 flex flex-1 flex-col gap-6 rounded-[1.5rem] border border-white/10 bg-white/5 p-6 transition duration-300",
                      isRolling ? "translate-y-1 opacity-40" : "translate-y-0 opacity-100",
                    ].join(" ")}
                  >
                    <section className="space-y-3">
                      <p className="text-sm uppercase tracking-[0.28em] text-stone-400">
                        Term
                      </p>
                      <h2 className="text-3xl font-black text-white sm:text-4xl">
                        {selected.term}
                      </h2>
                      <p className="text-base leading-8 text-stone-200">
                        {selected.explanation}
                      </p>
                    </section>

                    <section className="space-y-3">
                      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-stone-400">
                        使い方
                      </p>
                      <pre className="overflow-x-auto rounded-2xl border border-white/10 bg-black/30 p-4 text-sm leading-7 text-emerald-200">
                        <code>{selected.example}</code>
                      </pre>
                      <p className="text-sm leading-7 text-stone-300">
                        {selected.tip}
                      </p>
                    </section>

                    <section className="space-y-3">
                      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-stone-400">
                        まずは意味クイズ
                      </p>
                      <div className="rounded-2xl border border-sky-300/20 bg-sky-300/10 p-4">
                        <p className="text-lg font-bold text-sky-50">
                          {selected.conceptChallenge.title}
                        </p>
                        <p className="mt-2 text-sm leading-7 text-sky-50/95">
                          {selected.conceptChallenge.prompt}
                        </p>
                      </div>
                      <div className="grid gap-3">
                        {selected.conceptChallenge.options.map((option, index) => {
                          const isSelected = selectedConceptIndex === index;

                          return (
                            <button
                              key={`${selected.id}-concept-${index}`}
                              type="button"
                              onClick={() => setSelectedConceptIndex(index)}
                              className={[
                                "rounded-2xl border px-4 py-3 text-left text-sm leading-7 transition",
                                isSelected
                                  ? "border-amber-300 bg-amber-300/15 text-white"
                                  : "border-white/10 bg-black/20 text-stone-200 hover:border-white/20",
                              ].join(" ")}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() => void submitConceptAnswer()}
                        disabled={selectedConceptIndex === null || isCheckingConcept}
                        className="inline-flex items-center justify-center rounded-full bg-sky-300 px-6 py-3 text-sm font-bold text-stone-950 transition hover:bg-sky-200 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isCheckingConcept ? "確認しています..." : "この選択で答える"}
                      </button>
                    </section>

                    {conceptResult && (
                      <section
                        className={[
                          "rounded-2xl border p-4",
                          conceptResult.isCorrect
                            ? "border-emerald-300/30 bg-emerald-300/10"
                            : "border-rose-300/30 bg-rose-300/10",
                        ].join(" ")}
                      >
                        <p className="text-lg font-bold text-white">
                          {conceptResult.isCorrect ? "意味をつかめています" : "ここで確認できます"}
                        </p>
                        <p className="mt-2 text-sm leading-7 text-stone-100">
                          {conceptResult.summary}
                        </p>
                        <p className="mt-3 text-sm leading-7 text-stone-200">
                          {conceptResult.usageExplanation}
                        </p>
                        {conceptResult.hint && (
                          <p className="mt-3 rounded-xl bg-black/20 p-3 text-sm leading-7 text-amber-100">
                            {conceptResult.hint}
                          </p>
                        )}
                      </section>
                    )}

                    {selected.codingChallenge && (
                      <section className="space-y-3">
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-stone-400">
                          実装チャレンジ
                        </p>
                        <div className="rounded-2xl border border-amber-300/20 bg-amber-300/10 p-4">
                          <p className="text-lg font-bold text-amber-50">
                            {selected.codingChallenge.title}
                          </p>
                          <p className="mt-2 text-sm leading-7 text-amber-50/95">
                            {selected.codingChallenge.prompt}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm text-stone-300">
                            ここは function を使った練習です。わからなければ左側の検索で「関数」に飛べます。
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              setCodingAnswer(
                                selected.codingChallenge?.starterCode ?? ""
                              )
                            }
                            className="text-sm font-semibold text-stone-300 underline underline-offset-4"
                          >
                            初期コードに戻す
                          </button>
                        </div>
                        <textarea
                          value={codingAnswer}
                          onChange={(event) => setCodingAnswer(event.target.value)}
                          spellCheck={false}
                          className="min-h-64 w-full rounded-2xl border border-white/10 bg-black/30 p-4 font-mono text-sm leading-7 text-emerald-200 outline-none transition focus:border-amber-300/60"
                        />
                        <button
                          type="button"
                          onClick={() => void submitCodingAnswer()}
                          disabled={isCheckingCoding}
                          className="inline-flex items-center justify-center rounded-full bg-amber-500 px-6 py-3 text-sm font-bold text-stone-950 transition hover:bg-amber-400 disabled:cursor-wait disabled:opacity-70"
                        >
                          {isCheckingCoding ? "判定しています..." : "コードを判定する"}
                        </button>
                      </section>
                    )}

                    {codingResult && (
                      <section
                        className={[
                          "rounded-2xl border p-4",
                          codingResult.isCorrect
                            ? "border-emerald-300/30 bg-emerald-300/10"
                            : "border-rose-300/30 bg-rose-300/10",
                        ].join(" ")}
                      >
                        <p className="text-lg font-bold text-white">
                          {codingResult.isCorrect ? "実装は正解です" : "コードを見直してみましょう"}
                        </p>
                        <p className="mt-2 text-sm leading-7 text-stone-100">
                          {codingResult.summary}
                        </p>
                        <p className="mt-3 text-sm leading-7 text-stone-200">
                          {codingResult.usageExplanation}
                        </p>
                        {codingResult.hint && (
                          <p className="mt-3 rounded-xl bg-black/20 p-3 text-sm leading-7 text-amber-100">
                            {codingResult.hint}
                          </p>
                        )}
                        {codingResult.runtimeError && (
                          <p className="mt-3 rounded-xl bg-black/20 p-3 font-mono text-sm text-rose-100">
                            {codingResult.runtimeError}
                          </p>
                        )}
                        {codingResult.failedCases.length > 0 && (
                          <div className="mt-4 space-y-3">
                            {codingResult.failedCases.map((failedCase, index) => (
                              <div
                                key={`${selected.id}-failed-${index}`}
                                className="rounded-xl bg-black/20 p-3 text-sm leading-7 text-stone-100"
                              >
                                <p>入力: {JSON.stringify(failedCase.input)}</p>
                                <p>期待値: {JSON.stringify(failedCase.expected)}</p>
                                <p>実際の結果: {JSON.stringify(failedCase.actual)}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>
                    )}

                    <a
                      href={selected.doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex text-sm font-semibold text-amber-100 underline decoration-amber-400/50 underline-offset-4"
                    >
                      関連ドキュメントを開く
                    </a>
                  </div>
                </>
              )}
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
