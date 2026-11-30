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
import { Worker } from '@entities/worker.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const WorkerIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerIdParamsDto extends createZodDto(WorkerIdParamsSchema) {}

@Injectable()
export class ViewWorkerService {
    async getById(id: number) {
        const record = await Worker.getByPk(id);
        if (!record) {
            throw new NotFoundException('worker not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewWorkerController {
    constructor(private readonly service: ViewWorkerService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker/:id',
        tags: ['worker'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker not found',
        },
    })
    async getWorker(
        @Param() params: WorkerIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'worker fetched',
        });
    }
}
