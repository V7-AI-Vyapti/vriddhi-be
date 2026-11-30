import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Job } from 'bullmq';
import { bulk_insert_entity_records } from '@vyapti/core';
import {
    attach_foreign_key,
    fetch_entity_records,
    analyse_skill_gap,
    select_fields,
} from '@vyapti/function-registry';
import {
    bindUpdateProcessStatus,
    entityRecordsToDictList,
    getAllEntityRecords,
    PROCESS_STATUS,
    runWithEntityIngestProcessStatus,
} from '@vyapti/core/entity-ingest-tool-utils';

type BuildSkillGapJobData = {
    process_id: number;
    source_entity_name: string;
    limit: number | undefined;
};

const BUILD_SKILL_GAP_QUEUE = 'data_ingestion_build_skill_gap';
const BUILD_SKILL_GAP_JOB = 'entity_ingest_protocol_build_skill_gap_data';

@Processor(BUILD_SKILL_GAP_QUEUE)
export class BuildSkillGapWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<BuildSkillGapJobData>): Promise<void> {
        if (job.name !== BUILD_SKILL_GAP_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithEntityIngestProcessStatus({
            job: job,
            task: this.runBuildSkillGap.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runBuildSkillGap(
        job: Job<BuildSkillGapJobData>,
    ): Promise<Record<string, unknown>> {
        const { source_entity_name: sourceEntityName, limit } = job.data;

        const sourceEntityRecords = await getAllEntityRecords({
            entityName: 'career_goal',
            dataSource: this.dataSource,
            limit: limit,
        });
        let records = entityRecordsToDictList({ records: sourceEntityRecords });

        // generated tool_details chain
        let goal_rows = await attach_foreign_key({
            records: records,
            entity_name: 'career_goal',
            dataSource: this.dataSource,
            key_field: 'career_goal_id',
            foreign_key_field: 'worker_id',
        });
        let passport_rows = await fetch_entity_records({
            entity_name: 'skill_passport',
            dataSource: this.dataSource,
            limit: 5000,
        });
        let passport_linked = await attach_foreign_key({
            records: passport_rows,
            entity_name: 'skill_passport',
            dataSource: this.dataSource,
            key_field: 'skill_passport_id',
            foreign_key_field: 'worker_id',
        });
        let gap_rows = analyse_skill_gap({
            goals: goal_rows,
            passports: passport_linked,
            role_requirements:
                '{"career_growth":{"level":"moderate","target_role":"Senior skilled trade","missing_skills":["supervision","blueprint reading"]},"better_job":{"level":"zero","target_role":"Employment in the current trade","missing_skills":[]},"career_change":{"level":"significant","target_role":"A new trade","missing_skills":["new-trade foundation","bridge training"]}}',
        });
        let skill_gap_rows = select_fields({
            records: gap_rows,
            fields: [
                'worker_id',
                'skill_passport_id',
                'career_goal_id',
                'level',
                'trade',
                'summary',
            ],
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'skill_gap',
            data: skill_gap_rows,
        });

        return {
            source_entity_name: sourceEntityName,
            source_record_count: sourceEntityRecords.length,
            ingested_record_count: Array.isArray(skill_gap_rows)
                ? skill_gap_rows.length
                : 1,
        };
    }
}

export { BUILD_SKILL_GAP_QUEUE, BUILD_SKILL_GAP_JOB };
