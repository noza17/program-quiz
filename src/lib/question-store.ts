import { discoverJavaScriptQuestions } from "@/lib/mdn-discovery";
import type { Difficulty, JavaScriptQuestion } from "@/types/quiz";

let questionsPromise: Promise<JavaScriptQuestion[]> | null = null;

export async function getAllQuestions(): Promise<JavaScriptQuestion[]> {
  if (!questionsPromise) {
    questionsPromise = discoverJavaScriptQuestions().catch((error) => {
      questionsPromise = null;
      throw error;
    });
  }

  return questionsPromise;
}

export async function getQuestionsByDifficulty(
  difficulty?: Difficulty
): Promise<JavaScriptQuestion[]> {
  const questions = await getAllQuestions();

  if (!difficulty) {
    return questions;
  }

  return questions.filter((question) => question.difficulty === difficulty);
}

export async function getQuestionById(id: string) {
  const questions = await getAllQuestions();
  return questions.find((question) => question.id === id) ?? null;
}
