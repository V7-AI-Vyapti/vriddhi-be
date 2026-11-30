import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class WorkerPathway extends CustomTypeormEntityBase {
    static tableName = 'worker_pathway';
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    sector = CustomTypeormFields.Text({ db_column: 'sector' });
    qp_code = CustomTypeormFields.Text({ db_column: 'qp_code' });
    nsqf_level = CustomTypeormFields.Integer({ db_column: 'nsqf_level' });
    counsellor_id = CustomTypeormFields.Integer({ db_column: 'counsellor_id' });
    skill_gap_id = CustomTypeormFields.FK({
        model_name: 'skill_gap',
        db_column: 'skill_gap_id',
    });
    summary = CustomTypeormFields.Text({ db_column: 'summary' });
    worker_pathway_id = CustomTypeormFields.AutoPK({
        db_column: 'worker_pathway_id',
    });
    pathway_kind = CustomTypeormFields.Text({ db_column: 'pathway_kind' });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    worker_assessment_result_id = CustomTypeormFields.FK({
        model_name: 'worker_assessment_result',
        db_column: 'worker_assessment_result_id',
    });
}
