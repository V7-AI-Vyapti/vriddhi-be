import { Body, Controller, Inject, Injectable } from '@nestjs/common';
import { Public } from '@vyapti/auth';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { finalise_worker_pathway } from '@vyapti/function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunFinaliseWorkerPathwayRequestSchema = z.record(
    z.string(),
    z.unknown(),
);

export class RunFinaliseWorkerPathwayRequestDto extends createZodDto(
    RunFinaliseWorkerPathwayRequestSchema,
) {}

@Injectable()
export class FinaliseWorkerPathwayService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(requestPayload: Record<string, unknown>): Promise<unknown> {
        // generated tool_details chain
        let rows = await finalise_worker_pathway({
            dataSource: this.dataSource,
            worker_pathway_id: requestPayload.worker_pathway_id,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class FinaliseWorkerPathwayController {
    constructor(private readonly service: FinaliseWorkerPathwayService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/worker-opportunity',
        tags: ['career'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'finalise_worker_pathway completed',
        },
    })
    async runFinaliseWorkerPathway(
        @Body() body: RunFinaliseWorkerPathwayRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute(body);
        return apiSuccess(data, {
            message: 'finalise_worker_pathway completed',
        });
    }
}
