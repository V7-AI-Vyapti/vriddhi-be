import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Dependent extends CustomTypeormEntityBase {
    static tableName = 'dependent';
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    full_name = CustomTypeormFields.Text({ db_column: 'full_name' });
    gender = CustomTypeormFields.Text({ db_column: 'gender' });
    age = CustomTypeormFields.Integer({ db_column: 'age' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    dependent_id = CustomTypeormFields.AutoPK({ db_column: 'dependent_id' });
    relationship = CustomTypeormFields.Text({ db_column: 'relationship' });
    education = CustomTypeormFields.Text({ db_column: 'education' });
    deleted_at = CustomTypeormFields.Integer({
        db_column: 'deleted_at',
        null: true,
    });
}
