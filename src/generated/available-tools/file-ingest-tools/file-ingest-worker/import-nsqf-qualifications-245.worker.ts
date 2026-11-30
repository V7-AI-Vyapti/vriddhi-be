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

type ImportNsqfQualificationsJobData = {
    process_id: number;
    file_id: number;
};

const IMPORT_NSQF_QUALIFICATIONS_QUEUE =
    'data_ingestion_import_nsqf_qualifications';
const IMPORT_NSQF_QUALIFICATIONS_JOB =
    'file_ingest_protocol_import_nsqf_qualifications_data';

@Processor(IMPORT_NSQF_QUALIFICATIONS_QUEUE)
export class ImportNsqfQualificationsWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<ImportNsqfQualificationsJobData>): Promise<void> {
        if (job.name !== IMPORT_NSQF_QUALIFICATIONS_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithProcessStatus({
            job: job,
            task: this.runImportNsqfQualifications.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runImportNsqfQualifications(
        job: Job<ImportNsqfQualificationsJobData>,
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
            fields: ['nsqf_level'],
            default_value: 0,
        });
        let rows = map_dict_list_on_key_value({
            records: numeric_rows,
            field_mapping:
                '{"sector":"sector","qp_code":"qp_code","job_role":"job_role","nsqf_level":"nsqf_level","related_skill":"related_skill","pathway_use":"pathway_use","description":"description"}',
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'nsqf_qualification',
            data: rows,
        });

        return {
            file_id: fileId,
            file_name: readString(file, 'file_name'),
            ingested_record_count: Array.isArray(rows) ? rows.length : 1,
        };
    }
}

export { IMPORT_NSQF_QUALIFICATIONS_QUEUE, IMPORT_NSQF_QUALIFICATIONS_JOB };
