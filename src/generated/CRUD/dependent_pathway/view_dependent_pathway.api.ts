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
import { DependentPathway } from '@entities/dependent_pathway.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const DependentPathwayIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class DependentPathwayIdParamsDto extends createZodDto(
    DependentPathwayIdParamsSchema,
) {}

@Injectable()
export class ViewDependentPathwayService {
    async getById(id: number) {
        const record = await DependentPathway.getByPk(id);
        if (!record) {
            throw new NotFoundException('dependent_pathway not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewDependentPathwayController {
    constructor(private readonly service: ViewDependentPathwayService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/dependent_pathway/:id',
        tags: ['dependent_pathway'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'dependent_pathway fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'dependent_pathway not found',
        },
    })
    async getDependentPathway(
        @Param() params: DependentPathwayIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'dependent_pathway fetched',
        });
    }
}
