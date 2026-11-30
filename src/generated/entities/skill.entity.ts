import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Skill extends CustomTypeormEntityBase {
    static tableName = 'skill';
    sector = CustomTypeormFields.Text({ db_column: 'sector' });
    skill_id = CustomTypeormFields.AutoPK({ db_column: 'skill_id' });
    skill_name = CustomTypeormFields.Text({ db_column: 'skill_name' });
}
