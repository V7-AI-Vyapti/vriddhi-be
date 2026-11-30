import { Body, Controller, Injectable } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { WorkerAssessment } from '@entities/worker_assessment.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const CreateWorkerAssessmentRequestSchema = z.object({
    worker_id: z.number().int().positive(),
    answers: z.string(),
});

export class CreateWorkerAssessmentRequestDto extends createZodDto(
    CreateWorkerAssessmentRequestSchema,
) {}

@Injectable()
export class CreateWorkerAssessmentService {
    async create(body: CreateWorkerAssessmentRequestDto) {
        const parsed = CreateWorkerAssessmentRequestSchema.parse(body);
        return await WorkerAssessment.createOne(parsed);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class CreateWorkerAssessmentController {
    constructor(private readonly service: CreateWorkerAssessmentService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/worker_assessment',
        tags: ['worker_assessment'],
        responses: { [HTTP_STATUS_CODES.CREATED]: 'worker_assessment created' },
    })
    async createWorkerAssessment(
        @Body() body: CreateWorkerAssessmentRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.create(body);
        return apiSuccess(data, {
            message: 'worker_assessment created',
        });
    }
}
