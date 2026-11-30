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

type ScoreAssessmentJobData = {
    process_id: number;
    source_entity_name: string;
    limit: number | undefined;
};

const SCORE_ASSESSMENT_QUEUE = 'data_ingestion_score_assessment';
const SCORE_ASSESSMENT_JOB = 'entity_ingest_protocol_score_assessment_data';

@Processor(SCORE_ASSESSMENT_QUEUE)
export class ScoreAssessmentWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<ScoreAssessmentJobData>): Promise<void> {
        if (job.name !== SCORE_ASSESSMENT_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithEntityIngestProcessStatus({
            job: job,
            task: this.runScoreAssessment.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runScoreAssessment(
        job: Job<ScoreAssessmentJobData>,
    ): Promise<Record<string, unknown>> {
        const { source_entity_name: sourceEntityName, limit } = job.data;

        const sourceEntityRecords = await getAllEntityRecords({
            entityName: 'assessment',
            dataSource: this.dataSource,
            limit: limit,
        });
        let records = entityRecordsToDictList({ records: sourceEntityRecords });

        // generated tool_details chain
        let assessment_rows = await attach_foreign_key({
            records: records,
            entity_name: 'assessment',
            dataSource: this.dataSource,
            key_field: 'assessment_id',
            foreign_key_field: 'dependent_id',
        });
        let result_rows = score_psychometric_assessment({
            records: assessment_rows,
            owner_id_field: 'dependent_id',
            assessment_id_field: 'assessment_id',
        });
        let assessment_result_rows = select_fields({
            records: result_rows,
            fields: [
                'assessment_id',
                'dependent_id',
                'creative',
                'analytical',
                'enterprise',
                'recommended_pathway',
            ],
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'assessment_result',
            data: assessment_result_rows,
        });

        return {
            source_entity_name: sourceEntityName,
            source_record_count: sourceEntityRecords.length,
            ingested_record_count: Array.isArray(assessment_result_rows)
                ? assessment_result_rows.length
                : 1,
        };
    }
}

export { SCORE_ASSESSMENT_QUEUE, SCORE_ASSESSMENT_JOB };
