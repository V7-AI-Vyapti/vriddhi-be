import { Body, Controller, Inject, Injectable } from '@nestjs/common';
import { Public } from '@vyapti/auth';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { finalise_dependent_pathway } from '@vyapti/function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunFinaliseDependentPathwayRequestSchema = z.record(
    z.string(),
    z.unknown(),
);

export class RunFinaliseDependentPathwayRequestDto extends createZodDto(
    RunFinaliseDependentPathwayRequestSchema,
) {}

@Injectable()
export class FinaliseDependentPathwayService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(requestPayload: Record<string, unknown>): Promise<unknown> {
        // generated tool_details chain
        let rows = await finalise_dependent_pathway({
            dataSource: this.dataSource,
            dependent_pathway_id: requestPayload.dependent_pathway_id,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class FinaliseDependentPathwayController {
    constructor(private readonly service: FinaliseDependentPathwayService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/dependent-opportunity',
        tags: ['career'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'finalise_dependent_pathway completed',
        },
    })
    async runFinaliseDependentPathway(
        @Body() body: RunFinaliseDependentPathwayRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute(body);
        return apiSuccess(data, {
            message: 'finalise_dependent_pathway completed',
        });
    }
}
