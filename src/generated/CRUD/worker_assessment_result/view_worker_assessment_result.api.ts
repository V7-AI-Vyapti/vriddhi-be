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
import { WorkerAssessmentResult } from '@entities/worker_assessment_result.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const WorkerAssessmentResultIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerAssessmentResultIdParamsDto extends createZodDto(
    WorkerAssessmentResultIdParamsSchema,
) {}

@Injectable()
export class ViewWorkerAssessmentResultService {
    async getById(id: number) {
        const record = await WorkerAssessmentResult.getByPk(id);
        if (!record) {
            throw new NotFoundException('worker_assessment_result not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewWorkerAssessmentResultController {
    constructor(private readonly service: ViewWorkerAssessmentResultService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker_assessment_result/:id',
        tags: ['worker_assessment_result'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_assessment_result fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_assessment_result not found',
        },
    })
    async getWorkerAssessmentResult(
        @Param() params: WorkerAssessmentResultIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'worker_assessment_result fetched',
        });
    }
}
