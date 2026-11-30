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
    find_worker_by_phone,
} from '@vyapti/function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunFindWorkerByPhoneRequestSchema = z.record(
    z.string(),
    z.unknown(),
);

export class RunFindWorkerByPhoneRequestDto extends createZodDto(
    RunFindWorkerByPhoneRequestSchema,
) {}

@Injectable()
export class FindWorkerByPhoneService {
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
        let matched_workers = find_worker_by_phone({
            workers: worker_rows,
            phone: requestPayload.phone,
        });
        return matched_workers;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class FindWorkerByPhoneController {
    constructor(private readonly service: FindWorkerByPhoneService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker-by-phone',
        tags: ['career'],
        responses: { [HTTP_STATUS_CODES.OK]: 'find_worker_by_phone completed' },
    })
    async runFindWorkerByPhone(
        @Query() query: RunFindWorkerByPhoneRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute(query);
        return apiSuccess(data, {
            message: 'find_worker_by_phone completed',
        });
    }
}
