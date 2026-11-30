import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { WorkerAssessmentResult } from '@entities/worker_assessment_result.entity';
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

export const ListWorkerAssessmentResultQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['worker_assessment_result_id', 'recommended_pathway'])
        .default('worker_assessment_result_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
    worker_assessment_id: z.coerce.number().int().positive().optional(),
});

export class ListWorkerAssessmentResultQueryDto extends createZodDto(
    ListWorkerAssessmentResultQuerySchema,
) {}

const LIST_WORKER_ASSESSMENT_RESULT_SORT_COLUMNS = {
    worker_assessment_result_id: 'worker_assessment_result_id',
    recommended_pathway: 'recommended_pathway',
} as const;

@Injectable()
export class ListWorkerAssessmentResultService {
    async list(query: ListWorkerAssessmentResultQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.recommended_pathway = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        if (query.worker_assessment_id != null) {
            where.worker_assessment_id = query.worker_assessment_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_WORKER_ASSESSMENT_RESULT_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'worker_assessment_result_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            WorkerAssessmentResult.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            WorkerAssessmentResult.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListWorkerAssessmentResultController {
    constructor(private readonly service: ListWorkerAssessmentResultService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker_assessment_result',
        tags: ['worker_assessment_result'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_assessment_result list fetched',
        },
    })
    async listWorkerAssessmentResult(
        @Query() query: ListWorkerAssessmentResultQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'worker_assessment_result list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
