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
    BUILD_OPPORTUNITY_QUEUE,
    BUILD_OPPORTUNITY_JOB,
} from '@available-tools/entity-ingest-tools/entity-ingest-worker/build-opportunity-262.worker';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const TriggerBuildOpportunityRequestSchema = z.object({
    limit: z.coerce.number().int().min(1).optional(),
});

export class TriggerBuildOpportunityRequestDto extends createZodDto(
    TriggerBuildOpportunityRequestSchema,
) {}

type TriggerBuildOpportunityResponseDto = {
    source_entity_name: 'worker_pathway';
    process_id: number;
    job_id: string;
    status: 'INITIATED';
};

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class TriggerBuildOpportunityController {
    constructor(
        @InjectQueue(BUILD_OPPORTUNITY_QUEUE)
        private readonly dataIngestionQueue: Queue,
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/entities/transform/build-opportunity',
        tags: ['Entity Ingest'],
        responses: {
            [HTTP_STATUS_CODES.CREATED]:
                'Copy final worker pathways into worker opportunity rows. sdms_url is the SDMS redirect. initiated',
        },
    })
    async triggerBuildOpportunity(
        @Body() body: TriggerBuildOpportunityRequestDto,
    ): Promise<ApiSuccessResponse<TriggerBuildOpportunityResponseDto>> {
        const limit = body.limit;
        const processName = generateEntityIngestProcessName({
            processNamePrefix: 'build_opportunity',
            sourceEntityName: 'worker_pathway',
        });
        const currentTimestamp = new Date().toISOString();
        const processMetadata = {
            source_entity_name: 'worker_pathway',
            target_entity_name: 'worker_opportunity',
            triggered_at: currentTimestamp,
            limit: limit ?? null,
        };
        const processId = await createProcessEntity({
            dataSource: this.dataSource,
            process_name: processName,
            process_status_name: PROCESS_STATUS.QUEUED,
            tool_type_name: 'entity_ingest_protocol',
            tool_name: 'build_opportunity',
            process_metadata: processMetadata,
            description:
                'Copy final worker pathways into worker opportunity rows. sdms_url is the SDMS redirect.',
        });
        const job = await this.dataIngestionQueue.add(BUILD_OPPORTUNITY_JOB, {
            process_id: processId,
            source_entity_name: 'worker_pathway',
            limit: limit,
        });
        return apiSuccess({
            source_entity_name: 'worker_pathway',
            process_id: processId,
            job_id: String(job.id),
            status: 'INITIATED',
        });
    }
}
