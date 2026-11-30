import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { Public } from '@vyapti/auth';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import {
    fetch_entity_records,
    attach_foreign_key,
    list_worker_nsqf_roles,
} from '@vyapti/function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunListWorkerNsqfRolesRequestSchema = z.record(
    z.string(),
    z.unknown(),
);

export class RunListWorkerNsqfRolesRequestDto extends createZodDto(
    RunListWorkerNsqfRolesRequestSchema,
) {}

@Injectable()
export class ListWorkerNsqfRolesService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(requestPayload: Record<string, unknown>): Promise<unknown> {
        // generated tool_details chain
        let worker_rows = await fetch_entity_records({
            entity_name: 'worker',
            dataSource: this.dataSource,
            limit: 5000,
        });
        let worker_result_rows = await fetch_entity_records({
            entity_name: 'worker_assessment_result',
            dataSource: this.dataSource,
            limit: 5000,
        });
        let worker_result_linked = await attach_foreign_key({
            records: worker_result_rows,
            entity_name: 'worker_assessment_result',
            dataSource: this.dataSource,
            key_field: 'worker_assessment_result_id',
            foreign_key_field: 'worker_id',
        });
        let nsqf_rows = await fetch_entity_records({
            entity_name: 'nsqf_qualification',
            dataSource: this.dataSource,
            limit: 5000,
        });
        let role_rows = list_worker_nsqf_roles({
            worker_id: requestPayload.worker_id,
            workers: worker_rows,
            assessment_results: worker_result_linked,
            qualifications: nsqf_rows,
        });
        return role_rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListWorkerNsqfRolesController {
    constructor(private readonly service: ListWorkerNsqfRolesService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker-nsqf-roles',
        tags: ['career'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'list_worker_nsqf_roles completed',
        },
    })
    async runListWorkerNsqfRoles(
        @Query() query: RunListWorkerNsqfRolesRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute(query);
        return apiSuccess(data, {
            message: 'list_worker_nsqf_roles completed',
        });
    }
}
