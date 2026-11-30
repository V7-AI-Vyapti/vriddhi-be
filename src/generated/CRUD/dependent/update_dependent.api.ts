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
import { Dependent } from '@entities/dependent.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const UpdateDependentRequestSchema = z
    .object({
        worker_id: z.number().int().positive(),
        full_name: z.string(),
        gender: z.string(),
        age: z.number().int(),
        district: z.string(),
        relationship: z.string(),
        education: z.string(),
    })
    .partial();

export class UpdateDependentRequestDto extends createZodDto(
    UpdateDependentRequestSchema,
) {}

export const DependentIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class DependentIdParamsDto extends createZodDto(
    DependentIdParamsSchema,
) {}

@Injectable()
export class UpdateDependentService {
    async update(id: number, body: UpdateDependentRequestDto) {
        const record = await Dependent.getByPk(id);
        if (!record || record['deleted_at'] != null) {
            throw new NotFoundException('dependent not found');
        }
        const parsed = UpdateDependentRequestSchema.parse(body);
        await Dependent.updateByPk(id, parsed);
        return await Dependent.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateDependentController {
    constructor(private readonly service: UpdateDependentService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/dependent/:id',
        tags: ['dependent'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'dependent updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'dependent not found',
        },
    })
    async updateDependent(
        @Param() params: DependentIdParamsDto,
        @Body() body: UpdateDependentRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'dependent updated',
        });
    }
}
