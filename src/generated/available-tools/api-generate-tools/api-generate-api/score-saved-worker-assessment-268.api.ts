import { Body, Controller, Inject, Injectable } from '@nestjs/common';
import { Public } from '@vyapti/auth';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { score_saved_worker_assessment } from '@vyapti/function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunScoreSavedWorkerAssessmentRequestSchema = z.record(
    z.string(),
    z.unknown(),
);

export class RunScoreSavedWorkerAssessmentRequestDto extends createZodDto(
    RunScoreSavedWorkerAssessmentRequestSchema,
) {}

@Injectable()
export class ScoreSavedWorkerAssessmentService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(requestPayload: Record<string, unknown>): Promise<unknown> {
        // generated tool_details chain
        let rows = await score_saved_worker_assessment({
            dataSource: this.dataSource,
            worker_id: requestPayload.worker_id,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ScoreSavedWorkerAssessmentController {
    constructor(private readonly service: ScoreSavedWorkerAssessmentService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/worker-assessment/score',
        tags: ['career'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'score_saved_worker_assessment completed',
        },
    })
    async runScoreSavedWorkerAssessment(
        @Body() body: RunScoreSavedWorkerAssessmentRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute(body);
        return apiSuccess(data, {
            message: 'score_saved_worker_assessment completed',
        });
    }
}
