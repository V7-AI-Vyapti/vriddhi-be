import { Body, Controller, Inject, Injectable } from '@nestjs/common';
import { Public } from '@vyapti/auth';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_dependent_assessment } from '@vyapti/function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunSaveDependentAssessmentRequestSchema = z.record(
    z.string(),
    z.unknown(),
);

export class RunSaveDependentAssessmentRequestDto extends createZodDto(
    RunSaveDependentAssessmentRequestSchema,
) {}

@Injectable()
export class SaveDependentAssessmentService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(requestPayload: Record<string, unknown>): Promise<unknown> {
        // generated tool_details chain
        let rows = await save_dependent_assessment({
            dataSource: this.dataSource,
            dependent_id: requestPayload.dependent_id,
            answers: requestPayload.answers,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveDependentAssessmentController {
    constructor(private readonly service: SaveDependentAssessmentService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/dependent-assessment',
        tags: ['career'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'save_dependent_assessment completed',
        },
    })
    async runSaveDependentAssessment(
        @Body() body: RunSaveDependentAssessmentRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute(body);
        return apiSuccess(data, {
            message: 'save_dependent_assessment completed',
        });
    }
}
