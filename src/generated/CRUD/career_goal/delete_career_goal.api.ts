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
import { CareerGoal } from '@entities/career_goal.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const CareerGoalIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class CareerGoalIdParamsDto extends createZodDto(
    CareerGoalIdParamsSchema,
) {}

@Injectable()
export class DeleteCareerGoalService {
    async remove(id: number) {
        const record = await CareerGoal.getByPk(id);
        if (!record || record['deleted_at'] != null) {
            throw new NotFoundException('career_goal not found');
        }
        await CareerGoal.updateByPk(id, {
            deleted_at: Date.now(),
        });
        return { deleted: true };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class DeleteCareerGoalController {
    constructor(private readonly service: DeleteCareerGoalService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.DELETE,
        path: '/career_goal/:id',
        tags: ['career_goal'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'career_goal deleted',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'career_goal not found',
        },
    })
    async deleteCareerGoal(
        @Param() params: CareerGoalIdParamsDto,
    ): Promise<ApiSuccessResponse<{ deleted: boolean }>> {
        const data = await this.service.remove(params.id);
        return apiSuccess(data, {
            message: 'career_goal deleted',
        });
    }
}
