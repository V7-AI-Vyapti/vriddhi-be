import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class WorkerPathwayStep extends CustomTypeormEntityBase {
    static tableName = 'worker_pathway_step';
    worker_pathway_id = CustomTypeormFields.FK({
        model_name: 'worker_pathway',
        db_column: 'worker_pathway_id',
    });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    worker_pathway_step_id = CustomTypeormFields.AutoPK({
        db_column: 'worker_pathway_step_id',
    });
    step_order = CustomTypeormFields.Integer({ db_column: 'step_order' });
    detail = CustomTypeormFields.Text({ db_column: 'detail' });
}
