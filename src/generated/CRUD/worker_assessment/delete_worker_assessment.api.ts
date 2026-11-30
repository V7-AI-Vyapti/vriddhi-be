import {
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

export const WorkerAssessmentIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerAssessmentIdParamsDto extends createZodDto(
    WorkerAssessmentIdParamsSchema,
) {}

@Injectable()
export class DeleteWorkerAssessmentService {
    async remove(id: number) {
        const record = await WorkerAssessment.getByPk(id);
        if (!record || record['deleted_at'] != null) {
            throw new NotFoundException('worker_assessment not found');
        }
        await WorkerAssessment.updateByPk(id, {
            deleted_at: Date.now(),
        });
        return { deleted: true };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class DeleteWorkerAssessmentController {
    constructor(private readonly service: DeleteWorkerAssessmentService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.DELETE,
        path: '/worker_assessment/:id',
        tags: ['worker_assessment'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_assessment deleted',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_assessment not found',
        },
    })
    async deleteWorkerAssessment(
        @Param() params: WorkerAssessmentIdParamsDto,
    ): Promise<ApiSuccessResponse<{ deleted: boolean }>> {
        const data = await this.service.remove(params.id);
        return apiSuccess(data, {
            message: 'worker_assessment deleted',
        });
    }
}
