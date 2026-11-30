import {
    Body,
    Controller,
    Injectable,
    NotFoundException,
    Param,
} from '@nestjs/common';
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

export const UpdateWorkerAssessmentRequestSchema = z
    .object({
        worker_id: z.number().int().positive(),
        answers: z.string(),
    })
    .partial();

export class UpdateWorkerAssessmentRequestDto extends createZodDto(
    UpdateWorkerAssessmentRequestSchema,
) {}

export const WorkerAssessmentIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerAssessmentIdParamsDto extends createZodDto(
    WorkerAssessmentIdParamsSchema,
) {}

@Injectable()
export class UpdateWorkerAssessmentService {
    async update(id: number, body: UpdateWorkerAssessmentRequestDto) {
        const record = await WorkerAssessment.getByPk(id);
        if (!record || record['deleted_at'] != null) {
            throw new NotFoundException('worker_assessment not found');
        }
        const parsed = UpdateWorkerAssessmentRequestSchema.parse(body);
        await WorkerAssessment.updateByPk(id, parsed);
        return await WorkerAssessment.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateWorkerAssessmentController {
    constructor(private readonly service: UpdateWorkerAssessmentService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/worker_assessment/:id',
        tags: ['worker_assessment'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_assessment updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_assessment not found',
        },
    })
    async updateWorkerAssessment(
        @Param() params: WorkerAssessmentIdParamsDto,
        @Body() body: UpdateWorkerAssessmentRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'worker_assessment updated',
        });
    }
}
