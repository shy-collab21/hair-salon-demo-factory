import type { ReviewDemoCommand, ReviewDemoResult } from "../ports/index.js";

export async function reviewDemo(command: ReviewDemoCommand): Promise<ReviewDemoResult> {
  return {
    projectDir: command.projectDir,
    status: "ready",
  };
}
