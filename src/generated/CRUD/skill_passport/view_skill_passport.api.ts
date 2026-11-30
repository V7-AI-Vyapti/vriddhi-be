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
import { SkillPassport } from '@entities/skill_passport.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const SkillPassportIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class SkillPassportIdParamsDto extends createZodDto(
    SkillPassportIdParamsSchema,
) {}

@Injectable()
export class ViewSkillPassportService {
    async getById(id: number) {
        const record = await SkillPassport.getByPk(id);
        if (!record) {
            throw new NotFoundException('skill_passport not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewSkillPassportController {
    constructor(private readonly service: ViewSkillPassportService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/skill_passport/:id',
        tags: ['skill_passport'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'skill_passport fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'skill_passport not found',
        },
    })
    async getSkillPassport(
        @Param() params: SkillPassportIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'skill_passport fetched',
        });
    }
}
