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
import { DependentPathwayStep } from '@entities/dependent_pathway_step.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const DependentPathwayStepIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class DependentPathwayStepIdParamsDto extends createZodDto(
    DependentPathwayStepIdParamsSchema,
) {}

@Injectable()
export class ViewDependentPathwayStepService {
    async getById(id: number) {
        const record = await DependentPathwayStep.getByPk(id);
        if (!record) {
            throw new NotFoundException('dependent_pathway_step not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewDependentPathwayStepController {
    constructor(private readonly service: ViewDependentPathwayStepService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/dependent_pathway_step/:id',
        tags: ['dependent_pathway_step'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'dependent_pathway_step fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'dependent_pathway_step not found',
        },
    })
    async getDependentPathwayStep(
        @Param() params: DependentPathwayStepIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'dependent_pathway_step fetched',
        });
    }
}
