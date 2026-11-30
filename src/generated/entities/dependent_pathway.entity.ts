import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class DependentPathway extends CustomTypeormEntityBase {
    static tableName = 'dependent_pathway';
    sector = CustomTypeormFields.Text({ db_column: 'sector' });
    qp_code = CustomTypeormFields.Text({ db_column: 'qp_code' });
    nsqf_level = CustomTypeormFields.Integer({ db_column: 'nsqf_level' });
    counsellor_id = CustomTypeormFields.Integer({ db_column: 'counsellor_id' });
    dependent_id = CustomTypeormFields.FK({
        model_name: 'dependent',
        db_column: 'dependent_id',
    });
    summary = CustomTypeormFields.Text({ db_column: 'summary' });
    assessment_result_id = CustomTypeormFields.FK({
        model_name: 'assessment_result',
        db_column: 'assessment_result_id',
    });
    pathway_kind = CustomTypeormFields.Text({ db_column: 'pathway_kind' });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    dependent_pathway_id = CustomTypeormFields.AutoPK({
        db_column: 'dependent_pathway_id',
    });
    chosen = CustomTypeormFields.Boolean({ db_column: 'chosen' });
}
