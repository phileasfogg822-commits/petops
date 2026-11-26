import { sql } from "drizzle-orm";

/**
 * Fetch aggregated metrics across all clinics
 */
export const getPlatformDashboardMetrics = async (
  petOpsDb: any,
  clinicDatabases: Map<string, any>
) => {
  try {
    // Get all clinic info from PetOps
    const clinicsData = await petOpsDb
      .select()
      .from(sql`clinics`)
      .execute();

    let totalPatients = 0;
    let totalAppointments = 0;
    let totalVaccinations = 0;
    let totalDewormings = 0;
    let totalBills = 0;
    let totalRevenue = 0;
    let activeClinics = 0;
    let recentLogins: any[] = [];

    // Iterate through each clinic database and aggregate metrics
    for (const clinic of clinicsData) {
      const clinicDb = clinicDatabases.get(clinic.id);
      if (!clinicDb) continue;

      activeClinics++;

      try {
        // Count patients
        const patientCount = await clinicDb
          .select({ count: sql`count(*)` })
          .from(sql`patients`)
          .execute();
        totalPatients += parseInt(patientCount[0]?.count || 0);

        // Count appointments
        const appointmentCount = await clinicDb
          .select({ count: sql`count(*)` })
          .from(sql`appointments`)
          .execute();
        totalAppointments += parseInt(appointmentCount[0]?.count || 0);

        // Count vaccinations
        const vaccinationCount = await clinicDb
          .select({ count: sql`count(*)` })
          .from(sql`vaccinations`)
          .execute();
        totalVaccinations += parseInt(vaccinationCount[0]?.count || 0);

        // Count dewormings
        const dewormingCount = await clinicDb
          .select({ count: sql`count(*)` })
          .from(sql`dewormings`)
          .execute();
        totalDewormings += parseInt(dewormingCount[0]?.count || 0);

        // Count and sum bills
        const billsData = await clinicDb
          .select({
            count: sql`count(*)`,
            totalAmount: sql`coalesce(sum(total), 0)`,
          })
          .from(sql`bills`)
          .where(sql`status != 'cancelled'`)
          .execute();
        totalBills += parseInt(billsData[0]?.count || 0);
        totalRevenue += parseFloat(billsData[0]?.totalAmount || 0);
      } catch (error) {
        console.error(`Failed to get metrics for clinic ${clinic.id}:`, error);
      }
    }

    return {
      totalClinics: clinicsData.length,
      activeClinics,
      totalPatients,
      totalAppointments,
      totalVaccinations,
      totalDewormings,
      totalBills,
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Failed to fetch platform metrics:", error);
    throw error;
  }
};

/**
 * Fetch metrics for a specific clinic
 */
export const getClinicMetrics = async (clinicDb: any, clinicId: string) => {
  try {
    const patientCount = await clinicDb
      .select({ count: sql`count(*)` })
      .from(sql`patients`)
      .execute();
    const appointmentCount = await clinicDb
      .select({ count: sql`count(*)` })
      .from(sql`appointments`)
      .execute();
    const vaccinationCount = await clinicDb
      .select({ count: sql`count(*)` })
      .from(sql`vaccinations`)
      .execute();
    const dewormingCount = await clinicDb
      .select({ count: sql`count(*)` })
      .from(sql`dewormings`)
      .execute();
    const billsData = await clinicDb
      .select({
        count: sql`count(*)`,
        totalAmount: sql`coalesce(sum(total), 0)`,
      })
      .from(sql`bills`)
      .where(sql`status != 'cancelled'`)
      .execute();

    return {
      clinicId,
      totalPatients: parseInt(patientCount[0]?.count || 0),
      totalAppointments: parseInt(appointmentCount[0]?.count || 0),
      totalVaccinations: parseInt(vaccinationCount[0]?.count || 0),
      totalDewormings: parseInt(dewormingCount[0]?.count || 0),
      totalBills: parseInt(billsData[0]?.count || 0),
      totalRevenue: parseFloat((billsData[0]?.totalAmount || 0).toFixed(2)),
    };
  } catch (error) {
    console.error(`Failed to get metrics for clinic ${clinicId}:`, error);
    throw error;
  }
};

/**
 * Get all clinics with basic metrics (for admin clinic list)
 */
export const getAllClinicsWithMetrics = async (
  petOpsDb: any,
  clinicDatabases: Map<string, any>
) => {
  try {
    const clinicsData = await petOpsDb
      .select()
      .from(sql`clinics`)
      .execute();

    const clinicsWithMetrics = await Promise.all(
      clinicsData.map(async (clinic: any) => {
        const clinicDb = clinicDatabases.get(clinic.id);
        let metrics = {
          totalPatients: 0,
          totalAppointments: 0,
          totalVaccinations: 0,
          totalBills: 0,
          totalRevenue: 0,
        };

        if (clinicDb) {
          try {
            metrics = await getClinicMetrics(clinicDb, clinic.id);
          } catch (error) {
            console.error(
              `Failed to get metrics for clinic ${clinic.id}:`,
              error
            );
          }
        }

        return {
          id: clinic.id,
          name: clinic.name,
          username: clinic.username,
          isActive: clinic.isActive,
          createdAt: clinic.createdAt,
          lastLoginAt: clinic.lastLoginAt,
          ...metrics,
        };
      })
    );

    return clinicsWithMetrics;
  } catch (error) {
    console.error("Failed to fetch clinics with metrics:", error);
    throw error;
  }
};
