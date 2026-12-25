-- AlterTable
ALTER TABLE "employee_profiles" ADD COLUMN     "blood_group" VARCHAR(3),
ADD COLUMN     "emergency_contact_name" VARCHAR(100),
ADD COLUMN     "emergency_contact_phone" VARCHAR(20),
ADD COLUMN     "emergency_contact_relation" VARCHAR(50);

-- AlterTable
ALTER TABLE "employees" ADD COLUMN     "designation" VARCHAR(100),
ADD COLUMN     "joining_date" DATE,
ADD COLUMN     "salary" DECIMAL(12,2),
ADD COLUMN     "status" VARCHAR(20) NOT NULL DEFAULT 'Active';
