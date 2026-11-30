import { buildEntitySchema } from '@vyapti/core';
import { Assessment } from './assessment.entity';
import { AssessmentResult } from './assessment_result.entity';
import { CareerGoal } from './career_goal.entity';
import { Counsellor } from './counsellor.entity';
import { Dependent } from './dependent.entity';
import { DependentOpportunity } from './dependent_opportunity.entity';
import { DependentPathway } from './dependent_pathway.entity';
import { DependentPathwayStep } from './dependent_pathway_step.entity';
import { Experience } from './experience.entity';
import { NsqfQualification } from './nsqf_qualification.entity';
import { Qualification } from './qualification.entity';
import { Skill } from './skill.entity';
import { SkillGap } from './skill_gap.entity';
import { SkillPassport } from './skill_passport.entity';
import { Worker } from './worker.entity';
import { WorkerAssessment } from './worker_assessment.entity';
import { WorkerAssessmentResult } from './worker_assessment_result.entity';
import { WorkerOpportunity } from './worker_opportunity.entity';
import { WorkerPathway } from './worker_pathway.entity';
import { WorkerPathwayStep } from './worker_pathway_step.entity';

export const entitySchemas = [
    buildEntitySchema(Assessment),
    buildEntitySchema(AssessmentResult),
    buildEntitySchema(CareerGoal),
    buildEntitySchema(Counsellor),
    buildEntitySchema(Dependent),
    buildEntitySchema(DependentOpportunity),
    buildEntitySchema(DependentPathway),
    buildEntitySchema(DependentPathwayStep),
    buildEntitySchema(Experience),
    buildEntitySchema(NsqfQualification),
    buildEntitySchema(Qualification),
    buildEntitySchema(Skill),
    buildEntitySchema(SkillGap),
    buildEntitySchema(SkillPassport),
    buildEntitySchema(Worker),
    buildEntitySchema(WorkerAssessment),
    buildEntitySchema(WorkerAssessmentResult),
    buildEntitySchema(WorkerOpportunity),
    buildEntitySchema(WorkerPathway),
    buildEntitySchema(WorkerPathwayStep),
];
