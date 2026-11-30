import { Body, Controller, Injectable } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { Dependent } from '@entities/dependent.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const CreateDependentRequestSchema = z.object({
    worker_id: z.number().int().positive(),
    full_name: z.string(),
    gender: z.string(),
    age: z.number().int(),
    district: z.string(),
    relationship: z.string(),
    education: z.string(),
});

export class CreateDependentRequestDto extends createZodDto(
    CreateDependentRequestSchema,
) {}

@Injectable()
export class CreateDependentService {
    async create(body: CreateDependentRequestDto) {
        const parsed = CreateDependentRequestSchema.parse(body);
        return await Dependent.createOne(parsed);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class CreateDependentController {
    constructor(private readonly service: CreateDependentService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/dependent',
        tags: ['dependent'],
        responses: { [HTTP_STATUS_CODES.CREATED]: 'dependent created' },
    })
    async createDependent(
        @Body() body: CreateDependentRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.create(body);
        return apiSuccess(data, {
            message: 'dependent created',
        });
    }
}
