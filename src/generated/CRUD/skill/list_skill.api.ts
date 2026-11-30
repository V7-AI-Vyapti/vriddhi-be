import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { Skill } from '@entities/skill.entity';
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

export const ListSkillQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['skill_id', 'sector']).default('skill_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListSkillQueryDto extends createZodDto(ListSkillQuerySchema) {}

const LIST_SKILL_SORT_COLUMNS = {
    skill_id: 'skill_id',
    sector: 'sector',
} as const;

@Injectable()
export class ListSkillService {
    async list(query: ListSkillQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.sector = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_SKILL_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'skill_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            Skill.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            Skill.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListSkillController {
    constructor(private readonly service: ListSkillService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/skill',
        tags: ['skill'],
        responses: { [HTTP_STATUS_CODES.OK]: 'skill list fetched' },
    })
    async listSkill(
        @Query() query: ListSkillQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'skill list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
