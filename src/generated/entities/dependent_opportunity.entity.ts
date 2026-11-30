import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class DependentOpportunity extends CustomTypeormEntityBase {
    static tableName = 'dependent_opportunity';
    qp_code = CustomTypeormFields.Text({ db_column: 'qp_code' });
    nsqf_level = CustomTypeormFields.Integer({ db_column: 'nsqf_level' });
    summary = CustomTypeormFields.Text({ db_column: 'summary' });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    kind = CustomTypeormFields.Text({ db_column: 'kind' });
    sdms_url = CustomTypeormFields.Text({ db_column: 'sdms_url' });
    dependent_pathway_id = CustomTypeormFields.FK({
        model_name: 'dependent_pathway',
        db_column: 'dependent_pathway_id',
    });
    dependent_opportunity_id = CustomTypeormFields.AutoPK({
        db_column: 'dependent_opportunity_id',
    });
}
