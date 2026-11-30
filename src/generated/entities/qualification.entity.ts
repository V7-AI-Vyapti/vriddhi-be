import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Qualification extends CustomTypeormEntityBase {
    static tableName = 'qualification';
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    qualification_id = CustomTypeormFields.AutoPK({
        db_column: 'qualification_id',
    });
    qualification_name = CustomTypeormFields.Text({
        db_column: 'qualification_name',
    });
    board = CustomTypeormFields.Text({ db_column: 'board' });
    year = CustomTypeormFields.Integer({ db_column: 'year' });
}
