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
import { SkillGap } from '@entities/skill_gap.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const SkillGapIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class SkillGapIdParamsDto extends createZodDto(SkillGapIdParamsSchema) {}

@Injectable()
export class ViewSkillGapService {
    async getById(id: number) {
        const record = await SkillGap.getByPk(id);
        if (!record) {
            throw new NotFoundException('skill_gap not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewSkillGapController {
    constructor(private readonly service: ViewSkillGapService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/skill_gap/:id',
        tags: ['skill_gap'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'skill_gap fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'skill_gap not found',
        },
    })
    async getSkillGap(
        @Param() params: SkillGapIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'skill_gap fetched',
        });
    }
}
