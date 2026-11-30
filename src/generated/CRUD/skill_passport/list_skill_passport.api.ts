import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { SkillPassport } from '@entities/skill_passport.entity';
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

export const ListSkillPassportQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['skill_passport_id', 'trade']).default('skill_passport_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListSkillPassportQueryDto extends createZodDto(
    ListSkillPassportQuerySchema,
) {}

const LIST_SKILL_PASSPORT_SORT_COLUMNS = {
    skill_passport_id: 'skill_passport_id',
    trade: 'trade',
} as const;

@Injectable()
export class ListSkillPassportService {
    async list(query: ListSkillPassportQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.trade = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_SKILL_PASSPORT_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'skill_passport_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            SkillPassport.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            SkillPassport.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListSkillPassportController {
    constructor(private readonly service: ListSkillPassportService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/skill_passport',
        tags: ['skill_passport'],
        responses: { [HTTP_STATUS_CODES.OK]: 'skill_passport list fetched' },
    })
    async listSkillPassport(
        @Query() query: ListSkillPassportQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'skill_passport list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
