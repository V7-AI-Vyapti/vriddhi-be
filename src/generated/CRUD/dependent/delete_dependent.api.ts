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
export class DeleteDependentService {
    async remove(id: number) {
        const record = await Dependent.getByPk(id);
        if (!record || record['deleted_at'] != null) {
            throw new NotFoundException('dependent not found');
        }
        await Dependent.updateByPk(id, {
            deleted_at: Date.now(),
        });
        return { deleted: true };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class DeleteDependentController {
    constructor(private readonly service: DeleteDependentService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.DELETE,
        path: '/dependent/:id',
        tags: ['dependent'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'dependent deleted',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'dependent not found',
        },
    })
    async deleteDependent(
        @Param() params: DependentIdParamsDto,
    ): Promise<ApiSuccessResponse<{ deleted: boolean }>> {
        const data = await this.service.remove(params.id);
        return apiSuccess(data, {
            message: 'dependent deleted',
        });
    }
}
