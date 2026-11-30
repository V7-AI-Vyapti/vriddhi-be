import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class WorkerAssessmentResult extends CustomTypeormEntityBase {
    static tableName = 'worker_assessment_result';
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    creative = CustomTypeormFields.Integer({ db_column: 'creative' });
    analytical = CustomTypeormFields.Integer({ db_column: 'analytical' });
    enterprise = CustomTypeormFields.Integer({ db_column: 'enterprise' });
    recommended_pathway = CustomTypeormFields.Text({
        db_column: 'recommended_pathway',
    });
    worker_assessment_id = CustomTypeormFields.FK({
        model_name: 'worker_assessment',
        db_column: 'worker_assessment_id',
    });
    worker_assessment_result_id = CustomTypeormFields.AutoPK({
        db_column: 'worker_assessment_result_id',
    });
}
