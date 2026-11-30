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
import { Dependent } from '@entities/dependent.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const DependentIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class DependentIdParamsDto extends createZodDto(
    DependentIdParamsSchema,
) {}

@Injectable()
export class ViewDependentService {
    async getById(id: number) {
        const record = await Dependent.getByPk(id);
        if (!record || record['deleted_at'] != null) {
            throw new NotFoundException('dependent not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewDependentController {
    constructor(private readonly service: ViewDependentService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/dependent/:id',
        tags: ['dependent'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'dependent fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'dependent not found',
        },
    })
    async getDependent(
        @Param() params: DependentIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'dependent fetched',
        });
    }
}
