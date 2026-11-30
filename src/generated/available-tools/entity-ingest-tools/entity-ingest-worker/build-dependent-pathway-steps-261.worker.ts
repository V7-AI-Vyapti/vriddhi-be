import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Job } from 'bullmq';
import { bulk_insert_entity_records } from '@vyapti/core';
import { build_pathway_steps, select_fields } from '@vyapti/function-registry';
import {
    bindUpdateProcessStatus,
    entityRecordsToDictList,
    getAllEntityRecords,
    PROCESS_STATUS,
    runWithEntityIngestProcessStatus,
} from '@vyapti/core/entity-ingest-tool-utils';

type BuildDependentPathwayStepsJobData = {
    process_id: number;
    source_entity_name: string;
    limit: number | undefined;
};

const BUILD_DEPENDENT_PATHWAY_STEPS_QUEUE =
    'data_ingestion_build_dependent_pathway_steps';
const BUILD_DEPENDENT_PATHWAY_STEPS_JOB =
    'entity_ingest_protocol_build_dependent_pathway_steps_data';

@Processor(BUILD_DEPENDENT_PATHWAY_STEPS_QUEUE)
export class BuildDependentPathwayStepsWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<BuildDependentPathwayStepsJobData>): Promise<void> {
        if (job.name !== BUILD_DEPENDENT_PATHWAY_STEPS_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithEntityIngestProcessStatus({
            job: job,
            task: this.runBuildDependentPathwaySteps.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runBuildDependentPathwaySteps(
        job: Job<BuildDependentPathwayStepsJobData>,
    ): Promise<Record<string, unknown>> {
        const { source_entity_name: sourceEntityName, limit } = job.data;

        const sourceEntityRecords = await getAllEntityRecords({
            entityName: 'dependent_pathway',
            dataSource: this.dataSource,
            limit: limit,
        });
        let records = entityRecordsToDictList({ records: sourceEntityRecords });

        // generated tool_details chain
        let dependent_step_rows = build_pathway_steps({
            records: records,
            parent_id_field: 'dependent_pathway_id',
        });
        let dependent_pathway_step_rows = select_fields({
            records: dependent_step_rows,
            fields: ['dependent_pathway_id', 'step_order', 'title', 'detail'],
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'dependent_pathway_step',
            data: dependent_pathway_step_rows,
        });

        return {
            source_entity_name: sourceEntityName,
            source_record_count: sourceEntityRecords.length,
            ingested_record_count: Array.isArray(dependent_pathway_step_rows)
                ? dependent_pathway_step_rows.length
                : 1,
        };
    }
}

export {
    BUILD_DEPENDENT_PATHWAY_STEPS_QUEUE,
    BUILD_DEPENDENT_PATHWAY_STEPS_JOB,
};
