import { db } from "./db";
import { activityLogs } from "../shared/schema";
import { Request } from "express";

/**
 * Log administrator activity
 */
export const logAdminActivity = async (
  clinicId: string | null,
  actionType: string,
  actionUser: string,
  entityType: string,
  entityId: string | null,
  description: string,
  req?: Request
): Promise<void> => {
  try {
    const ipAddress =
      (req?.headers["x-forwarded-for"] as string) ||
      req?.socket?.remoteAddress ||
      "unknown";
    const rawUserAgent = req?.headers["user-agent"];
    const userAgent = Array.isArray(rawUserAgent)
      ? rawUserAgent.join(", ")
      : rawUserAgent || "unknown";

    await db.insert(activityLogs).values({
      clinicId: clinicId || "global",
      actionType,
      actionUser,
      entityType,
      entityId: entityId || null,
      description,
      ipAddress: ipAddress.split(",")[0].trim(),
      userAgent,
      timestamp: new Date(),
    });

    console.log(
      `[ACTIVITY-LOG] ${actionType}: ${actionUser} on ${entityType}/${entityId}`
    );
  } catch (error) {
    console.error("[ACTIVITY-LOG] Error logging activity:", error);
    // Don't throw - logging failures shouldn't break the main operation
  }
};

/**
 * Get activity logs with filtering
 */
export const getActivityLogs = async (options?: {
  clinicId?: string;
  actionType?: string;
  entityType?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}): Promise<any[]> => {
  try {
    let query = db.select().from(activityLogs);

    const filters: any[] = [];

    if (options?.clinicId) {
      filters.push(`clinicId = '${options.clinicId}'`);
    }
    if (options?.actionType) {
      filters.push(`actionType = '${options.actionType}'`);
    }
    if (options?.entityType) {
      filters.push(`entityType = '${options.entityType}'`);
    }
    if (options?.startDate) {
      filters.push(`timestamp >= '${options.startDate.toISOString()}'`);
    }
    if (options?.endDate) {
      filters.push(`timestamp <= '${options.endDate.toISOString()}'`);
    }

    // Apply filters (this is a simplified version - use proper Drizzle filtering in production)
    let logs: any[] = await query.execute();

    // Client-side filtering for now
    if (options?.clinicId) {
      logs = logs.filter((log) => log.clinicId === options.clinicId);
    }
    if (options?.actionType) {
      logs = logs.filter((log) => log.actionType === options.actionType);
    }
    if (options?.entityType) {
      logs = logs.filter((log) => log.entityType === options.entityType);
    }
    if (options?.startDate) {
      logs = logs.filter((log) => new Date(log.timestamp) >= options.startDate!);
    }
    if (options?.endDate) {
      logs = logs.filter((log) => new Date(log.timestamp) <= options.endDate!);
    }

    // Sort by timestamp descending (most recent first)
    logs.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    // Apply pagination
    const limit = options?.limit || 100;
    const offset = options?.offset || 0;
    logs = logs.slice(offset, offset + limit);

    return logs;
  } catch (error) {
    console.error("[ACTIVITY-LOG] Error retrieving logs:", error);
    return [];
  }
};

/**
 * Get activity summary for a clinic
 */
export const getClinicActivitySummary = async (
  clinicId: string,
  days: number = 7
): Promise<{
  totalActions: number;
  actionBreakdown: { [key: string]: number };
  recentActions: any[];
}> => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const logs = await getActivityLogs({
      clinicId,
      startDate,
      limit: 1000,
    });

    const actionBreakdown: { [key: string]: number } = {};
    logs.forEach((log) => {
      actionBreakdown[log.actionType] =
        (actionBreakdown[log.actionType] || 0) + 1;
    });

    return {
      totalActions: logs.length,
      actionBreakdown,
      recentActions: logs.slice(0, 10),
    };
  } catch (error) {
    console.error(
      "[ACTIVITY-LOG] Error getting activity summary:",
      error
    );
    return {
      totalActions: 0,
      actionBreakdown: {},
      recentActions: [],
    };
  }
};

/**
 * Get platform activity summary
 */
export const getPlatformActivitySummary = async (
  days: number = 7
): Promise<{
  totalActions: number;
  actionBreakdown: { [key: string]: number };
  topClinics: { clinicId: string; actionCount: number }[];
  recentActions: any[];
}> => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const logs = await getActivityLogs({
      startDate,
      limit: 10000,
    });

    const actionBreakdown: { [key: string]: number } = {};
    const clinicActions: { [key: string]: number } = {};

    logs.forEach((log) => {
      actionBreakdown[log.actionType] =
        (actionBreakdown[log.actionType] || 0) + 1;
      if (log.clinicId) {
        clinicActions[log.clinicId] = (clinicActions[log.clinicId] || 0) + 1;
      }
    });

    const topClinics = Object.entries(clinicActions)
      .map(([clinicId, actionCount]) => ({ clinicId, actionCount }))
      .sort((a, b) => b.actionCount - a.actionCount)
      .slice(0, 5);

    return {
      totalActions: logs.length,
      actionBreakdown,
      topClinics,
      recentActions: logs.slice(0, 20),
    };
  } catch (error) {
    console.error(
      "[ACTIVITY-LOG] Error getting platform activity summary:",
      error
    );
    return {
      totalActions: 0,
      actionBreakdown: {},
      topClinics: [],
      recentActions: [],
    };
  }
};
