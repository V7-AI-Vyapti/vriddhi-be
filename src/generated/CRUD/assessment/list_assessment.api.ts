import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { Assessment } from '@entities/assessment.entity';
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

export const ListAssessmentQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z.enum(['assessment_id', 'answers']).default('assessment_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    dependent_id: z.coerce.number().int().positive().optional(),
});

export class ListAssessmentQueryDto extends createZodDto(
    ListAssessmentQuerySchema,
) {}

const LIST_ASSESSMENT_SORT_COLUMNS = {
    assessment_id: 'assessment_id',
    answers: 'answers',
} as const;

@Injectable()
export class ListAssessmentService {
    async list(query: ListAssessmentQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {
            deleted_at: IsNull(),
        };
        if (search) {
            where.answers = ILike(`%${search}%`);
        }
        if (query.dependent_id != null) {
            where.dependent_id = query.dependent_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_ASSESSMENT_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'assessment_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            Assessment.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            Assessment.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListAssessmentController {
    constructor(private readonly service: ListAssessmentService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/assessment',
        tags: ['assessment'],
        responses: { [HTTP_STATUS_CODES.OK]: 'assessment list fetched' },
    })
    async listAssessment(
        @Query() query: ListAssessmentQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'assessment list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
