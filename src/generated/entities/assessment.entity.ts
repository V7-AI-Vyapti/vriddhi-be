import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Assessment extends CustomTypeormEntityBase {
    static tableName = 'assessment';
    dependent_id = CustomTypeormFields.FK({
        model_name: 'dependent',
        db_column: 'dependent_id',
    });
    assessment_id = CustomTypeormFields.AutoPK({ db_column: 'assessment_id' });
    answers = CustomTypeormFields.Text({ db_column: 'answers' });
    deleted_at = CustomTypeormFields.Integer({
        db_column: 'deleted_at',
        null: true,
    });
}
