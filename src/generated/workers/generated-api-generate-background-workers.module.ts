import { Module } from '@nestjs/common';
import { ApiGenerateToolsModule } from '@available-tools/api-generate-tools/api-generate-tools.module';
import { WorkerQueueInfrastructureModule } from '../../workers/worker-queue-infrastructure.module';

/**
 * API-generate BullMQ processors (codegen):
 * - none
 */

@Module({
    imports: [WorkerQueueInfrastructureModule, ApiGenerateToolsModule],
    providers: [],
    exports: [ApiGenerateToolsModule],
})
export class GeneratedApiGenerateBackgroundWorkersModule {}
