import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class NsqfQualification extends CustomTypeormEntityBase {
    static tableName = 'nsqf_qualification';
    sector = CustomTypeormFields.Text({ db_column: 'sector' });
    job_role = CustomTypeormFields.Text({ db_column: 'job_role' });
    qp_code = CustomTypeormFields.Text({ db_column: 'qp_code' });
    nsqf_level = CustomTypeormFields.Integer({ db_column: 'nsqf_level' });
    nsqf_qualification_id = CustomTypeormFields.AutoPK({
        db_column: 'nsqf_qualification_id',
    });
    related_skill = CustomTypeormFields.Text({ db_column: 'related_skill' });
    pathway_use = CustomTypeormFields.Text({ db_column: 'pathway_use' });
    description = CustomTypeormFields.Text({ db_column: 'description' });
}
