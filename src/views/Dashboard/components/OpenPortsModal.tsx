import React, { useEffect } from 'react'
import { X, RefreshCw, Info, AlertTriangle, Network } from 'lucide-react'
import { useDashboardOpenPorts } from '@/hooks/useDashboardOpenPorts'

interface OpenPortsModalProps {
  isOpen: boolean
  onClose: () => void
  sensorId?: string
}

const riskBadgeStyles: Record<string, string> = {
  HIGH: 'bg-rose-950/60 text-rose-400 border-rose-500/40',
  MEDIUM: 'bg-amber-950/60 text-amber-400 border-amber-500/40',
  LOW: 'bg-emerald-950/60 text-emerald-400 border-emerald-500/40',
}

export const OpenPortsModal: React.FC<OpenPortsModalProps> = ({ isOpen, onClose, sensorId }) => {
  const { data, isLoading, isError, refetch, isFetching } = useDashboardOpenPorts(isOpen, sensorId)

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="open-ports-modal-title"
    >
      <div
        className="w-full max-w-3xl bg-[#0c101d] border border-[#1e293b] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="px-6 py-4 border-b border-[#1e293b] flex items-center justify-between bg-[#0f172a]/70">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
              <Network className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 id="open-ports-modal-title" className="text-base font-bold text-slate-100">
                Puertos Abiertos en Escucha
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Sensor: {data?.sensorId || sensorId || 'default-host'}
                {data ? ` · Total reportado: ${data.totalOpenPorts}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              title="Actualizar listado"
              className="p-2 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800/70 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin text-emerald-400' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ventana"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Nota informativa fija arriba de la lista */}
        <div className="mx-6 mt-4 px-4 py-2.5 rounded-lg bg-sky-950/40 border border-sky-500/30 flex items-center gap-2.5 text-xs text-sky-200">
          <Info className="w-4 h-4 text-sky-400 shrink-0" />
          <span>
            Nota: En esta lista únicamente se muestran los procesos/puertos en escucha <strong>TCP IPv4</strong>.
          </span>
        </div>

        {/* Contenido */}
        <div className="p-6 overflow-y-auto flex-1">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-3">
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-400" />
              <span className="text-xs font-mono">Consultando puertos activos del sensor...</span>
            </div>
          ) : isError || !data ? (
            <div className="py-10 flex flex-col items-center justify-center text-center gap-2">
              <AlertTriangle className="w-8 h-8 text-amber-400" />
              <p className="text-sm font-medium text-slate-200">
                No se pudo obtener el listado de puertos abiertos.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-2 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                Reintentar
              </button>
            </div>
          ) : !data.listAvailable ? (
            <div className="py-10 px-4 text-center bg-[#0f172a]/50 border border-[#1e293b] rounded-xl">
              <p className="text-sm text-slate-300">
                {data.notice || 'El listado detallado no está disponible en este momento.'}
              </p>
            </div>
          ) : data.ports.length === 0 ? (
            <div className="py-10 px-4 text-center bg-[#0f172a]/50 border border-[#1e293b] rounded-xl">
              <p className="text-sm text-slate-300">
                No se detectaron puertos TCP IPv4 en estado de escucha (LISTENING).
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#1e293b] rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0f172a] border-b border-[#1e293b] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-3 px-4">Puerto</th>
                    <th className="py-3 px-4">Dirección Local</th>
                    <th className="py-3 px-4">Protocolo</th>
                    <th className="py-3 px-4">Servicio</th>
                    <th className="py-3 px-4 text-right">Riesgo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e293b]/70 text-xs">
                  {data.ports.map((entry) => {
                    const riskClass = riskBadgeStyles[entry.riskLevel] || riskBadgeStyles.LOW
                    return (
                      <tr
                        key={`${entry.port}-${entry.address}`}
                        className="hover:bg-[#111c33]/60 transition-colors"
                      >
                        <td className="py-2.5 px-4 font-mono font-bold text-slate-100">{entry.port}</td>
                        <td className="py-2.5 px-4 font-mono text-slate-300">{entry.address}</td>
                        <td className="py-2.5 px-4 font-mono text-slate-400">{entry.protocol}</td>
                        <td className="py-2.5 px-4 text-slate-200">{entry.service}</td>
                        <td className="py-2.5 px-4 text-right">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${riskClass}`}
                          >
                            {entry.riskLevel}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
