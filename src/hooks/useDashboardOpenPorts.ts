import { useQuery } from '@tanstack/react-query'
import { dashboardService } from '@/services/dashboard/dashboard.service'
import { getActiveSensorId } from '@/utils/sensorId'
import type { DashboardOpenPortsResponse } from '@/types/dashboard.types'

/**
 * Hook para consultar el listado detallado de puertos TCP IPv4 en escucha
 * únicamente cuando el modal de inspección está abierto.
 */
export function useDashboardOpenPorts(enabled: boolean, customSensorId?: string) {
  const sensorId = customSensorId || getActiveSensorId() || undefined

  return useQuery<DashboardOpenPortsResponse>({
    queryKey: ['dashboard-open-ports', sensorId],
    queryFn: () => dashboardService.getOpenPorts(sensorId),
    enabled,
    refetchInterval: enabled ? 10000 : false,
    staleTime: 5000,
  })
}

export default useDashboardOpenPorts
