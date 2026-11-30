import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Job } from 'bullmq';
import { bulk_insert_entity_records } from '@vyapti/core';
import {
    attach_foreign_key,
    score_psychometric_assessment,
    select_fields,
} from '@vyapti/function-registry';
import {
    bindUpdateProcessStatus,
    entityRecordsToDictList,
    getAllEntityRecords,
    PROCESS_STATUS,
    runWithEntityIngestProcessStatus,
} from '@vyapti/core/entity-ingest-tool-utils';

type ScoreWorkerAssessmentJobData = {
    process_id: number;
    source_entity_name: string;
    limit: number | undefined;
};

const SCORE_WORKER_ASSESSMENT_QUEUE = 'data_ingestion_score_worker_assessment';
const SCORE_WORKER_ASSESSMENT_JOB =
    'entity_ingest_protocol_score_worker_assessment_data';

@Processor(SCORE_WORKER_ASSESSMENT_QUEUE)
export class ScoreWorkerAssessmentWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<ScoreWorkerAssessmentJobData>): Promise<void> {
        if (job.name !== SCORE_WORKER_ASSESSMENT_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithEntityIngestProcessStatus({
            job: job,
            task: this.runScoreWorkerAssessment.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runScoreWorkerAssessment(
        job: Job<ScoreWorkerAssessmentJobData>,
    ): Promise<Record<string, unknown>> {
        const { source_entity_name: sourceEntityName, limit } = job.data;

        const sourceEntityRecords = await getAllEntityRecords({
            entityName: 'worker_assessment',
            dataSource: this.dataSource,
            limit: limit,
        });
        let records = entityRecordsToDictList({ records: sourceEntityRecords });

        // generated tool_details chain
        let worker_assessment_rows = await attach_foreign_key({
            records: records,
            entity_name: 'worker_assessment',
            dataSource: this.dataSource,
            key_field: 'worker_assessment_id',
            foreign_key_field: 'worker_id',
        });
        let worker_result_rows = score_psychometric_assessment({
            records: worker_assessment_rows,
            owner_id_field: 'worker_id',
            assessment_id_field: 'worker_assessment_id',
        });
        let worker_assessment_result_rows = select_fields({
            records: worker_result_rows,
            fields: [
                'worker_assessment_id',
                'worker_id',
                'creative',
                'analytical',
                'enterprise',
                'recommended_pathway',
            ],
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'worker_assessment_result',
            data: worker_assessment_result_rows,
        });

        return {
            source_entity_name: sourceEntityName,
            source_record_count: sourceEntityRecords.length,
            ingested_record_count: Array.isArray(worker_assessment_result_rows)
                ? worker_assessment_result_rows.length
                : 1,
        };
    }
}

export { SCORE_WORKER_ASSESSMENT_QUEUE, SCORE_WORKER_ASSESSMENT_JOB };
