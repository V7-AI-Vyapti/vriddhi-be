import { Body, Controller, Injectable } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { CareerGoal } from '@entities/career_goal.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const CreateCareerGoalRequestSchema = z.object({
    worker_id: z.number().int().positive(),
    goal: z.string(),
});

export class CreateCareerGoalRequestDto extends createZodDto(
    CreateCareerGoalRequestSchema,
) {}

@Injectable()
export class CreateCareerGoalService {
    async create(body: CreateCareerGoalRequestDto) {
        const parsed = CreateCareerGoalRequestSchema.parse(body);
        return await CareerGoal.createOne(parsed);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class CreateCareerGoalController {
    constructor(private readonly service: CreateCareerGoalService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/career_goal',
        tags: ['career_goal'],
        responses: { [HTTP_STATUS_CODES.CREATED]: 'career_goal created' },
    })
    async createCareerGoal(
        @Body() body: CreateCareerGoalRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.create(body);
        return apiSuccess(data, {
            message: 'career_goal created',
        });
    }
}
