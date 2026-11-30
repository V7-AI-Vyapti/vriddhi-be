import { Controller, Inject, Injectable, Query } from '@nestjs/common';
import { Public } from '@vyapti/auth';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { read_counsellor_caseload } from '@vyapti/function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RunReadCounsellorCaseloadRequestSchema = z.record(
    z.string(),
    z.unknown(),
);

export class RunReadCounsellorCaseloadRequestDto extends createZodDto(
    RunReadCounsellorCaseloadRequestSchema,
) {}

@Injectable()
export class ReadCounsellorCaseloadService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(requestPayload: Record<string, unknown>): Promise<unknown> {
        // generated tool_details chain
        let rows = await read_counsellor_caseload({
            dataSource: this.dataSource,
            counsellor_id: requestPayload.counsellor_id,
        });
        return rows;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ReadCounsellorCaseloadController {
    constructor(private readonly service: ReadCounsellorCaseloadService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/counsellor-caseload',
        tags: ['career'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'read_counsellor_caseload completed',
        },
    })
    async runReadCounsellorCaseload(
        @Query() query: RunReadCounsellorCaseloadRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute(query);
        return apiSuccess(data, {
            message: 'read_counsellor_caseload completed',
        });
    }
}
