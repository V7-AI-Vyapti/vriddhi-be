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
    generateProcessName,
    PROCESS_STATUS,
} from '@vyapti/core/file-ingest-tool-utils';
import {
    IMPORT_ASSESSMENTS_QUEUE,
    IMPORT_ASSESSMENTS_JOB,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-assessments-252.worker';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const TriggerImportAssessmentsRequestSchema = z.object({
    file_id: z.coerce.number().int().min(1),
});

export class TriggerImportAssessmentsRequestDto extends createZodDto(
    TriggerImportAssessmentsRequestSchema,
) {}

type TriggerImportAssessmentsResponseDto = {
    file_id: number;
    process_id: number;
    job_id: string;
    status: 'INITIATED';
};

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class TriggerImportAssessmentsController {
    constructor(
        @InjectQueue(IMPORT_ASSESSMENTS_QUEUE)
        private readonly dataIngestionQueue: Queue,
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/files/ingest/import-assessments',
        tags: ['File Ingest'],
        responses: {
            [HTTP_STATUS_CODES.CREATED]:
                'Load assessment.csv. answers is pipe-separated option indexes such as 2|2|2. initiated',
        },
    })
    async triggerImportAssessments(
        @Body() body: TriggerImportAssessmentsRequestDto,
    ): Promise<ApiSuccessResponse<TriggerImportAssessmentsResponseDto>> {
        const fileId = body.file_id;
        const processName = generateProcessName({
            processNamePrefix: 'import_assessments',
            fileId: fileId,
        });
        const currentTimestamp = new Date().toISOString();
        const processMetadata = {
            file_id: fileId,
            triggered_at: currentTimestamp,
        };
        const processId = await createProcessEntity({
            dataSource: this.dataSource,
            process_name: processName,
            process_status_name: PROCESS_STATUS.QUEUED,
            tool_type_name: 'file_ingest_protocol',
            tool_name: 'import_assessments',
            process_metadata: processMetadata,
            description:
                'Load assessment.csv. answers is pipe-separated option indexes such as 2|2|2.',
        });
        const job = await this.dataIngestionQueue.add(IMPORT_ASSESSMENTS_JOB, {
            process_id: processId,
            file_id: fileId,
        });
        return apiSuccess({
            file_id: fileId,
            process_id: processId,
            job_id: String(job.id),
            status: 'INITIATED',
        });
    }
}
