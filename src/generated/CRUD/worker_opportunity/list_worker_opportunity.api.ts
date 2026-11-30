import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { WorkerOpportunity } from '@entities/worker_opportunity.entity';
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

export const ListWorkerOpportunityQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['worker_opportunity_id', 'qp_code'])
        .default('worker_opportunity_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_pathway_id: z.coerce.number().int().positive().optional(),
});

export class ListWorkerOpportunityQueryDto extends createZodDto(
    ListWorkerOpportunityQuerySchema,
) {}

const LIST_WORKER_OPPORTUNITY_SORT_COLUMNS = {
    worker_opportunity_id: 'worker_opportunity_id',
    qp_code: 'qp_code',
} as const;

@Injectable()
export class ListWorkerOpportunityService {
    async list(query: ListWorkerOpportunityQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.qp_code = ILike(`%${search}%`);
        }
        if (query.worker_pathway_id != null) {
            where.worker_pathway_id = query.worker_pathway_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_WORKER_OPPORTUNITY_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'worker_opportunity_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            WorkerOpportunity.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            WorkerOpportunity.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListWorkerOpportunityController {
    constructor(private readonly service: ListWorkerOpportunityService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker_opportunity',
        tags: ['worker_opportunity'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_opportunity list fetched',
        },
    })
    async listWorkerOpportunity(
        @Query() query: ListWorkerOpportunityQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'worker_opportunity list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
