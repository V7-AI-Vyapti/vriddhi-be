import { Module } from '@nestjs/common';
import {
    apiGenerateApiControllers,
    apiGenerateApiServices,
} from '@available-tools/api-generate-tools/api-generate-api';

@Module({
    imports: [],
    controllers: [...apiGenerateApiControllers],
    providers: [...apiGenerateApiServices],
    exports: [...apiGenerateApiServices],
})
export class ApiGenerateToolsModule {}
