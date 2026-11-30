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
import { DependentOpportunity } from '@entities/dependent_opportunity.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const DependentOpportunityIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class DependentOpportunityIdParamsDto extends createZodDto(
    DependentOpportunityIdParamsSchema,
) {}

@Injectable()
export class ViewDependentOpportunityService {
    async getById(id: number) {
        const record = await DependentOpportunity.getByPk(id);
        if (!record) {
            throw new NotFoundException('dependent_opportunity not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewDependentOpportunityController {
    constructor(private readonly service: ViewDependentOpportunityService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/dependent_opportunity/:id',
        tags: ['dependent_opportunity'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'dependent_opportunity fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'dependent_opportunity not found',
        },
    })
    async getDependentOpportunity(
        @Param() params: DependentOpportunityIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'dependent_opportunity fetched',
        });
    }
}
