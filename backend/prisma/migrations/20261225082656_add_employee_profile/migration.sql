-- CreateTable
CREATE TABLE "employee_profiles" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "phone" VARCHAR(20),
    "address" TEXT,
    "date_of_birth" DATE,

    CONSTRAINT "employee_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "employee_profiles_employee_id_key" ON "employee_profiles"("employee_id");

-- AddForeignKey
ALTER TABLE "employee_profiles" ADD CONSTRAINT "employee_profiles_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
