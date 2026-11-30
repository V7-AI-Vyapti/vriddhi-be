import { Body, Controller, Inject, Injectable } from '@nestjs/common';
import { Public } from '@vyapti/auth';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_worker_assessment_score } from '@vyapti/function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunSaveWorkerAssessmentScoreRequestSchema = z.record(
    z.string(),
    z.unknown(),
);

export class RunSaveWorkerAssessmentScoreRequestDto extends createZodDto(
    RunSaveWorkerAssessmentScoreRequestSchema,
) {}

@Injectable()
export class SaveWorkerAssessmentScoreService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(requestPayload: Record<string, unknown>): Promise<unknown> {
        // generated tool_details chain
        let rows = await save_worker_assessment_score({
            dataSource: this.dataSource,
            worker_id: requestPayload.worker_id,
            answers: requestPayload.answers,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveWorkerAssessmentScoreController {
    constructor(private readonly service: SaveWorkerAssessmentScoreService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/worker-assessment-score',
        tags: ['career'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'save_worker_assessment_score completed',
        },
    })
    async runSaveWorkerAssessmentScore(
        @Body() body: RunSaveWorkerAssessmentScoreRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute(body);
        return apiSuccess(data, {
            message: 'save_worker_assessment_score completed',
        });
    }
}
