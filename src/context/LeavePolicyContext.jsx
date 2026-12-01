import { createContext, useContext, useEffect, useState } from "react";

const LeavePolicyContext = createContext(null);

const initialPolicies = {
  annual: {
    name: "Annual Leave",
    days: 21,
    unit: "Working Days",
    qualifyingMonths: 12,
    leaveYear: "Employment Anniversary",
    enabled: true,
  },

  sick: {
    name: "Sick Leave",
    days: 12,
    unit: "Working Days",
    leaveYear: "Calendar Year",
    requiresMedicalCertificate: true,
    enabled: true,
  },

  maternity: {
    name: "Maternity Leave",
    weeks: 12,
    beforeConfinement: 6,
    afterConfinement: 6,
    minimumServiceMonths: 6,
    minimumPayPercentage: 50,
    enabled: true,
  },

  paternity: {
    name: "Paternity Leave",
    days: 0,
    enabled: false,
  },

  casual: {
    name: "Casual Leave",
    days: 0,
    enabled: false,
  },

  unpaid: {
    name: "Unpaid Leave",
    enabled: true,
    requiresApproval: true,
  },
};

export function LeavePolicyProvider({ children }) {
  const [policies, setPolicies] = useState(() => {
    try {
      const savedPolicies = localStorage.getItem("meezak-leave-policies");

      if (!savedPolicies) {
        return initialPolicies;
      }

      const parsedPolicies = JSON.parse(savedPolicies);

      return {
        ...initialPolicies,
        ...parsedPolicies,

        annual: {
          ...initialPolicies.annual,
          ...parsedPolicies.annual,
        },

        sick: {
          ...initialPolicies.sick,
          ...parsedPolicies.sick,
        },

        maternity: {
          ...initialPolicies.maternity,
          ...parsedPolicies.maternity,
        },

        paternity: {
          ...initialPolicies.paternity,
          ...parsedPolicies.paternity,
        },

        casual: {
          ...initialPolicies.casual,
          ...parsedPolicies.casual,
        },

        unpaid: {
          ...initialPolicies.unpaid,
          ...parsedPolicies.unpaid,
        },
      };
    } catch {
      return initialPolicies;
    }
  });

  useEffect(() => {
    localStorage.setItem("meezak-leave-policies", JSON.stringify(policies));
  }, [policies]);

  return (
    <LeavePolicyContext.Provider value={{ policies, setPolicies }}>
      {children}
    </LeavePolicyContext.Provider>
  );
}

export function useLeavePolicy() {
  return useContext(LeavePolicyContext);
}
