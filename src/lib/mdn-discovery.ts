import type {
  CodingChallenge,
  Difficulty,
  JavaScriptQuestion,
} from "@/types/quiz";

type MdnRepo = "content" | "translated-content";

type DiscoveryDirectory = {
  repo: MdnRepo;
  mdnDirPath: string;
  locale: "ja" | "en-US";
  category: string;
  difficulty: Difficulty;
};

type GithubContentItem = {
  name: string;
  path: string;
  type: "file" | "dir";
};

type FrontMatter = {
  title?: string;
  slug?: string;
  "page-type"?: string;
};

type DiscoveredEntry = {
  repo: MdnRepo;
  mdnPath: string;
  locale: "ja" | "en-US";
  category: string;
  difficulty: Difficulty;
};

const repoBaseUrls = {
  content: "https://raw.githubusercontent.com/mdn/content/main",
  "translated-content":
    "https://raw.githubusercontent.com/mdn/translated-content/main",
} as const;

const githubApiBaseUrls = {
  content: "https://api.github.com/repos/mdn/content/contents",
  "translated-content":
    "https://api.github.com/repos/mdn/translated-content/contents",
} as const;

const discoveryDirectories: readonly DiscoveryDirectory[] = [
  {
    repo: "translated-content",
    mdnDirPath: "files/ja/web/javascript/reference/statements",
    locale: "ja",
    category: "構文",
    difficulty: "beginner",
  },
  {
    repo: "translated-content",
    mdnDirPath: "files/ja/web/javascript/reference/operators",
    locale: "ja",
    category: "演算子",
    difficulty: "intermediate",
  },
  {
    repo: "translated-content",
    mdnDirPath: "files/ja/web/javascript/reference/global_objects/array",
    locale: "ja",
    category: "配列操作",
    difficulty: "intermediate",
  },
];

const extraEntries: readonly DiscoveredEntry[] = [
  {
    repo: "translated-content",
    mdnPath: "files/ja/web/javascript/reference/template_literals/index.md",
    locale: "ja",
    category: "構文",
    difficulty: "beginner",
  },
  {
    repo: "translated-content",
    mdnPath: "files/ja/web/javascript/reference/functions/index.md",
    locale: "ja",
    category: "関数",
    difficulty: "beginner",
  },
];

const codingChallengeTemplates = new Map<string, CodingChallenge>([
  [
    "web/javascript/reference/statements/const",
    {
      kind: "coding",
      title: "const を使ってメッセージを返す",
      prompt:
        "`createGreeting` という関数を作ってください。引数 `name` を受け取り、関数の中で `const message = `こんにちは、${name}さん`` を作り、その `message` を返してください。",
      functionName: "createGreeting",
      starterCode:
        "function createGreeting(name) {\n  // ここに書いてください\n}\n",
      tests: [
        { args: ["Sora"], expected: "こんにちは、Soraさん" },
        { args: ["Aki"], expected: "こんにちは、Akiさん" },
      ],
      hint: "`const` で値を作ってから `return` する形に分けると書きやすいです。",
    },
  ],
  [
    "web/javascript/reference/statements/let",
    {
      kind: "coding",
      title: "合計値を増やす",
      prompt:
        "`increaseScore` という関数を作ってください。引数 `base` と `plus` を受け取り、`let total = base` から始めて `plus` を足し、最後に `total` を返してください。",
      functionName: "increaseScore",
      starterCode:
        "function increaseScore(base, plus) {\n  // ここに書いてください\n}\n",
      tests: [
        { args: [10, 5], expected: 15 },
        { args: [0, 3], expected: 3 },
      ],
      hint: "`let total = base` を作ったあとに `total += plus` とすると流れが見えやすいです。",
    },
  ],
  [
    "web/javascript/reference/statements/if...else",
    {
      kind: "coding",
      title: "点数で結果を分ける",
      prompt:
        "`judgeScore` という関数を作ってください。引数 `score` が 60 以上なら `pass` を、そうでなければ `retry` を返してください。",
      functionName: "judgeScore",
      starterCode:
        "function judgeScore(score) {\n  // ここに書いてください\n}\n",
      tests: [
        { args: [75], expected: "pass" },
        { args: [42], expected: "retry" },
      ],
      hint: "`if (score >= 60)` と `else` の2つに分けて、それぞれで文字列を返してみてください。",
    },
  ],
  [
    "web/javascript/reference/statements/for",
    {
      kind: "coding",
      title: "1 から n までの合計を求める",
      prompt:
        "`sumTo` という関数を作ってください。引数 `n` までの数を `for` 文で足し合わせ、その合計を返してください。",
      functionName: "sumTo",
      starterCode: "function sumTo(n) {\n  // ここに書いてください\n}\n",
      tests: [
        { args: [5], expected: 15 },
        { args: [3], expected: 6 },
      ],
      hint: "最初に `let total = 0` を作り、`for (let i = 1; i <= n; i += 1)` の中で足していく形が基本です。",
    },
  ],
  [
    "web/javascript/reference/statements/for...of",
    {
      kind: "coding",
      title: "配列の文字列をつなげる",
      prompt:
        "`joinWords` という関数を作ってください。引数 `words` の文字列配列を `for...of` で順番に回し、`-` でつないだ 1 つの文字列を返してください。",
      functionName: "joinWords",
      starterCode:
        "function joinWords(words) {\n  // ここに書いてください\n}\n",
      tests: [
        { args: [["js", "mdn", "quiz"]], expected: "js-mdn-quiz" },
        { args: [["a", "b"]], expected: "a-b" },
      ],
      hint: "まず空文字列を用意して、`for...of` で1つずつ取り出しながら区切り文字を足す形でも書けます。",
    },
  ],
  [
    "web/javascript/reference/template_literals",
    {
      kind: "coding",
      title: "商品名と価格を文章にする",
      prompt:
        "`formatItem` という関数を作ってください。引数 `name` と `price` を受け取り、テンプレートリテラルで `りんごは120円です` のような文字列を返してください。",
      functionName: "formatItem",
      starterCode:
        "function formatItem(name, price) {\n  // ここに書いてください\n}\n",
      tests: [
        { args: ["りんご", 120], expected: "りんごは120円です" },
        { args: ["バナナ", 98], expected: "バナナは98円です" },
      ],
      hint: "バッククォートで囲んで `${name}` と `${price}` を埋め込む形を試してください。",
    },
  ],
  [
    "web/javascript/reference/global_objects/array/map",
    {
      kind: "coding",
      title: "全員の点数を 10 点アップする",
      prompt:
        "`addBonus` という関数を作ってください。引数 `scores` に数値の配列が入ります。`map` を使って各要素に 10 を足した新しい配列を返してください。",
      functionName: "addBonus",
      starterCode:
        "function addBonus(scores) {\n  // ここに書いてください\n}\n",
      tests: [
        { args: [[10, 20, 30]], expected: [20, 30, 40] },
        { args: [[0, 5]], expected: [10, 15] },
      ],
      hint: "`scores.map((score) => ...)` の形にすると、配列の各要素を順番に変換できます。",
    },
  ],
  [
    "web/javascript/reference/global_objects/array/filter",
    {
      kind: "coding",
      title: "偶数だけ取り出す",
      prompt:
        "`pickEvenNumbers` という関数を作ってください。引数 `numbers` の中から偶数だけを `filter` で取り出して返してください。",
      functionName: "pickEvenNumbers",
      starterCode:
        "function pickEvenNumbers(numbers) {\n  // ここに書いてください\n}\n",
      tests: [
        { args: [[1, 2, 3, 4, 5, 6]], expected: [2, 4, 6] },
        { args: [[7, 9, 10]], expected: [10] },
      ],
      hint: "偶数かどうかは `% 2 === 0` で判定できます。`filter` の条件式に入れてみてください。",
    },
  ],
  [
    "web/javascript/reference/operators/destructuring",
    {
      kind: "coding",
      title: "オブジェクトから名前を取り出す",
      prompt:
        "`getUserLabel` という関数を作ってください。引数 `user` は `{ name, age }` を持つオブジェクトです。分割代入で `name` を取り出し、`user:${name}` という文字列を返してください。",
      functionName: "getUserLabel",
      starterCode:
        "function getUserLabel(user) {\n  // ここに書いてください\n}\n",
      tests: [
        { args: [{ name: "Mio", age: 20 }], expected: "user:Mio" },
        { args: [{ name: "Ren", age: 31 }], expected: "user:Ren" },
      ],
      hint: "`const { name } = user` のように必要な値だけ先に取り出すと進めやすいです。",
    },
  ],
  [
    "web/javascript/reference/operators/optional_chaining",
    {
      kind: "coding",
      title: "存在しない住所でも安全に city を読む",
      prompt:
        "`readCity` という関数を作ってください。引数 `profile` から `profile?.address?.city` を読み取り、見つからなければ `unknown` を返してください。",
      functionName: "readCity",
      starterCode:
        "function readCity(profile) {\n  // ここに書いてください\n}\n",
      tests: [
        { args: [{ address: { city: "Tokyo" } }], expected: "Tokyo" },
        { args: [{}], expected: "unknown" },
      ],
      hint: "`profile?.address?.city ?? \"unknown\"` の形にすると安全に読めます。",
    },
  ],
  [
    "web/javascript/reference/statements/async_function",
    {
      kind: "coding",
      title: "Promise の結果を 2 倍にして返す",
      prompt:
        "`doubleAfterAwait` という async 関数を作ってください。引数 `promiseValue` は Promise です。`await` で値を受け取り、その数値を 2 倍して返してください。",
      functionName: "doubleAfterAwait",
      starterCode:
        "async function doubleAfterAwait(promiseValue) {\n  // ここに書いてください\n}\n",
      tests: [
        { args: [{ __promiseResolvedValue: 4 }], expected: 8 },
        { args: [{ __promiseResolvedValue: 11 }], expected: 22 },
      ],
      hint: "先に `const value = await promiseValue` で受け取ってから、`value * 2` を返す形にすると考えやすいです。",
    },
  ],
]);

function stripFrontMatter(markdown: string) {
  return markdown.replace(/^---[\s\S]*?---\n*/, "");
}

function stripMdnMacros(markdown: string) {
  return markdown.replace(/\{\{[\s\S]*?\}\}/g, "");
}

function normalizeText(text: string) {
  return text
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function parseFrontMatter(markdown: string): FrontMatter {
  const match = markdown.match(/^---\n([\s\S]*?)\n---/);

  if (!match) {
    return {};
  }

  const frontMatter: FrontMatter = {};

  for (const line of match[1].split("\n")) {
    const separatorIndex = line.indexOf(":");

    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim() as keyof FrontMatter;
    const value = line.slice(separatorIndex + 1).trim();
    frontMatter[key] = value;
  }

  return frontMatter;
}

function extractExplanation(markdown: string) {
  const body = stripMdnMacros(stripFrontMatter(markdown));
  const sections = body.split(/\n\s*\n/);

  for (const section of sections) {
    const trimmed = section.trim();

    if (
      !trimmed ||
      trimmed.startsWith("#") ||
      trimmed.startsWith(">") ||
      trimmed.startsWith("-") ||
      trimmed.startsWith("|") ||
      trimmed.startsWith("<") ||
      trimmed.startsWith("```")
    ) {
      continue;
    }

    const normalized = normalizeText(trimmed);

    if (normalized.length >= 40) {
      return normalized;
    }
  }

  return "";
}

function extractExample(markdown: string) {
  const codeBlockMatch = markdown.match(
    /```(?:js|javascript)[^\n]*\n([\s\S]*?)```/i
  );

  return codeBlockMatch?.[1]?.trim() ?? "";
}

function summarizeExplanation(explanation: string) {
  return explanation.length <= 70
    ? explanation
    : `${explanation.slice(0, 70).trim()}...`;
}

function decodePathSegment(value: string) {
  return value.replace(/_/g, " ");
}

function deriveDifficulty(pathname: string, baseDifficulty: Difficulty): Difficulty {
  if (
    pathname.includes("/async_function") ||
    pathname.includes("/await") ||
    pathname.includes("/yield") ||
    pathname.includes("/proxy") ||
    pathname.includes("/reflect")
  ) {
    return "advanced";
  }

  if (
    pathname.includes("/operators/") ||
    pathname.includes("/global_objects/array/") ||
    pathname.includes("/for...of") ||
    pathname.includes("/for...in")
  ) {
    return "intermediate";
  }

  return baseDifficulty;
}

function createGenericTip(term: string, category: string) {
  if (category === "配列操作") {
    return `${term} は配列を扱う場面でよく使います。入力と出力がどう変わるかを意識すると理解しやすいです。`;
  }

  if (category === "構文") {
    return `${term} は基本構文の一部です。まずは短い例で流れを確認すると定着しやすくなります。`;
  }

  if (category === "演算子") {
    return `${term} は値の扱い方を変える演算子です。どんな入力でどう評価されるかを小さく試すと理解が進みます。`;
  }

  if (category === "関数") {
    return `${term} は処理をひとまとまりにして再利用するときに役立ちます。名前、引数、返り値の3つを意識すると整理しやすいです。`;
  }

  return `${term} の役割を一度に全部覚えなくても大丈夫です。短い例を見ながら「何をするときに使うか」を掴むのがおすすめです。`;
}

function createConceptHint(term: string, category: string, example: string) {
  const firstLine = example.split("\n").find((line) => line.trim().length > 0);

  if (category === "関数") {
    return "ヒント: 関数は『処理をまとめて、あとで呼び出せる形』かどうかに注目してみてください。";
  }

  if (category === "配列操作") {
    return "ヒント: 配列全体ではなく、配列の各要素をどう扱う用語かを考えると絞りやすいです。";
  }

  if (firstLine) {
    return `ヒント: 使用例の最初の行「${firstLine}」を見て、何をしている構文か考えてみてください。`;
  }

  return `ヒント: ${term} が「値」「条件」「繰り返し」「配列処理」のどれに近いかから考えてみてください。`;
}

async function fetchGithubDirectory(
  repo: MdnRepo,
  dirPath: string
): Promise<GithubContentItem[]> {
  const url = `${githubApiBaseUrls[repo]}/${dirPath}`;
  const response = await fetch(url, {
    headers: {
      "User-Agent": "program-quiz-mdn-discovery",
      Accept: "application/vnd.github+json",
    },
    next: {
      revalidate: 60 * 60 * 24,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to discover MDN directory: ${response.status} ${url}`);
  }

  return (await response.json()) as GithubContentItem[];
}

async function fetchMdnMarkdown(repo: MdnRepo, path: string) {
  const url = `${repoBaseUrls[repo]}/${path}`;
  const response = await fetch(url, {
    headers: {
      "User-Agent": "program-quiz-mdn-runtime",
    },
    next: {
      revalidate: 60 * 60 * 24,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch MDN content: ${response.status} ${url}`);
  }

  return response.text();
}

async function discoverMarkdownPaths() {
  const discovered = new Map<string, DiscoveredEntry>();

  for (const directory of discoveryDirectories) {
    const items = await fetchGithubDirectory(directory.repo, directory.mdnDirPath);

    for (const item of items) {
      if (item.type !== "dir") {
        continue;
      }

      discovered.set(`${item.path}/index.md`, {
        repo: directory.repo,
        mdnPath: `${item.path}/index.md`,
        locale: directory.locale,
        category: directory.category,
        difficulty: deriveDifficulty(item.path, directory.difficulty),
      });
    }
  }

  for (const entry of extraEntries) {
    discovered.set(entry.mdnPath, entry);
  }

  return [...discovered.values()];
}

function buildPublicDocUrl(frontMatter: FrontMatter, locale: "ja" | "en-US") {
  if (!frontMatter.slug) {
    return null;
  }

  return `https://developer.mozilla.org/${locale}/docs/${frontMatter.slug}`;
}

function buildQuestionId(frontMatter: FrontMatter, mdnPath: string) {
  return (
    frontMatter.slug?.toLowerCase().replace(/[^a-z0-9/._-]+/g, "-") ??
    mdnPath.replace(/^files\//, "").replace(/\/index\.md$/, "")
  );
}

function buildCodingChallenge(frontMatter: FrontMatter) {
  const slug = frontMatter.slug?.toLowerCase();
  return slug ? codingChallengeTemplates.get(slug) : undefined;
}

function buildFallbackTerm(frontMatter: FrontMatter, mdnPath: string) {
  if (frontMatter.title) {
    return frontMatter.title;
  }

  const parts = mdnPath.split("/");
  return decodePathSegment(parts.at(-2) ?? "JavaScript");
}

function buildBaseQuestionData(entry: DiscoveredEntry, markdown: string) {
  const frontMatter = parseFrontMatter(markdown);
  const term = buildFallbackTerm(frontMatter, entry.mdnPath);
  const explanation =
    extractExplanation(markdown) ||
    `${term} は JavaScript の ${entry.category} に関する項目です。詳しい挙動は MDN ドキュメントで確認できます。`;
  const example =
    extractExample(markdown) ||
    `// ${term} の使用例は MDN ドキュメントを参照してください。`;
  const publicUrl = buildPublicDocUrl(frontMatter, entry.locale);

  return {
    id: buildQuestionId(frontMatter, entry.mdnPath),
    slug: frontMatter.slug?.toLowerCase() ?? "",
    term,
    category: entry.category,
    difficulty: entry.difficulty,
    explanation,
    example,
    tip: createGenericTip(term, entry.category),
    doc: {
      label: `MDN ${term}`,
      url:
        publicUrl ??
        `https://developer.mozilla.org/${entry.locale}/docs/Web/JavaScript`,
    },
    source: {
      repo: entry.repo,
      mdnPath: entry.mdnPath,
      fetchedAt: new Date().toISOString(),
      mode: "live" as const,
    },
    codingChallenge: buildCodingChallenge(frontMatter),
  };
}

function buildConceptOptions(
  index: number,
  questions: Array<{
    term: string;
    explanation: string;
    category: string;
    difficulty: Difficulty;
  }>
) {
  const current = questions[index];
  const sameLevel = questions.filter(
    (question, questionIndex) =>
      questionIndex !== index &&
      (question.difficulty === current.difficulty ||
        question.category === current.category)
  );
  const fallbackPool = questions.filter((_, questionIndex) => questionIndex !== index);
  const distractorPool = sameLevel.length >= 3 ? sameLevel : fallbackPool;
  const distractors = distractorPool
    .slice(0, 12)
    .filter(
      (question) =>
        summarizeExplanation(question.explanation) !==
        summarizeExplanation(current.explanation)
    )
    .slice(0, 3)
    .map((question) => summarizeExplanation(question.explanation));

  while (distractors.length < 3 && fallbackPool[distractors.length]) {
    const candidate = summarizeExplanation(
      fallbackPool[distractors.length].explanation
    );

    if (!distractors.includes(candidate)) {
      distractors.push(candidate);
    }
  }

  const correct = summarizeExplanation(current.explanation);
  const options = [correct, ...distractors.slice(0, 3)];
  const rotation = index % options.length;
  const rotated = options.map((_, optionIndex) => {
    return options[(optionIndex + rotation) % options.length];
  });
  const correctIndex = rotated.findIndex((option) => option === correct);

  return { options: rotated, correctIndex };
}

export async function discoverJavaScriptQuestions(): Promise<JavaScriptQuestion[]> {
  const entries = await discoverMarkdownPaths();
  const baseQuestions = await Promise.all(
    entries.map(async (entry) => {
      const markdown = await fetchMdnMarkdown(entry.repo, entry.mdnPath);
      return buildBaseQuestionData(entry, markdown);
    })
  );

  const sorted = baseQuestions.sort((left, right) =>
    left.term.localeCompare(right.term, "ja")
  );

  return sorted.map((question, index) => {
    const { options, correctIndex } = buildConceptOptions(index, sorted);

    return {
      ...question,
      conceptChallenge: {
        kind: "concept",
        title: `${question.term} の意味をつかむ`,
        prompt: `「${question.term}」の説明として最も近いものを選んでください。`,
        options,
        correctIndex,
        explanation: `${question.term} は ${question.explanation} ${question.tip}`,
        hint: createConceptHint(question.term, question.category, question.example),
      },
    } satisfies JavaScriptQuestion;
  });
}
