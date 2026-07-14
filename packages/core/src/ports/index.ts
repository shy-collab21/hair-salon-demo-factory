import type {
  BriefV1,
  FactoryErrorCode,
  GenerationEvent,
  GenerationPlan,
  ImageManifest,
  NormalizedBriefV1,
  QaReport,
  SiteDataV1,
  TemplateManifest,
} from "@storefront-demo/contracts";

export type CreateDemoCommand = {
  dryRun: boolean;
  fixWithCodex: boolean;
  force: boolean;
  inputDir: string;
  outputDir?: string;
  outputRoot: string;
  skipBuild: boolean;
  skipCodex: boolean;
  skipInstall: boolean;
  templateId: string;
};

export type CreateDemoResult = {
  errorCode?: FactoryErrorCode;
  errorMessage?: string;
  errorStage?: string;
  errorSuggestion?: string;
  failureReportPath?: string;
  manifestPath?: string;
  projectDir?: string;
  qaReportPath?: string;
  runId: string;
  status: "planned" | "ready" | "ready-with-warnings" | "failed";
  workDir?: string;
};

export type ReviewDemoCommand = {
  build: boolean;
  fixWithCodex: boolean;
  projectDir: string;
};

export type ReviewDemoResult = {
  projectDir: string;
  qaReportPath?: string;
  status: "ready" | "ready-with-warnings" | "failed";
};

export type BriefReaderPort = {
  read(inputDir: string): Promise<{ brief: BriefV1; inputHash: string; inputDir: string }>;
};

export type FileSystemPort = {
  readonly kind: "abstract-filesystem";
};

export type ClockPort = {
  nowIso(): string;
};

export type CodexPort = {
  repairBuild?(options: {
    buildLog: string;
    plan: GenerationPlan;
    template: TemplateManifest;
  }): Promise<void>;
  tune(options: {
    imageManifest: ImageManifest;
    normalized: NormalizedBriefV1;
    plan: GenerationPlan;
    siteData: SiteDataV1;
    template: TemplateManifest;
  }): Promise<void>;
};

export type EventSinkPort = {
  emit(event: GenerationEvent): Promise<void>;
};

export type IdGeneratorPort = {
  create(): string;
};

export type ImageProcessorPort = {
  process(normalized: NormalizedBriefV1, plan: GenerationPlan): Promise<ImageManifest>;
};

export type ProcessRunnerPort = {
  run(command: readonly string[], cwd: string, logPath: string): Promise<{ exitCode: number }>;
};

export type ProjectWriterPort = {
  fail(plan: GenerationPlan, reason: unknown): Promise<CreateDemoResult>;
  finalize(plan: GenerationPlan, status: CreateDemoResult["status"]): Promise<CreateDemoResult>;
  prepare(plan: GenerationPlan, force: boolean): Promise<void>;
  writeGeneratedData(options: {
    imageManifest: ImageManifest;
    normalized: NormalizedBriefV1;
    plan: GenerationPlan;
    siteData: SiteDataV1;
    template: TemplateManifest;
  }): Promise<void>;
  writePlan(plan: GenerationPlan, normalized: NormalizedBriefV1): Promise<void>;
};

export type QaPort = {
  runStatic(options: {
    imageManifest: ImageManifest;
    normalized: NormalizedBriefV1;
    plan: GenerationPlan;
    siteData: SiteDataV1;
    template: TemplateManifest;
  }): Promise<QaReport>;
};

export type TemplateRepositoryPort = {
  copyTemplate(template: TemplateManifest, plan: GenerationPlan): Promise<void>;
  load(templateId: string): Promise<TemplateManifest>;
};

export type CreateDemoDeps = {
  briefReader: BriefReaderPort;
  clock: ClockPort;
  codex: CodexPort;
  events: EventSinkPort;
  ids: IdGeneratorPort;
  imageProcessor: ImageProcessorPort;
  processRunner: ProcessRunnerPort;
  projectWriter: ProjectWriterPort;
  qa: QaPort;
  templateRepository: TemplateRepositoryPort;
};
