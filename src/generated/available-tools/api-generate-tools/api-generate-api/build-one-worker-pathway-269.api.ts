import { Body, Controller, Inject, Injectable } from '@nestjs/common';
import { Public } from '@vyapti/auth';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { build_one_worker_pathway } from '@vyapti/function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunBuildOneWorkerPathwayRequestSchema = z.record(
    z.string(),
    z.unknown(),
);

export class RunBuildOneWorkerPathwayRequestDto extends createZodDto(
    RunBuildOneWorkerPathwayRequestSchema,
) {}

@Injectable()
export class BuildOneWorkerPathwayService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(requestPayload: Record<string, unknown>): Promise<unknown> {
        // generated tool_details chain
        let rows = await build_one_worker_pathway({
            dataSource: this.dataSource,
            worker_id: requestPayload.worker_id,
            goal: requestPayload.goal,
            nsqf_qualification_id: requestPayload.nsqf_qualification_id,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class BuildOneWorkerPathwayController {
    constructor(private readonly service: BuildOneWorkerPathwayService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/worker-pathway',
        tags: ['career'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'build_one_worker_pathway completed',
        },
    })
    async runBuildOneWorkerPathway(
        @Body() body: RunBuildOneWorkerPathwayRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute(body);
        return apiSuccess(data, {
            message: 'build_one_worker_pathway completed',
        });
    }
}
