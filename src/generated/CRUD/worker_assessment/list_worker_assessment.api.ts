import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { WorkerAssessment } from '@entities/worker_assessment.entity';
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

export const ListWorkerAssessmentQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['worker_assessment_id', 'answers'])
        .default('worker_assessment_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListWorkerAssessmentQueryDto extends createZodDto(
    ListWorkerAssessmentQuerySchema,
) {}

const LIST_WORKER_ASSESSMENT_SORT_COLUMNS = {
    worker_assessment_id: 'worker_assessment_id',
    answers: 'answers',
} as const;

@Injectable()
export class ListWorkerAssessmentService {
    async list(query: ListWorkerAssessmentQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {
            deleted_at: IsNull(),
        };
        if (search) {
            where.answers = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_WORKER_ASSESSMENT_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'worker_assessment_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            WorkerAssessment.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            WorkerAssessment.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListWorkerAssessmentController {
    constructor(private readonly service: ListWorkerAssessmentService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker_assessment',
        tags: ['worker_assessment'],
        responses: { [HTTP_STATUS_CODES.OK]: 'worker_assessment list fetched' },
    })
    async listWorkerAssessment(
        @Query() query: ListWorkerAssessmentQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'worker_assessment list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
