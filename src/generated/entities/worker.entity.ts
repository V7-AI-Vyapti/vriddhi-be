import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Worker extends CustomTypeormEntityBase {
    static tableName = 'worker';
    worker_id = CustomTypeormFields.AutoPK({ db_column: 'worker_id' });
    sdms_id = CustomTypeormFields.Text({ db_column: 'sdms_id' });
    full_name = CustomTypeormFields.Text({ db_column: 'full_name' });
    gender = CustomTypeormFields.Text({ db_column: 'gender' });
    date_of_birth = CustomTypeormFields.Text({ db_column: 'date_of_birth' });
    age = CustomTypeormFields.Integer({ db_column: 'age' });
    phone = CustomTypeormFields.Text({ db_column: 'phone' });
    email = CustomTypeormFields.Text({ db_column: 'email' });
    aadhaar_last4 = CustomTypeormFields.Text({ db_column: 'aadhaar_last4' });
    languages = CustomTypeormFields.Text({ db_column: 'languages' });
    state = CustomTypeormFields.Text({ db_column: 'state' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
    city = CustomTypeormFields.Text({ db_column: 'city' });
    pin_code = CustomTypeormFields.Text({ db_column: 'pin_code' });
    sector = CustomTypeormFields.Text({ db_column: 'sector' });
    skill = CustomTypeormFields.Text({ db_column: 'skill' });
    job_role = CustomTypeormFields.Text({ db_column: 'job_role' });
    qp_code = CustomTypeormFields.Text({ db_column: 'qp_code' });
    nsqf_level = CustomTypeormFields.Integer({ db_column: 'nsqf_level' });
    employment_status = CustomTypeormFields.Text({
        db_column: 'employment_status',
    });
    employer_name = CustomTypeormFields.Text({ db_column: 'employer_name' });
    employer_code = CustomTypeormFields.Text({ db_column: 'employer_code' });
    experience_years = CustomTypeormFields.Integer({
        db_column: 'experience_years',
    });
    monthly_income = CustomTypeormFields.Integer({
        db_column: 'monthly_income',
    });
    highest_qualification = CustomTypeormFields.Text({
        db_column: 'highest_qualification',
    });
    last_training = CustomTypeormFields.Text({ db_column: 'last_training' });
    last_training_year = CustomTypeormFields.Integer({
        db_column: 'last_training_year',
    });
    certification_status = CustomTypeormFields.Text({
        db_column: 'certification_status',
    });
}
