import apiClient from '@/services/api/client'
import type { DashboardOpenPortsResponse, DashboardStatsResponse } from '@/types/dashboard.types'

/**
 * Servicio para consultar las métricas y telemetría en tiempo real del SOC.
 */
export const dashboardService = {
  /**
   * Obtiene los 4 KPIs principales, telemetría de red y alertas recientes.
   * Permite filtrar las métricas por sensor_id para aislamiento multi-dispositivo
   * y por since (ISO-8601) para ciclo de vida de alertas por sesión activa (Opción C).
   */
  async getStats(sensorId?: string, since?: string): Promise<DashboardStatsResponse> {
    const params: Record<string, string> = {}
    if (sensorId) params.sensor_id = sensorId
    if (since) params.since = since
    const response = await apiClient.get<DashboardStatsResponse>('/dashboard/stats', {
      params: Object.keys(params).length > 0 ? params : undefined,
    })
    return response.data
  },

  /**
   * Obtiene el listado de puertos TCP IPv4 abiertos reportados por el sensor activo.
   */
  async getOpenPorts(sensorId?: string): Promise<DashboardOpenPortsResponse> {
    const response = await apiClient.get<DashboardOpenPortsResponse>('/dashboard/open-ports', {
      params: sensorId ? { sensor_id: sensorId } : undefined,
    })
    return response.data
  },
}

export default dashboardService
