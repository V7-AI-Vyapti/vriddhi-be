import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Job } from 'bullmq';
import { bulk_insert_entity_records } from '@vyapti/core';
import {
    attach_foreign_key,
    fetch_entity_records,
    build_dependent_pathways,
    select_fields,
} from '@vyapti/function-registry';
import {
    bindUpdateProcessStatus,
    entityRecordsToDictList,
    getAllEntityRecords,
    PROCESS_STATUS,
    runWithEntityIngestProcessStatus,
} from '@vyapti/core/entity-ingest-tool-utils';

type BuildDependentPathwaysJobData = {
    process_id: number;
    source_entity_name: string;
    limit: number | undefined;
};

const BUILD_DEPENDENT_PATHWAYS_QUEUE =
    'data_ingestion_build_dependent_pathways';
const BUILD_DEPENDENT_PATHWAYS_JOB =
    'entity_ingest_protocol_build_dependent_pathways_data';

@Processor(BUILD_DEPENDENT_PATHWAYS_QUEUE)
export class BuildDependentPathwaysWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<BuildDependentPathwaysJobData>): Promise<void> {
        if (job.name !== BUILD_DEPENDENT_PATHWAYS_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithEntityIngestProcessStatus({
            job: job,
            task: this.runBuildDependentPathways.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runBuildDependentPathways(
        job: Job<BuildDependentPathwaysJobData>,
    ): Promise<Record<string, unknown>> {
        const { source_entity_name: sourceEntityName, limit } = job.data;

        const sourceEntityRecords = await getAllEntityRecords({
            entityName: 'assessment_result',
            dataSource: this.dataSource,
            limit: limit,
        });
        let records = entityRecordsToDictList({ records: sourceEntityRecords });

        // generated tool_details chain
        let result_rows = await attach_foreign_key({
            records: records,
            entity_name: 'assessment_result',
            dataSource: this.dataSource,
            key_field: 'assessment_result_id',
            foreign_key_field: 'dependent_id',
        });
        let nsqf_rows = await fetch_entity_records({
            entity_name: 'nsqf_qualification',
            dataSource: this.dataSource,
            limit: 5000,
        });
        let counsellor_rows = await fetch_entity_records({
            entity_name: 'counsellor',
            dataSource: this.dataSource,
            limit: 5000,
        });
        let dependent_rows = await fetch_entity_records({
            entity_name: 'dependent',
            dataSource: this.dataSource,
            limit: 5000,
        });
        let worker_rows = await fetch_entity_records({
            entity_name: 'worker',
            dataSource: this.dataSource,
            limit: 5000,
        });
        let dependent_pathway_rows = build_dependent_pathways({
            records: result_rows,
            qualifications: nsqf_rows,
            counsellors: counsellor_rows,
            dependents: dependent_rows,
            workers: worker_rows,
        });
        let dependent_pathway_insert_rows = select_fields({
            records: dependent_pathway_rows,
            fields: [
                'dependent_id',
                'assessment_result_id',
                'pathway_kind',
                'title',
                'status',
                'chosen',
                'summary',
                'qp_code',
                'nsqf_level',
                'sector',
                'counsellor_id',
            ],
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'dependent_pathway',
            data: dependent_pathway_insert_rows,
        });

        return {
            source_entity_name: sourceEntityName,
            source_record_count: sourceEntityRecords.length,
            ingested_record_count: Array.isArray(dependent_pathway_insert_rows)
                ? dependent_pathway_insert_rows.length
                : 1,
        };
    }
}

export { BUILD_DEPENDENT_PATHWAYS_QUEUE, BUILD_DEPENDENT_PATHWAYS_JOB };
