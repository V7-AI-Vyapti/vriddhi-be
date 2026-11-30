import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Job } from 'bullmq';
import { bulk_insert_entity_records } from '@vyapti/core';
import {
    parse_file_content_to_records,
    to_numeric_fields,
    map_dict_list_on_key_value,
} from '@vyapti/function-registry';
import {
    bindUpdateProcessStatus,
    getFileById,
    getFileMetaByFileId,
    PROCESS_STATUS,
    runWithProcessStatus,
} from '@vyapti/core/file-ingest-tool-utils';
import { downloadFileBuffer } from '@vyapti/file-storage';
import { readString } from '@vulcan/shared/utils/record-readers';

type ImportWorkersJobData = {
    process_id: number;
    file_id: number;
};

const IMPORT_WORKERS_QUEUE = 'data_ingestion_import_workers';
const IMPORT_WORKERS_JOB = 'file_ingest_protocol_import_workers_data';

@Processor(IMPORT_WORKERS_QUEUE)
export class ImportWorkersWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<ImportWorkersJobData>): Promise<void> {
        if (job.name !== IMPORT_WORKERS_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithProcessStatus({
            job: job,
            task: this.runImportWorkers.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runImportWorkers(
        job: Job<ImportWorkersJobData>,
    ): Promise<Record<string, unknown>> {
        const { file_id: fileId } = job.data;

        const file = await getFileById({
            fileId: fileId,
            dataSource: this.dataSource,
        });
        const fileMeta = await getFileMetaByFileId({
            fileId: fileId,
            dataSource: this.dataSource,
        });
        const storagePath = readString(fileMeta, 'storage_path');
        const bucketName = readString(fileMeta, 'bucket_name');
        const fileBuffer = await downloadFileBuffer({
            storagePath: storagePath,
            bucketName: bucketName,
        });
        const fileContent = fileBuffer.toString('utf-8');

        // generated tool_details chain
        let parsed_rows = parse_file_content_to_records({
            text: fileContent,
            file: file,
            fileMeta: fileMeta,
        });
        let numeric_rows = to_numeric_fields({
            records: parsed_rows,
            fields: [
                'age',
                'nsqf_level',
                'experience_years',
                'monthly_income',
                'last_training_year',
            ],
            default_value: 0,
        });
        let rows = map_dict_list_on_key_value({
            records: numeric_rows,
            field_mapping:
                '{"sdms_id":"sdms_id","full_name":"full_name","gender":"gender","date_of_birth":"date_of_birth","age":"age","phone":"phone","email":"email","aadhaar_last4":"aadhaar_last4","languages":"languages","state":"state","district":"district","city":"city","pin_code":"pin_code","sector":"sector","skill":"skill","job_role":"job_role","qp_code":"qp_code","nsqf_level":"nsqf_level","employment_status":"employment_status","employer_name":"employer_name","employer_code":"employer_code","experience_years":"experience_years","monthly_income":"monthly_income","highest_qualification":"highest_qualification","last_training":"last_training","last_training_year":"last_training_year","certification_status":"certification_status"}',
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'worker',
            data: rows,
        });

        return {
            file_id: fileId,
            file_name: readString(file, 'file_name'),
            ingested_record_count: Array.isArray(rows) ? rows.length : 1,
        };
    }
}

export { IMPORT_WORKERS_QUEUE, IMPORT_WORKERS_JOB };
