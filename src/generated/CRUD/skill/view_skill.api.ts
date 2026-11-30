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
import { Skill } from '@entities/skill.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const SkillIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class SkillIdParamsDto extends createZodDto(SkillIdParamsSchema) {}

@Injectable()
export class ViewSkillService {
    async getById(id: number) {
        const record = await Skill.getByPk(id);
        if (!record) {
            throw new NotFoundException('skill not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewSkillController {
    constructor(private readonly service: ViewSkillService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/skill/:id',
        tags: ['skill'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'skill fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'skill not found',
        },
    })
    async getSkill(
        @Param() params: SkillIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'skill fetched',
        });
    }
}
