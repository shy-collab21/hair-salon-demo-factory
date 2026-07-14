import type { FactoryErrorCode, GenerationStage } from "@storefront-demo/contracts";

export class FactoryError extends Error {
  readonly code: FactoryErrorCode;
  readonly stage: GenerationStage | undefined;
  readonly suggestion: string | undefined;

  constructor(options: {
    cause?: unknown;
    code: FactoryErrorCode;
    message: string;
    stage?: GenerationStage;
    suggestion?: string;
  }) {
    super(options.message, { cause: options.cause });
    this.name = "FactoryError";
    this.code = options.code;
    this.stage = options.stage;
    this.suggestion = options.suggestion;
  }
}
