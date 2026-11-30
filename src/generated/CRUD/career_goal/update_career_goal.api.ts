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
import { CareerGoal } from '@entities/career_goal.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const UpdateCareerGoalRequestSchema = z
    .object({
        worker_id: z.number().int().positive(),
        goal: z.string(),
    })
    .partial();

export class UpdateCareerGoalRequestDto extends createZodDto(
    UpdateCareerGoalRequestSchema,
) {}

export const CareerGoalIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class CareerGoalIdParamsDto extends createZodDto(
    CareerGoalIdParamsSchema,
) {}

@Injectable()
export class UpdateCareerGoalService {
    async update(id: number, body: UpdateCareerGoalRequestDto) {
        const record = await CareerGoal.getByPk(id);
        if (!record || record['deleted_at'] != null) {
            throw new NotFoundException('career_goal not found');
        }
        const parsed = UpdateCareerGoalRequestSchema.parse(body);
        await CareerGoal.updateByPk(id, parsed);
        return await CareerGoal.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateCareerGoalController {
    constructor(private readonly service: UpdateCareerGoalService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/career_goal/:id',
        tags: ['career_goal'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'career_goal updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'career_goal not found',
        },
    })
    async updateCareerGoal(
        @Param() params: CareerGoalIdParamsDto,
        @Body() body: UpdateCareerGoalRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'career_goal updated',
        });
    }
}
