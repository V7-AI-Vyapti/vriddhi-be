import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Counsellor extends CustomTypeormEntityBase {
    static tableName = 'counsellor';
    full_name = CustomTypeormFields.Text({ db_column: 'full_name' });
    phone = CustomTypeormFields.Text({ db_column: 'phone' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    sector = CustomTypeormFields.Text({ db_column: 'sector' });
    counsellor_id = CustomTypeormFields.AutoPK({ db_column: 'counsellor_id' });
    cadre = CustomTypeormFields.Text({ db_column: 'cadre' });
    registration_no = CustomTypeormFields.Text({
        db_column: 'registration_no',
    });
}
