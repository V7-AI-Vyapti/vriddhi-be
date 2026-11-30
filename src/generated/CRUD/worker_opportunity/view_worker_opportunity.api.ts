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
import { WorkerOpportunity } from '@entities/worker_opportunity.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const WorkerOpportunityIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerOpportunityIdParamsDto extends createZodDto(
    WorkerOpportunityIdParamsSchema,
) {}

@Injectable()
export class ViewWorkerOpportunityService {
    async getById(id: number) {
        const record = await WorkerOpportunity.getByPk(id);
        if (!record) {
            throw new NotFoundException('worker_opportunity not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewWorkerOpportunityController {
    constructor(private readonly service: ViewWorkerOpportunityService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker_opportunity/:id',
        tags: ['worker_opportunity'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_opportunity fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_opportunity not found',
        },
    })
    async getWorkerOpportunity(
        @Param() params: WorkerOpportunityIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'worker_opportunity fetched',
        });
    }
}
