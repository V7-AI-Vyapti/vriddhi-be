import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class WorkerAssessment extends CustomTypeormEntityBase {
    static tableName = 'worker_assessment';
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    answers = CustomTypeormFields.Text({ db_column: 'answers' });
    worker_assessment_id = CustomTypeormFields.AutoPK({
        db_column: 'worker_assessment_id',
    });
    deleted_at = CustomTypeormFields.Integer({
        db_column: 'deleted_at',
        null: true,
    });
}
