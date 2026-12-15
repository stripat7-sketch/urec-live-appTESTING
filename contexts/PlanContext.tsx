import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { planAPI, TodayPlanResponse, WorkoutPlanResponse } from "@/services/planAPI";
import { useGuestData, localSessionResponses } from "@/services/guestWorkouts";
import { useAuth } from "@/contexts/AuthContext";

interface PlanContextType {
  activePlan: WorkoutPlanResponse | null;
  todayPlan: TodayPlanResponse | null;
  hasPlanForToday: boolean;
  loading: boolean;
  refreshActivePlan: () => Promise<void>;
  refreshTodayPlan: () => Promise<void>;
}

const PlanContext = createContext<PlanContextType | undefined>(undefined);

export const PlanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isSignedIn, user } = useAuth();
  const local = useGuestData(!isSignedIn);
  const account = React.useRef(user?.username);
  account.current = user?.username;
  const [activePlan, setActivePlan] = useState<WorkoutPlanResponse | null>(null);
  const [todayPlan, setTodayPlan] = useState<TodayPlanResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshActivePlan = useCallback(async () => {
    const owner = user?.username;
    if (!owner) return;
    try {
      const plan = await planAPI.getMyPlan();
      if (account.current === owner) setActivePlan(plan);
    } catch {
      if (account.current === owner) setActivePlan(null);
    }
  }, [user?.username]);

  const refreshTodayPlan = useCallback(async () => {
    const owner = user?.username;
    if (!owner) return;
    try {
      const today = await planAPI.getTodayPlan();
      if (account.current === owner) setTodayPlan(today);
    } catch {
      if (account.current === owner) setTodayPlan(null);
    }
  }, [user?.username]);

  useEffect(() => {
    if (isSignedIn) {
      setLoading(true);
      Promise.all([refreshActivePlan(), refreshTodayPlan()]).finally(() => setLoading(false));
    } else {
      setActivePlan(null);
      setTodayPlan(null);
    }
  }, [isSignedIn, refreshActivePlan, refreshTodayPlan]);

  const localPlan = React.useMemo<WorkoutPlanResponse | null>(() => local.routine && ({
    ...local.routine.plan, id: -1, active: true, visibility: "PRIVATE", createdAt: "", updatedAt: "",
    days: local.routine.plan.days.map(day => ({
      ...day, id: day.dayOfWeek, label: day.label ?? null,
      items: day.items.map((item, index) => ({ ...item, id: index + 1, sortOrder: index })),
    })),
  }), [local.routine]);
  const localToday = React.useMemo<TodayPlanResponse | null>(() => {
    const now = new Date();
    const dayOfWeek = now.getDay() || 7;
    const day = localPlan?.days.find(item => item.dayOfWeek === dayOfWeek);
    if (!localPlan || !day) return null;
    const completed = localSessionResponses(local.sessions, null)
      .filter(session => new Date(session.endedAt ?? session.startedAt).toDateString() === now.toDateString());
    return {
      dayOfWeek, label: day.label, planName: localPlan.name, planActive: true,
      items: day.items.map(item => {
        const completedCount = completed.filter(session => session.exerciseId === item.exerciseId).length;
        return { ...item, completedCount, completed: completedCount >= item.targetCount };
      }),
    };
  }, [local.sessions, localPlan]);
  const visibleToday = isSignedIn ? todayPlan : localToday;
  const value: PlanContextType = {
    activePlan: isSignedIn ? activePlan : localPlan,
    todayPlan: visibleToday,
    hasPlanForToday: visibleToday !== null,
    loading: isSignedIn ? loading : !local.ready && !local.error,
    refreshActivePlan,
    refreshTodayPlan,
  };

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
};

export const usePlan = () => {
  const context = useContext(PlanContext);
  if (!context) {
    throw new Error("usePlan must be used within PlanProvider");
  }
  return context;
};
