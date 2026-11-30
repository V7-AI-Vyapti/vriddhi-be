import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Experience extends CustomTypeormEntityBase {
    static tableName = 'experience';
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    employer_name = CustomTypeormFields.Text({ db_column: 'employer_name' });
    experience_id = CustomTypeormFields.AutoPK({ db_column: 'experience_id' });
    role_title = CustomTypeormFields.Text({ db_column: 'role_title' });
    years = CustomTypeormFields.Integer({ db_column: 'years' });
    wage_per_day = CustomTypeormFields.Integer({ db_column: 'wage_per_day' });
}
