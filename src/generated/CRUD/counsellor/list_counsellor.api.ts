import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { Counsellor } from '@entities/counsellor.entity';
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

export const ListCounsellorQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['counsellor_id', 'full_name']).default('counsellor_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListCounsellorQueryDto extends createZodDto(
    ListCounsellorQuerySchema,
) {}

const LIST_COUNSELLOR_SORT_COLUMNS = {
    counsellor_id: 'counsellor_id',
    full_name: 'full_name',
} as const;

@Injectable()
export class ListCounsellorService {
    async list(query: ListCounsellorQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.full_name = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_COUNSELLOR_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'counsellor_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            Counsellor.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            Counsellor.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListCounsellorController {
    constructor(private readonly service: ListCounsellorService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/counsellor',
        tags: ['counsellor'],
        responses: { [HTTP_STATUS_CODES.OK]: 'counsellor list fetched' },
    })
    async listCounsellor(
        @Query() query: ListCounsellorQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'counsellor list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
