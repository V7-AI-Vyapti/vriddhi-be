import { Body, Controller, Inject, Injectable } from '@nestjs/common';
import { Public } from '@vyapti/auth';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { reset_worker_assessment } from '@vyapti/function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunResetWorkerAssessmentRequestSchema = z.record(
    z.string(),
    z.unknown(),
);

export class RunResetWorkerAssessmentRequestDto extends createZodDto(
    RunResetWorkerAssessmentRequestSchema,
) {}

@Injectable()
export class ResetWorkerAssessmentService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(requestPayload: Record<string, unknown>): Promise<unknown> {
        // generated tool_details chain
        let rows = await reset_worker_assessment({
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
export class ResetWorkerAssessmentController {
    constructor(private readonly service: ResetWorkerAssessmentService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/worker-assessment/reset',
        tags: ['career'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'reset_worker_assessment completed',
        },
    })
    async runResetWorkerAssessment(
        @Body() body: RunResetWorkerAssessmentRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute(body);
        return apiSuccess(data, {
            message: 'reset_worker_assessment completed',
        });
    }
}
