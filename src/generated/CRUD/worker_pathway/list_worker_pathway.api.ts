import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { WorkerPathway } from '@entities/worker_pathway.entity';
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

export const ListWorkerPathwayQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['worker_pathway_id', 'sector'])
        .default('worker_pathway_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
    skill_gap_id: z.coerce.number().int().positive().optional(),
    worker_assessment_result_id: z.coerce.number().int().positive().optional(),
});

export class ListWorkerPathwayQueryDto extends createZodDto(
    ListWorkerPathwayQuerySchema,
) {}

const LIST_WORKER_PATHWAY_SORT_COLUMNS = {
    worker_pathway_id: 'worker_pathway_id',
    sector: 'sector',
} as const;

@Injectable()
export class ListWorkerPathwayService {
    async list(query: ListWorkerPathwayQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.sector = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        if (query.skill_gap_id != null) {
            where.skill_gap_id = query.skill_gap_id;
        }
        if (query.worker_assessment_result_id != null) {
            where.worker_assessment_result_id =
                query.worker_assessment_result_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_WORKER_PATHWAY_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'worker_pathway_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            WorkerPathway.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            WorkerPathway.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListWorkerPathwayController {
    constructor(private readonly service: ListWorkerPathwayService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker_pathway',
        tags: ['worker_pathway'],
        responses: { [HTTP_STATUS_CODES.OK]: 'worker_pathway list fetched' },
    })
    async listWorkerPathway(
        @Query() query: ListWorkerPathwayQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'worker_pathway list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
