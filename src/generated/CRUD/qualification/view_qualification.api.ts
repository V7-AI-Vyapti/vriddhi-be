import {
    Controller,
    Injectable,
    NotFoundException,
    Param,
} from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { Qualification } from '@entities/qualification.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Public } from '@vyapti/auth';

export const QualificationIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class QualificationIdParamsDto extends createZodDto(
    QualificationIdParamsSchema,
) {}

@Injectable()
export class ViewQualificationService {
    async getById(id: number) {
        const record = await Qualification.getByPk(id);
        if (!record) {
            throw new NotFoundException('qualification not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewQualificationController {
    constructor(private readonly service: ViewQualificationService) {}

    @Public()
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/qualification/:id',
        tags: ['qualification'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'qualification fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'qualification not found',
        },
    })
    async getQualification(
        @Param() params: QualificationIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'qualification fetched',
        });
    }
}
