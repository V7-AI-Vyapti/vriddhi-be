import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class SkillPassport extends CustomTypeormEntityBase {
    static tableName = 'skill_passport';
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    experience_years = CustomTypeormFields.Integer({
        db_column: 'experience_years',
    });
    skill_passport_id = CustomTypeormFields.AutoPK({
        db_column: 'skill_passport_id',
    });
    trade = CustomTypeormFields.Text({ db_column: 'trade' });
    skill_summary = CustomTypeormFields.Text({ db_column: 'skill_summary' });
    qualification_summary = CustomTypeormFields.Text({
        db_column: 'qualification_summary',
    });
}
