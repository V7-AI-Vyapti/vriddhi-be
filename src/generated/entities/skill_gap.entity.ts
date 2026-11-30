import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class SkillGap extends CustomTypeormEntityBase {
    static tableName = 'skill_gap';
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    career_goal_id = CustomTypeormFields.FK({
        model_name: 'career_goal',
        db_column: 'career_goal_id',
    });
    skill_passport_id = CustomTypeormFields.FK({
        model_name: 'skill_passport',
        db_column: 'skill_passport_id',
    });
    trade = CustomTypeormFields.Text({ db_column: 'trade' });
    skill_gap_id = CustomTypeormFields.AutoPK({ db_column: 'skill_gap_id' });
    level = CustomTypeormFields.Text({ db_column: 'level' });
    summary = CustomTypeormFields.Text({ db_column: 'summary' });
}
