export const initialSettings = {
  company: {
    companyName: "ABC Technologies",
    email: "hr@abctech.com",
    phone: "+91 9876543210",
    address: "New Delhi, India",
  },

  workingHours: {
    officeStart: "09:00",
    officeEnd: "18:00",
    breakDuration: 60,
    workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  },

  attendance: {
    gracePeriod: 15,
    lateAfter: "09:15",
    halfDayAfter: "13:00",
    allowManualAttendance: true,
    officeLatitude: "",
    officeLongitude: "",
    locationRadiusMeters: 200,
  },

  leave: {
    casualLeave: 12,
    sickLeave: 10,
    earnedLeave: 15,
    allowCarryForward: true,
  },

  payroll: {
    salaryCycle: "Monthly",
    paymentDate: 5,
    currency: "INR",
  },
};
