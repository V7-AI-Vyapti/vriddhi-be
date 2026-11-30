import { Module } from '@nestjs/common';
import {
    CreateAssessmentController,
    CreateAssessmentService,
} from '@generated-crud/assessment/create_assessment.api';
import {
    CreateCareerGoalController,
    CreateCareerGoalService,
} from '@generated-crud/career_goal/create_career_goal.api';
import {
    CreateDependentController,
    CreateDependentService,
} from '@generated-crud/dependent/create_dependent.api';
import {
    CreateWorkerAssessmentController,
    CreateWorkerAssessmentService,
} from '@generated-crud/worker_assessment/create_worker_assessment.api';
import {
    DeleteAssessmentController,
    DeleteAssessmentService,
} from '@generated-crud/assessment/delete_assessment.api';
import {
    DeleteCareerGoalController,
    DeleteCareerGoalService,
} from '@generated-crud/career_goal/delete_career_goal.api';
import {
    DeleteDependentController,
    DeleteDependentService,
} from '@generated-crud/dependent/delete_dependent.api';
import {
    DeleteWorkerAssessmentController,
    DeleteWorkerAssessmentService,
} from '@generated-crud/worker_assessment/delete_worker_assessment.api';
import {
    ListAssessmentController,
    ListAssessmentService,
} from '@generated-crud/assessment/list_assessment.api';
import {
    ListAssessmentResultController,
    ListAssessmentResultService,
} from '@generated-crud/assessment_result/list_assessment_result.api';
import {
    ListCareerGoalController,
    ListCareerGoalService,
} from '@generated-crud/career_goal/list_career_goal.api';
import {
    ListCounsellorController,
    ListCounsellorService,
} from '@generated-crud/counsellor/list_counsellor.api';
import {
    ListDependentController,
    ListDependentService,
} from '@generated-crud/dependent/list_dependent.api';
import {
    ListDependentOpportunityController,
    ListDependentOpportunityService,
} from '@generated-crud/dependent_opportunity/list_dependent_opportunity.api';
import {
    ListDependentPathwayController,
    ListDependentPathwayService,
} from '@generated-crud/dependent_pathway/list_dependent_pathway.api';
import {
    ListDependentPathwayStepController,
    ListDependentPathwayStepService,
} from '@generated-crud/dependent_pathway_step/list_dependent_pathway_step.api';
import {
    ListExperienceController,
    ListExperienceService,
} from '@generated-crud/experience/list_experience.api';
import {
    ListNsqfQualificationController,
    ListNsqfQualificationService,
} from '@generated-crud/nsqf_qualification/list_nsqf_qualification.api';
import {
    ListQualificationController,
    ListQualificationService,
} from '@generated-crud/qualification/list_qualification.api';
import {
    ListSkillController,
    ListSkillService,
} from '@generated-crud/skill/list_skill.api';
import {
    ListSkillGapController,
    ListSkillGapService,
} from '@generated-crud/skill_gap/list_skill_gap.api';
import {
    ListSkillPassportController,
    ListSkillPassportService,
} from '@generated-crud/skill_passport/list_skill_passport.api';
import {
    ListWorkerAssessmentController,
    ListWorkerAssessmentService,
} from '@generated-crud/worker_assessment/list_worker_assessment.api';
import {
    ListWorkerAssessmentResultController,
    ListWorkerAssessmentResultService,
} from '@generated-crud/worker_assessment_result/list_worker_assessment_result.api';
import {
    ListWorkerController,
    ListWorkerService,
} from '@generated-crud/worker/list_worker.api';
import {
    ListWorkerOpportunityController,
    ListWorkerOpportunityService,
} from '@generated-crud/worker_opportunity/list_worker_opportunity.api';
import {
    ListWorkerPathwayController,
    ListWorkerPathwayService,
} from '@generated-crud/worker_pathway/list_worker_pathway.api';
import {
    ListWorkerPathwayStepController,
    ListWorkerPathwayStepService,
} from '@generated-crud/worker_pathway_step/list_worker_pathway_step.api';
import {
    UpdateAssessmentController,
    UpdateAssessmentService,
} from '@generated-crud/assessment/update_assessment.api';
import {
    UpdateCareerGoalController,
    UpdateCareerGoalService,
} from '@generated-crud/career_goal/update_career_goal.api';
import {
    UpdateDependentController,
    UpdateDependentService,
} from '@generated-crud/dependent/update_dependent.api';
import {
    UpdateDependentPathwayController,
    UpdateDependentPathwayService,
} from '@generated-crud/dependent_pathway/update_dependent_pathway.api';
import {
    UpdateWorkerAssessmentController,
    UpdateWorkerAssessmentService,
} from '@generated-crud/worker_assessment/update_worker_assessment.api';
import {
    UpdateWorkerPathwayController,
    UpdateWorkerPathwayService,
} from '@generated-crud/worker_pathway/update_worker_pathway.api';
import {
    ViewAssessmentController,
    ViewAssessmentService,
} from '@generated-crud/assessment/view_assessment.api';
import {
    ViewAssessmentResultController,
    ViewAssessmentResultService,
} from '@generated-crud/assessment_result/view_assessment_result.api';
import {
    ViewCareerGoalController,
    ViewCareerGoalService,
} from '@generated-crud/career_goal/view_career_goal.api';
import {
    ViewCounsellorController,
    ViewCounsellorService,
} from '@generated-crud/counsellor/view_counsellor.api';
import {
    ViewDependentController,
    ViewDependentService,
} from '@generated-crud/dependent/view_dependent.api';
import {
    ViewDependentOpportunityController,
    ViewDependentOpportunityService,
} from '@generated-crud/dependent_opportunity/view_dependent_opportunity.api';
import {
    ViewDependentPathwayController,
    ViewDependentPathwayService,
} from '@generated-crud/dependent_pathway/view_dependent_pathway.api';
import {
    ViewDependentPathwayStepController,
    ViewDependentPathwayStepService,
} from '@generated-crud/dependent_pathway_step/view_dependent_pathway_step.api';
import {
    ViewExperienceController,
    ViewExperienceService,
} from '@generated-crud/experience/view_experience.api';
import {
    ViewNsqfQualificationController,
    ViewNsqfQualificationService,
} from '@generated-crud/nsqf_qualification/view_nsqf_qualification.api';
import {
    ViewQualificationController,
    ViewQualificationService,
} from '@generated-crud/qualification/view_qualification.api';
import {
    ViewSkillController,
    ViewSkillService,
} from '@generated-crud/skill/view_skill.api';
import {
    ViewSkillGapController,
    ViewSkillGapService,
} from '@generated-crud/skill_gap/view_skill_gap.api';
import {
    ViewSkillPassportController,
    ViewSkillPassportService,
} from '@generated-crud/skill_passport/view_skill_passport.api';
import {
    ViewWorkerAssessmentController,
    ViewWorkerAssessmentService,
} from '@generated-crud/worker_assessment/view_worker_assessment.api';
import {
    ViewWorkerAssessmentResultController,
    ViewWorkerAssessmentResultService,
} from '@generated-crud/worker_assessment_result/view_worker_assessment_result.api';
import {
    ViewWorkerController,
    ViewWorkerService,
} from '@generated-crud/worker/view_worker.api';
import {
    ViewWorkerOpportunityController,
    ViewWorkerOpportunityService,
} from '@generated-crud/worker_opportunity/view_worker_opportunity.api';
import {
    ViewWorkerPathwayController,
    ViewWorkerPathwayService,
} from '@generated-crud/worker_pathway/view_worker_pathway.api';
import {
    ViewWorkerPathwayStepController,
    ViewWorkerPathwayStepService,
} from '@generated-crud/worker_pathway_step/view_worker_pathway_step.api';

@Module({
    controllers: [
        CreateAssessmentController,
        CreateCareerGoalController,
        CreateDependentController,
        CreateWorkerAssessmentController,
        DeleteAssessmentController,
        DeleteCareerGoalController,
        DeleteDependentController,
        DeleteWorkerAssessmentController,
        ListAssessmentController,
        ListAssessmentResultController,
        ListCareerGoalController,
        ListCounsellorController,
        ListDependentController,
        ListDependentOpportunityController,
        ListDependentPathwayController,
        ListDependentPathwayStepController,
        ListExperienceController,
        ListNsqfQualificationController,
        ListQualificationController,
        ListSkillController,
        ListSkillGapController,
        ListSkillPassportController,
        ListWorkerAssessmentController,
        ListWorkerAssessmentResultController,
        ListWorkerController,
        ListWorkerOpportunityController,
        ListWorkerPathwayController,
        ListWorkerPathwayStepController,
        UpdateAssessmentController,
        UpdateCareerGoalController,
        UpdateDependentController,
        UpdateDependentPathwayController,
        UpdateWorkerAssessmentController,
        UpdateWorkerPathwayController,
        ViewAssessmentController,
        ViewAssessmentResultController,
        ViewCareerGoalController,
        ViewCounsellorController,
        ViewDependentController,
        ViewDependentOpportunityController,
        ViewDependentPathwayController,
        ViewDependentPathwayStepController,
        ViewExperienceController,
        ViewNsqfQualificationController,
        ViewQualificationController,
        ViewSkillController,
        ViewSkillGapController,
        ViewSkillPassportController,
        ViewWorkerAssessmentController,
        ViewWorkerAssessmentResultController,
        ViewWorkerController,
        ViewWorkerOpportunityController,
        ViewWorkerPathwayController,
        ViewWorkerPathwayStepController,
    ],
    providers: [
        CreateAssessmentService,
        CreateCareerGoalService,
        CreateDependentService,
        CreateWorkerAssessmentService,
        DeleteAssessmentService,
        DeleteCareerGoalService,
        DeleteDependentService,
        DeleteWorkerAssessmentService,
        ListAssessmentService,
        ListAssessmentResultService,
        ListCareerGoalService,
        ListCounsellorService,
        ListDependentService,
        ListDependentOpportunityService,
        ListDependentPathwayService,
        ListDependentPathwayStepService,
        ListExperienceService,
        ListNsqfQualificationService,
        ListQualificationService,
        ListSkillService,
        ListSkillGapService,
        ListSkillPassportService,
        ListWorkerAssessmentService,
        ListWorkerAssessmentResultService,
        ListWorkerService,
        ListWorkerOpportunityService,
        ListWorkerPathwayService,
        ListWorkerPathwayStepService,
        UpdateAssessmentService,
        UpdateCareerGoalService,
        UpdateDependentService,
        UpdateDependentPathwayService,
        UpdateWorkerAssessmentService,
        UpdateWorkerPathwayService,
        ViewAssessmentService,
        ViewAssessmentResultService,
        ViewCareerGoalService,
        ViewCounsellorService,
        ViewDependentService,
        ViewDependentOpportunityService,
        ViewDependentPathwayService,
        ViewDependentPathwayStepService,
        ViewExperienceService,
        ViewNsqfQualificationService,
        ViewQualificationService,
        ViewSkillService,
        ViewSkillGapService,
        ViewSkillPassportService,
        ViewWorkerAssessmentService,
        ViewWorkerAssessmentResultService,
        ViewWorkerService,
        ViewWorkerOpportunityService,
        ViewWorkerPathwayService,
        ViewWorkerPathwayStepService,
    ],
})
export class GeneratedCrudApiModule {}
