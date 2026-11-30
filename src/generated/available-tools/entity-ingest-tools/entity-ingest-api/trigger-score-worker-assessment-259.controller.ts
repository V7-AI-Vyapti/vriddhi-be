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
    SCORE_WORKER_ASSESSMENT_QUEUE,
    SCORE_WORKER_ASSESSMENT_JOB,
} from '@available-tools/entity-ingest-tools/entity-ingest-worker/score-worker-assessment-259.worker';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const TriggerScoreWorkerAssessmentRequestSchema = z.object({
    limit: z.coerce.number().int().min(1).optional(),
});

export class TriggerScoreWorkerAssessmentRequestDto extends createZodDto(
    TriggerScoreWorkerAssessmentRequestSchema,
) {}

type TriggerScoreWorkerAssessmentResponseDto = {
    source_entity_name: 'worker_assessment';
    process_id: number;
    job_id: string;
    status: 'INITIATED';
};

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class TriggerScoreWorkerAssessmentController {
    constructor(
        @InjectQueue(SCORE_WORKER_ASSESSMENT_QUEUE)
        private readonly dataIngestionQueue: Queue,
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/entities/transform/score-worker-assessment',
        tags: ['Entity Ingest'],
        responses: {
            [HTTP_STATUS_CODES.CREATED]:
                'Score worker psychometric answers into a worker assessment result. initiated',
        },
    })
    async triggerScoreWorkerAssessment(
        @Body() body: TriggerScoreWorkerAssessmentRequestDto,
    ): Promise<ApiSuccessResponse<TriggerScoreWorkerAssessmentResponseDto>> {
        const limit = body.limit;
        const processName = generateEntityIngestProcessName({
            processNamePrefix: 'score_worker_assessment',
            sourceEntityName: 'worker_assessment',
        });
        const currentTimestamp = new Date().toISOString();
        const processMetadata = {
            source_entity_name: 'worker_assessment',
            target_entity_name: 'worker_assessment_result',
            triggered_at: currentTimestamp,
            limit: limit ?? null,
        };
        const processId = await createProcessEntity({
            dataSource: this.dataSource,
            process_name: processName,
            process_status_name: PROCESS_STATUS.QUEUED,
            tool_type_name: 'entity_ingest_protocol',
            tool_name: 'score_worker_assessment',
            process_metadata: processMetadata,
            description:
                'Score worker psychometric answers into a worker assessment result.',
        });
        const job = await this.dataIngestionQueue.add(
            SCORE_WORKER_ASSESSMENT_JOB,
            {
                process_id: processId,
                source_entity_name: 'worker_assessment',
                limit: limit,
            },
        );
        return apiSuccess({
            source_entity_name: 'worker_assessment',
            process_id: processId,
            job_id: String(job.id),
            status: 'INITIATED',
        });
    }
}
