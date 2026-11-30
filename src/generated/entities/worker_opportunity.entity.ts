import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class WorkerOpportunity extends CustomTypeormEntityBase {
    static tableName = 'worker_opportunity';
    qp_code = CustomTypeormFields.Text({ db_column: 'qp_code' });
    nsqf_level = CustomTypeormFields.Integer({ db_column: 'nsqf_level' });
    summary = CustomTypeormFields.Text({ db_column: 'summary' });
    worker_pathway_id = CustomTypeormFields.FK({
        model_name: 'worker_pathway',
        db_column: 'worker_pathway_id',
    });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    worker_opportunity_id = CustomTypeormFields.AutoPK({
        db_column: 'worker_opportunity_id',
    });
    kind = CustomTypeormFields.Text({ db_column: 'kind' });
    sdms_url = CustomTypeormFields.Text({ db_column: 'sdms_url' });
}
