import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Job } from 'bullmq';
import { bulk_insert_entity_records } from '@vyapti/core';
import {
    fetch_entity_records,
    attach_foreign_key,
    build_skill_passport,
    select_fields,
} from '@vyapti/function-registry';
import {
    bindUpdateProcessStatus,
    entityRecordsToDictList,
    getAllEntityRecords,
    PROCESS_STATUS,
    runWithEntityIngestProcessStatus,
} from '@vyapti/core/entity-ingest-tool-utils';

type BuildSkillPassportJobData = {
    process_id: number;
    source_entity_name: string;
    limit: number | undefined;
};

const BUILD_SKILL_PASSPORT_QUEUE = 'data_ingestion_build_skill_passport';
const BUILD_SKILL_PASSPORT_JOB =
    'entity_ingest_protocol_build_skill_passport_data';

@Processor(BUILD_SKILL_PASSPORT_QUEUE)
export class BuildSkillPassportWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<BuildSkillPassportJobData>): Promise<void> {
        if (job.name !== BUILD_SKILL_PASSPORT_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithEntityIngestProcessStatus({
            job: job,
            task: this.runBuildSkillPassport.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runBuildSkillPassport(
        job: Job<BuildSkillPassportJobData>,
    ): Promise<Record<string, unknown>> {
        const { source_entity_name: sourceEntityName, limit } = job.data;

        const sourceEntityRecords = await getAllEntityRecords({
            entityName: 'worker',
            dataSource: this.dataSource,
            limit: limit,
        });
        let records = entityRecordsToDictList({ records: sourceEntityRecords });

        // generated tool_details chain
        let skill_rows = await fetch_entity_records({
            entity_name: 'skill',
            dataSource: this.dataSource,
            limit: 5000,
        });
        let experience_rows = await fetch_entity_records({
            entity_name: 'experience',
            dataSource: this.dataSource,
            limit: 5000,
        });
        let experience_linked = await attach_foreign_key({
            records: experience_rows,
            entity_name: 'experience',
            dataSource: this.dataSource,
            key_field: 'experience_id',
            foreign_key_field: 'worker_id',
        });
        let qualification_rows = await fetch_entity_records({
            entity_name: 'qualification',
            dataSource: this.dataSource,
            limit: 5000,
        });
        let qualification_linked = await attach_foreign_key({
            records: qualification_rows,
            entity_name: 'qualification',
            dataSource: this.dataSource,
            key_field: 'qualification_id',
            foreign_key_field: 'worker_id',
        });
        let passport_rows = build_skill_passport({
            records: records,
            skills: skill_rows,
            experiences: experience_linked,
            qualifications: qualification_linked,
        });
        let skill_passport_rows = select_fields({
            records: passport_rows,
            fields: [
                'worker_id',
                'trade',
                'skill_summary',
                'experience_years',
                'qualification_summary',
            ],
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'skill_passport',
            data: skill_passport_rows,
        });

        return {
            source_entity_name: sourceEntityName,
            source_record_count: sourceEntityRecords.length,
            ingested_record_count: Array.isArray(skill_passport_rows)
                ? skill_passport_rows.length
                : 1,
        };
    }
}

export { BUILD_SKILL_PASSPORT_QUEUE, BUILD_SKILL_PASSPORT_JOB };
