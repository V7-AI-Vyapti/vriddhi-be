import { Body, Controller, Inject, Injectable } from '@nestjs/common';
import { Public } from '@vyapti/auth';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { choose_dependent_pathway } from '@vyapti/function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunChooseDependentPathwayRequestSchema = z.record(
    z.string(),
    z.unknown(),
);

export class RunChooseDependentPathwayRequestDto extends createZodDto(
    RunChooseDependentPathwayRequestSchema,
) {}

@Injectable()
export class ChooseDependentPathwayService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(requestPayload: Record<string, unknown>): Promise<unknown> {
        // generated tool_details chain
        let rows = await choose_dependent_pathway({
            dataSource: this.dataSource,
            dependent_id: requestPayload.dependent_id,
            pathway_kind: requestPayload.pathway_kind,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ChooseDependentPathwayController {
    constructor(private readonly service: ChooseDependentPathwayService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/dependent-pathway/choose',
        tags: ['career'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'choose_dependent_pathway completed',
        },
    })
    async runChooseDependentPathway(
        @Body() body: RunChooseDependentPathwayRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute(body);
        return apiSuccess(data, {
            message: 'choose_dependent_pathway completed',
        });
    }
}
