import React, { useState } from 'react'
import { IAMTab } from './components/IAMTab'
import { NotificationsTab } from './components/NotificationsTab'
import { webhookUrlSchema, telegramChatIdsSchema } from '@/schemas/settings.schema'
import styles from './SettingsView.module.css'

export const SettingsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'IAM' | 'NOTIFICACIONES'>('IAM')

  // Control 1: validación Zod centralizada antes de enviar cualquier ajuste.
  const validateWebhook = (value: string): string | null => {
    const result = webhookUrlSchema.safeParse(value)
    return result.success ? null : (result.error.issues[0]?.message ?? 'URL inválida')
  }

  const validateChatIds = (value: string): string | null => {
    const result = telegramChatIdsSchema.safeParse(value)
    return result.success ? null : (result.error.issues[0]?.message ?? 'Chat IDs inválidos')
  }

  return (
    <div className={styles.settingsContainer}>
      {/* Top Header */}
      <div className={styles.topBar}>
        <div>
          <h1 className={styles.viewTitle}>Settings</h1>
          <p className={styles.viewSubtitle}>
            Configuración del SOC: Usuarios, permisos e integraciones externas
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabNavigation}>
        <button
          onClick={() => setActiveTab('IAM')}
          className={`${styles.tabButton} ${
            activeTab === 'IAM' ? styles.tabButtonActive : ''
          }`}
        >
          IAM: Gestión de usuarios
        </button>
        <button
          onClick={() => setActiveTab('NOTIFICACIONES')}
          className={`${styles.tabButton} ${
            activeTab === 'NOTIFICACIONES' ? styles.tabButtonActive : ''
          }`}
        >
          Notificaciones
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === 'IAM' ? (
        <IAMTab />
      ) : (
        <NotificationsTab
          validateWebhook={validateWebhook}
          validateChatIds={validateChatIds}
        />
      )}
    </div>
  )
}

export default SettingsView
