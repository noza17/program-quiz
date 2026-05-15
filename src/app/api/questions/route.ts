import type { NextRequest } from "next/server";

import { getQuestionsByDifficulty } from "@/lib/question-store";
import type { Difficulty } from "@/types/quiz";

export async function GET(request: NextRequest) {
  const difficulty = request.nextUrl.searchParams.get("difficulty") as
    | Difficulty
    | null;

  const questions = await getQuestionsByDifficulty(difficulty ?? undefined);

  return Response.json({ questions });
}
