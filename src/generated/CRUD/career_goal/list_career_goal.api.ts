import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { CareerGoal } from '@entities/career_goal.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ILike, IsNull } from 'typeorm';
import {
    buildAllowedOrder,
    normalizeSearch,
    resolvePagination,
} from '@vulcan/shared/utils/list-query';
import { Public } from '@vyapti/auth';

export const ListCareerGoalQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['career_goal_id', 'goal']).default('career_goal_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListCareerGoalQueryDto extends createZodDto(
    ListCareerGoalQuerySchema,
) {}

const LIST_CAREER_GOAL_SORT_COLUMNS = {
    career_goal_id: 'career_goal_id',
    goal: 'goal',
} as const;

@Injectable()
export class ListCareerGoalService {
    async list(query: ListCareerGoalQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {
            deleted_at: IsNull(),
        };
        if (search) {
            where.goal = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_CAREER_GOAL_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'career_goal_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            CareerGoal.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            CareerGoal.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListCareerGoalController {
    constructor(private readonly service: ListCareerGoalService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/career_goal',
        tags: ['career_goal'],
        responses: { [HTTP_STATUS_CODES.OK]: 'career_goal list fetched' },
    })
    async listCareerGoal(
        @Query() query: ListCareerGoalQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'career_goal list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
