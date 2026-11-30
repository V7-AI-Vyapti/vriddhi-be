import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Job } from 'bullmq';
import { bulk_insert_entity_records } from '@vyapti/core';
import {
    build_opportunity_from_pathway,
    select_fields,
} from '@vyapti/function-registry';
import {
    bindUpdateProcessStatus,
    entityRecordsToDictList,
    getAllEntityRecords,
    PROCESS_STATUS,
    runWithEntityIngestProcessStatus,
} from '@vyapti/core/entity-ingest-tool-utils';

type BuildOpportunityJobData = {
    process_id: number;
    source_entity_name: string;
    limit: number | undefined;
};

const BUILD_OPPORTUNITY_QUEUE = 'data_ingestion_build_opportunity';
const BUILD_OPPORTUNITY_JOB = 'entity_ingest_protocol_build_opportunity_data';

@Processor(BUILD_OPPORTUNITY_QUEUE)
export class BuildOpportunityWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<BuildOpportunityJobData>): Promise<void> {
        if (job.name !== BUILD_OPPORTUNITY_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithEntityIngestProcessStatus({
            job: job,
            task: this.runBuildOpportunity.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runBuildOpportunity(
        job: Job<BuildOpportunityJobData>,
    ): Promise<Record<string, unknown>> {
        const { source_entity_name: sourceEntityName, limit } = job.data;

        const sourceEntityRecords = await getAllEntityRecords({
            entityName: 'worker_pathway',
            dataSource: this.dataSource,
            limit: limit,
        });
        let records = entityRecordsToDictList({ records: sourceEntityRecords });

        // generated tool_details chain
        let opportunity_rows = build_opportunity_from_pathway({
            records: records,
            parent_id_field: 'worker_pathway_id',
        });
        let opportunity_insert_rows = select_fields({
            records: opportunity_rows,
            fields: [
                'worker_pathway_id',
                'title',
                'kind',
                'sdms_url',
                'summary',
                'qp_code',
                'nsqf_level',
            ],
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'worker_opportunity',
            data: opportunity_insert_rows,
        });

        return {
            source_entity_name: sourceEntityName,
            source_record_count: sourceEntityRecords.length,
            ingested_record_count: Array.isArray(opportunity_insert_rows)
                ? opportunity_insert_rows.length
                : 1,
        };
    }
}

export { BUILD_OPPORTUNITY_QUEUE, BUILD_OPPORTUNITY_JOB };
