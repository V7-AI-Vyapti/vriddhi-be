import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { Experience } from '@entities/experience.entity';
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

export const ListExperienceQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['experience_id', 'district']).default('experience_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListExperienceQueryDto extends createZodDto(
    ListExperienceQuerySchema,
) {}

const LIST_EXPERIENCE_SORT_COLUMNS = {
    experience_id: 'experience_id',
    district: 'district',
} as const;

@Injectable()
export class ListExperienceService {
    async list(query: ListExperienceQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.district = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_EXPERIENCE_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'experience_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            Experience.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            Experience.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListExperienceController {
    constructor(private readonly service: ListExperienceService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/experience',
        tags: ['experience'],
        responses: { [HTTP_STATUS_CODES.OK]: 'experience list fetched' },
    })
    async listExperience(
        @Query() query: ListExperienceQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'experience list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
