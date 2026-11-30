import { Body, Controller, Inject } from '@nestjs/common';
import { Public } from '@vyapti/auth';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import {
    createProcessEntity,
    generateEntityIngestProcessName,
    PROCESS_STATUS,
} from '@vyapti/core/entity-ingest-tool-utils';
import {
    BUILD_PATHWAY_QUEUE,
    BUILD_PATHWAY_JOB,
} from '@available-tools/entity-ingest-tools/entity-ingest-worker/build-pathway-256.worker';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const TriggerBuildPathwayRequestSchema = z.object({
    limit: z.coerce.number().int().min(1).optional(),
});

export class TriggerBuildPathwayRequestDto extends createZodDto(
    TriggerBuildPathwayRequestSchema,
) {}

type TriggerBuildPathwayResponseDto = {
    source_entity_name: 'skill_gap';
    process_id: number;
    job_id: string;
    status: 'INITIATED';
};

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class TriggerBuildPathwayController {
    constructor(
        @InjectQueue(BUILD_PATHWAY_QUEUE)
        private readonly dataIngestionQueue: Queue,
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/entities/transform/build-pathway',
        tags: ['Entity Ingest'],
        responses: {
            [HTTP_STATUS_CODES.CREATED]:
                'Turn each skill gap into a worker pathway. The psychometric result picks the NSQF pack. A worker with no score is skipped. initiated',
        },
    })
    async triggerBuildPathway(
        @Body() body: TriggerBuildPathwayRequestDto,
    ): Promise<ApiSuccessResponse<TriggerBuildPathwayResponseDto>> {
        const limit = body.limit;
        const processName = generateEntityIngestProcessName({
            processNamePrefix: 'build_pathway',
            sourceEntityName: 'skill_gap',
        });
        const currentTimestamp = new Date().toISOString();
        const processMetadata = {
            source_entity_name: 'skill_gap',
            target_entity_name: 'worker_pathway',
            triggered_at: currentTimestamp,
            limit: limit ?? null,
        };
        const processId = await createProcessEntity({
            dataSource: this.dataSource,
            process_name: processName,
            process_status_name: PROCESS_STATUS.QUEUED,
            tool_type_name: 'entity_ingest_protocol',
            tool_name: 'build_pathway',
            process_metadata: processMetadata,
            description:
                'Turn each skill gap into a worker pathway. The psychometric result picks the NSQF pack. A worker with no score is skipped.',
        });
        const job = await this.dataIngestionQueue.add(BUILD_PATHWAY_JOB, {
            process_id: processId,
            source_entity_name: 'skill_gap',
            limit: limit,
        });
        return apiSuccess({
            source_entity_name: 'skill_gap',
            process_id: processId,
            job_id: String(job.id),
            status: 'INITIATED',
        });
    }
}
