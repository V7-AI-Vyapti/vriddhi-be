import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { Public } from '@vyapti/auth';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { read_worker_career } from '@vyapti/function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunReadWorkerCareerRequestSchema = z.record(
    z.string(),
    z.unknown(),
);

export class RunReadWorkerCareerRequestDto extends createZodDto(
    RunReadWorkerCareerRequestSchema,
) {}

@Injectable()
export class ReadWorkerCareerService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(requestPayload: Record<string, unknown>): Promise<unknown> {
        // generated tool_details chain
        let rows = await read_worker_career({
            dataSource: this.dataSource,
            worker_id: requestPayload.worker_id,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReadWorkerCareerController {
    constructor(private readonly service: ReadWorkerCareerService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker-career',
        tags: ['career'],
        responses: { [HTTP_STATUS_CODES.OK]: 'read_worker_career completed' },
    })
    async runReadWorkerCareer(
        @Query() query: RunReadWorkerCareerRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute(query);
        return apiSuccess(data, {
            message: 'read_worker_career completed',
        });
    }
}
