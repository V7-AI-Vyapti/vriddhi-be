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
import { Experience } from '@entities/experience.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const ExperienceIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class ExperienceIdParamsDto extends createZodDto(
    ExperienceIdParamsSchema,
) {}

@Injectable()
export class ViewExperienceService {
    async getById(id: number) {
        const record = await Experience.getByPk(id);
        if (!record) {
            throw new NotFoundException('experience not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewExperienceController {
    constructor(private readonly service: ViewExperienceService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/experience/:id',
        tags: ['experience'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'experience fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'experience not found',
        },
    })
    async getExperience(
        @Param() params: ExperienceIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'experience fetched',
        });
    }
}
