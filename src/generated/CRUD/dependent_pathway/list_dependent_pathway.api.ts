import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { DependentPathway } from '@entities/dependent_pathway.entity';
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

export const ListDependentPathwayQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['dependent_pathway_id', 'sector'])
        .default('dependent_pathway_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    dependent_id: z.coerce.number().int().positive().optional(),
    assessment_result_id: z.coerce.number().int().positive().optional(),
});

export class ListDependentPathwayQueryDto extends createZodDto(
    ListDependentPathwayQuerySchema,
) {}

const LIST_DEPENDENT_PATHWAY_SORT_COLUMNS = {
    dependent_pathway_id: 'dependent_pathway_id',
    sector: 'sector',
} as const;

@Injectable()
export class ListDependentPathwayService {
    async list(query: ListDependentPathwayQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.sector = ILike(`%${search}%`);
        }
        if (query.dependent_id != null) {
            where.dependent_id = query.dependent_id;
        }
        if (query.assessment_result_id != null) {
            where.assessment_result_id = query.assessment_result_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_DEPENDENT_PATHWAY_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'dependent_pathway_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            DependentPathway.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            DependentPathway.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListDependentPathwayController {
    constructor(private readonly service: ListDependentPathwayService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/dependent_pathway',
        tags: ['dependent_pathway'],
        responses: { [HTTP_STATUS_CODES.OK]: 'dependent_pathway list fetched' },
    })
    async listDependentPathway(
        @Query() query: ListDependentPathwayQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'dependent_pathway list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
