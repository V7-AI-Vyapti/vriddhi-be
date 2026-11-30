import { Module } from '@nestjs/common';
import { FileIngestToolsModule } from '@available-tools/file-ingest-tools/file-ingest-tools.module';
import { WorkerQueueInfrastructureModule } from '../../workers/worker-queue-infrastructure.module';

/**
 * File-ingest BullMQ processors (codegen):
 * - ImportWorkerAssessmentsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-worker-assessments-253.worker.ts
 * - ImportAssessmentsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-assessments-252.worker.ts
 * - ImportCareerGoalsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-career-goals-251.worker.ts
 * - ImportDependentsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-dependents-250.worker.ts
 * - ImportExperiencesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-experiences-249.worker.ts
 * - ImportQualificationsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-qualifications-248.worker.ts
 * - ImportWorkersWorker → available-tools/file-ingest-tools/file-ingest-worker/import-workers-247.worker.ts
 * - ImportCounsellorsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-counsellors-246.worker.ts
 * - ImportNsqfQualificationsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-nsqf-qualifications-245.worker.ts
 * - ImportSkillsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-skills-244.worker.ts
 */

@Module({
    imports: [WorkerQueueInfrastructureModule, FileIngestToolsModule],
    providers: [],
    exports: [FileIngestToolsModule],
})
export class GeneratedFileIngestBackgroundWorkersModule {}
