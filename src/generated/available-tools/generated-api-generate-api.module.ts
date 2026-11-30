import { Module } from '@nestjs/common';
import { ApiGenerateToolsModule } from '@available-tools/api-generate-tools/api-generate-tools.module';

@Module({
    imports: [ApiGenerateToolsModule],
})
export class GeneratedApiGenerateApiModule {}
