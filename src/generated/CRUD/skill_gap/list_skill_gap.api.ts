import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { SkillGap } from '@entities/skill_gap.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ILike } from 'typeorm';
import {
    buildAllowedOrder,
    normalizeSearch,
    resolvePagination,
} from '@vulcan/shared/utils/list-query';
import { Public } from '@vyapti/auth';

export const ListSkillGapQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['skill_gap_id', 'trade']).default('skill_gap_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
    career_goal_id: z.coerce.number().int().positive().optional(),
    skill_passport_id: z.coerce.number().int().positive().optional(),
});

export class ListSkillGapQueryDto extends createZodDto(
    ListSkillGapQuerySchema,
) {}

const LIST_SKILL_GAP_SORT_COLUMNS = {
    skill_gap_id: 'skill_gap_id',
    trade: 'trade',
} as const;

@Injectable()
export class ListSkillGapService {
    async list(query: ListSkillGapQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.trade = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        if (query.career_goal_id != null) {
            where.career_goal_id = query.career_goal_id;
        }
        if (query.skill_passport_id != null) {
            where.skill_passport_id = query.skill_passport_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_SKILL_GAP_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'skill_gap_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            SkillGap.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            SkillGap.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListSkillGapController {
    constructor(private readonly service: ListSkillGapService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/skill_gap',
        tags: ['skill_gap'],
        responses: { [HTTP_STATUS_CODES.OK]: 'skill_gap list fetched' },
    })
    async listSkillGap(
        @Query() query: ListSkillGapQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'skill_gap list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
