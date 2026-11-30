import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class CareerGoal extends CustomTypeormEntityBase {
    static tableName = 'career_goal';
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    career_goal_id = CustomTypeormFields.AutoPK({
        db_column: 'career_goal_id',
    });
    goal = CustomTypeormFields.Text({ db_column: 'goal' });
    deleted_at = CustomTypeormFields.Integer({
        db_column: 'deleted_at',
        null: true,
    });
}
