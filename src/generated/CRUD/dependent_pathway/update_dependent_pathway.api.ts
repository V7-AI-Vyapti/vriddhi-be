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
import { DependentPathway } from '@entities/dependent_pathway.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const UpdateDependentPathwayRequestSchema = z
    .object({
        sector: z.string(),
        qp_code: z.string(),
        nsqf_level: z.number().int(),
        counsellor_id: z.number().int(),
        dependent_id: z.number().int().positive(),
        summary: z.string(),
        assessment_result_id: z.number().int().positive(),
        pathway_kind: z.string(),
        title: z.string(),
        status: z.string(),
        chosen: z.boolean(),
    })
    .partial();

export class UpdateDependentPathwayRequestDto extends createZodDto(
    UpdateDependentPathwayRequestSchema,
) {}

export const DependentPathwayIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class DependentPathwayIdParamsDto extends createZodDto(
    DependentPathwayIdParamsSchema,
) {}

@Injectable()
export class UpdateDependentPathwayService {
    async update(id: number, body: UpdateDependentPathwayRequestDto) {
        const record = await DependentPathway.getByPk(id);
        if (!record) {
            throw new NotFoundException('dependent_pathway not found');
        }
        const parsed = UpdateDependentPathwayRequestSchema.parse(body);
        await DependentPathway.updateByPk(id, parsed);
        return await DependentPathway.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateDependentPathwayController {
    constructor(private readonly service: UpdateDependentPathwayService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/dependent_pathway/:id',
        tags: ['dependent_pathway'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'dependent_pathway updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'dependent_pathway not found',
        },
    })
    async updateDependentPathway(
        @Param() params: DependentPathwayIdParamsDto,
        @Body() body: UpdateDependentPathwayRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'dependent_pathway updated',
        });
    }
}
