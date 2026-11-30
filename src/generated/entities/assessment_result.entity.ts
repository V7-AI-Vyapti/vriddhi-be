import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class AssessmentResult extends CustomTypeormEntityBase {
    static tableName = 'assessment_result';
    dependent_id = CustomTypeormFields.FK({
        model_name: 'dependent',
        db_column: 'dependent_id',
    });
    assessment_id = CustomTypeormFields.FK({
        model_name: 'assessment',
        db_column: 'assessment_id',
    });
    assessment_result_id = CustomTypeormFields.AutoPK({
        db_column: 'assessment_result_id',
    });
    creative = CustomTypeormFields.Integer({ db_column: 'creative' });
    analytical = CustomTypeormFields.Integer({ db_column: 'analytical' });
    enterprise = CustomTypeormFields.Integer({ db_column: 'enterprise' });
    recommended_pathway = CustomTypeormFields.Text({
        db_column: 'recommended_pathway',
    });
}
