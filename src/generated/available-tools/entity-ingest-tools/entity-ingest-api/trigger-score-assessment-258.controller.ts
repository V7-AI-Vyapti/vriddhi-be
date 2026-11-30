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
    SCORE_ASSESSMENT_QUEUE,
    SCORE_ASSESSMENT_JOB,
} from '@available-tools/entity-ingest-tools/entity-ingest-worker/score-assessment-258.worker';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const TriggerScoreAssessmentRequestSchema = z.object({
    limit: z.coerce.number().int().min(1).optional(),
});

export class TriggerScoreAssessmentRequestDto extends createZodDto(
    TriggerScoreAssessmentRequestSchema,
) {}

type TriggerScoreAssessmentResponseDto = {
    source_entity_name: 'assessment';
    process_id: number;
    job_id: string;
    status: 'INITIATED';
};

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class TriggerScoreAssessmentController {
    constructor(
        @InjectQueue(SCORE_ASSESSMENT_QUEUE)
        private readonly dataIngestionQueue: Queue,
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/entities/transform/score-assessment',
        tags: ['Entity Ingest'],
        responses: {
            [HTTP_STATUS_CODES.CREATED]:
                'Score dependent psychometric answers into an assessment result. initiated',
        },
    })
    async triggerScoreAssessment(
        @Body() body: TriggerScoreAssessmentRequestDto,
    ): Promise<ApiSuccessResponse<TriggerScoreAssessmentResponseDto>> {
        const limit = body.limit;
        const processName = generateEntityIngestProcessName({
            processNamePrefix: 'score_assessment',
            sourceEntityName: 'assessment',
        });
        const currentTimestamp = new Date().toISOString();
        const processMetadata = {
            source_entity_name: 'assessment',
            target_entity_name: 'assessment_result',
            triggered_at: currentTimestamp,
            limit: limit ?? null,
        };
        const processId = await createProcessEntity({
            dataSource: this.dataSource,
            process_name: processName,
            process_status_name: PROCESS_STATUS.QUEUED,
            tool_type_name: 'entity_ingest_protocol',
            tool_name: 'score_assessment',
            process_metadata: processMetadata,
            description:
                'Score dependent psychometric answers into an assessment result.',
        });
        const job = await this.dataIngestionQueue.add(SCORE_ASSESSMENT_JOB, {
            process_id: processId,
            source_entity_name: 'assessment',
            limit: limit,
        });
        return apiSuccess({
            source_entity_name: 'assessment',
            process_id: processId,
            job_id: String(job.id),
            status: 'INITIATED',
        });
    }
}
