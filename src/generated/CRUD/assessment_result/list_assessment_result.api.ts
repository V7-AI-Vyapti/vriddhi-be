import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { AssessmentResult } from '@entities/assessment_result.entity';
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

export const ListAssessmentResultQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['assessment_result_id', 'recommended_pathway'])
        .default('assessment_result_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    dependent_id: z.coerce.number().int().positive().optional(),
    assessment_id: z.coerce.number().int().positive().optional(),
});

export class ListAssessmentResultQueryDto extends createZodDto(
    ListAssessmentResultQuerySchema,
) {}

const LIST_ASSESSMENT_RESULT_SORT_COLUMNS = {
    assessment_result_id: 'assessment_result_id',
    recommended_pathway: 'recommended_pathway',
} as const;

@Injectable()
export class ListAssessmentResultService {
    async list(query: ListAssessmentResultQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.recommended_pathway = ILike(`%${search}%`);
        }
        if (query.dependent_id != null) {
            where.dependent_id = query.dependent_id;
        }
        if (query.assessment_id != null) {
            where.assessment_id = query.assessment_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_ASSESSMENT_RESULT_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'assessment_result_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            AssessmentResult.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            AssessmentResult.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListAssessmentResultController {
    constructor(private readonly service: ListAssessmentResultService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/assessment_result',
        tags: ['assessment_result'],
        responses: { [HTTP_STATUS_CODES.OK]: 'assessment_result list fetched' },
    })
    async listAssessmentResult(
        @Query() query: ListAssessmentResultQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'assessment_result list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
