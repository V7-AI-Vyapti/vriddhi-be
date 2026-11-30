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
    BUILD_SKILL_PASSPORT_QUEUE,
    BUILD_SKILL_PASSPORT_JOB,
} from '@available-tools/entity-ingest-tools/entity-ingest-worker/build-skill-passport-254.worker';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const TriggerBuildSkillPassportRequestSchema = z.object({
    limit: z.coerce.number().int().min(1).optional(),
});

export class TriggerBuildSkillPassportRequestDto extends createZodDto(
    TriggerBuildSkillPassportRequestSchema,
) {}

type TriggerBuildSkillPassportResponseDto = {
    source_entity_name: 'worker';
    process_id: number;
    job_id: string;
    status: 'INITIATED';
};

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class TriggerBuildSkillPassportController {
    constructor(
        @InjectQueue(BUILD_SKILL_PASSPORT_QUEUE)
        private readonly dataIngestionQueue: Queue,
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/entities/transform/build-skill-passport',
        tags: ['Entity Ingest'],
        responses: {
            [HTTP_STATUS_CODES.CREATED]:
                'Build one skill passport row per worker from worker, skill, experience, and qualification. initiated',
        },
    })
    async triggerBuildSkillPassport(
        @Body() body: TriggerBuildSkillPassportRequestDto,
    ): Promise<ApiSuccessResponse<TriggerBuildSkillPassportResponseDto>> {
        const limit = body.limit;
        const processName = generateEntityIngestProcessName({
            processNamePrefix: 'build_skill_passport',
            sourceEntityName: 'worker',
        });
        const currentTimestamp = new Date().toISOString();
        const processMetadata = {
            source_entity_name: 'worker',
            target_entity_name: 'skill_passport',
            triggered_at: currentTimestamp,
            limit: limit ?? null,
        };
        const processId = await createProcessEntity({
            dataSource: this.dataSource,
            process_name: processName,
            process_status_name: PROCESS_STATUS.QUEUED,
            tool_type_name: 'entity_ingest_protocol',
            tool_name: 'build_skill_passport',
            process_metadata: processMetadata,
            description:
                'Build one skill passport row per worker from worker, skill, experience, and qualification.',
        });
        const job = await this.dataIngestionQueue.add(
            BUILD_SKILL_PASSPORT_JOB,
            {
                process_id: processId,
                source_entity_name: 'worker',
                limit: limit,
            },
        );
        return apiSuccess({
            source_entity_name: 'worker',
            process_id: processId,
            job_id: String(job.id),
            status: 'INITIATED',
        });
    }
}
