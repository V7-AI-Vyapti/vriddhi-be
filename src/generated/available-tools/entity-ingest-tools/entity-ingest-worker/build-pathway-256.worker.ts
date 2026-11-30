import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Job } from 'bullmq';
import { bulk_insert_entity_records } from '@vyapti/core';
import {
    attach_foreign_key,
    fetch_entity_records,
    build_pathway_from_gap,
    select_fields,
} from '@vyapti/function-registry';
import {
    bindUpdateProcessStatus,
    entityRecordsToDictList,
    getAllEntityRecords,
    PROCESS_STATUS,
    runWithEntityIngestProcessStatus,
} from '@vyapti/core/entity-ingest-tool-utils';

type BuildPathwayJobData = {
    process_id: number;
    source_entity_name: string;
    limit: number | undefined;
};

const BUILD_PATHWAY_QUEUE = 'data_ingestion_build_pathway';
const BUILD_PATHWAY_JOB = 'entity_ingest_protocol_build_pathway_data';

@Processor(BUILD_PATHWAY_QUEUE)
export class BuildPathwayWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<BuildPathwayJobData>): Promise<void> {
        if (job.name !== BUILD_PATHWAY_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithEntityIngestProcessStatus({
            job: job,
            task: this.runBuildPathway.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runBuildPathway(
        job: Job<BuildPathwayJobData>,
    ): Promise<Record<string, unknown>> {
        const { source_entity_name: sourceEntityName, limit } = job.data;

        const sourceEntityRecords = await getAllEntityRecords({
            entityName: 'skill_gap',
            dataSource: this.dataSource,
            limit: limit,
        });
        let records = entityRecordsToDictList({ records: sourceEntityRecords });

        // generated tool_details chain
        let gap_rows = await attach_foreign_key({
            records: records,
            entity_name: 'skill_gap',
            dataSource: this.dataSource,
            key_field: 'skill_gap_id',
            foreign_key_field: 'worker_id',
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
        let worker_result_rows = await fetch_entity_records({
            entity_name: 'worker_assessment_result',
            dataSource: this.dataSource,
            limit: 5000,
        });
        let worker_result_linked = await attach_foreign_key({
            records: worker_result_rows,
            entity_name: 'worker_assessment_result',
            dataSource: this.dataSource,
            key_field: 'worker_assessment_result_id',
            foreign_key_field: 'worker_id',
        });
        let pathway_rows = build_pathway_from_gap({
            records: gap_rows,
            qualifications: nsqf_rows,
            counsellors: counsellor_rows,
            assessment_results: worker_result_linked,
        });
        let pathway_insert_rows = select_fields({
            records: pathway_rows,
            fields: [
                'worker_id',
                'skill_gap_id',
                'worker_assessment_result_id',
                'pathway_kind',
                'title',
                'status',
                'summary',
                'qp_code',
                'nsqf_level',
                'sector',
                'counsellor_id',
            ],
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'worker_pathway',
            data: pathway_insert_rows,
        });

        return {
            source_entity_name: sourceEntityName,
            source_record_count: sourceEntityRecords.length,
            ingested_record_count: Array.isArray(pathway_insert_rows)
                ? pathway_insert_rows.length
                : 1,
        };
    }
}

export { BUILD_PATHWAY_QUEUE, BUILD_PATHWAY_JOB };
