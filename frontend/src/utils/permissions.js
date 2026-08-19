/**
 * Centralized RBAC Permission Functions for Nirman Drishti
 * Role values: ADMIN, OFFICER, INSPECTOR, CONTRACTOR, PUBLIC
 */

export const ROLES = {
  ADMIN: 'ADMIN',
  OFFICER: 'OFFICER',
  INSPECTOR: 'INSPECTOR',
  CONTRACTOR: 'CONTRACTOR',
  PUBLIC: 'PUBLIC',
};

export function canViewDashboard(role) {
  return [ROLES.ADMIN, ROLES.OFFICER, ROLES.INSPECTOR, ROLES.CONTRACTOR].includes(role);
}

export function canViewProjects(role) {
  return [ROLES.ADMIN, ROLES.OFFICER, ROLES.INSPECTOR, ROLES.CONTRACTOR].includes(role);
}

export function canEditProject(role) {
  return [ROLES.ADMIN, ROLES.OFFICER].includes(role);
}

export function canViewFullProjectDetails(role) {
  return [ROLES.ADMIN, ROLES.OFFICER, ROLES.INSPECTOR].includes(role);
}

export function canViewBudget(role) {
  return [ROLES.ADMIN, ROLES.OFFICER].includes(role);
}

export function canManageUsers(role) {
  return [ROLES.ADMIN].includes(role);
}

export function canSubmitFieldUpdate(role) {
  return [ROLES.ADMIN, ROLES.OFFICER, ROLES.INSPECTOR].includes(role);
}

export function canRunSimulation(role) {
  return [ROLES.ADMIN].includes(role);
}

export function canViewInternalAnalytics(role) {
  return [ROLES.ADMIN, ROLES.OFFICER].includes(role);
}

export function canViewContractors(role) {
  return [ROLES.ADMIN, ROLES.OFFICER].includes(role);
}

export function canViewAIAssistant(role) {
  return [ROLES.ADMIN, ROLES.OFFICER].includes(role);
}

export function canViewAlerts(role) {
  return [ROLES.ADMIN, ROLES.OFFICER, ROLES.INSPECTOR].includes(role);
}

export function canViewMap(role) {
  return [ROLES.ADMIN, ROLES.OFFICER, ROLES.INSPECTOR, ROLES.CONTRACTOR].includes(role);
}

export function canAccessAdminPanel(role) {
  return [ROLES.ADMIN].includes(role);
}

/**
 * Get the list of nav items allowed for a role
 */
export function getAllowedNavItems(role) {
  const all = [
    { id: 'dashboard', requiresFn: canViewDashboard },
    { id: 'map', requiresFn: canViewMap },
    { id: 'projects', requiresFn: canViewProjects },
    { id: 'simulation', requiresFn: canRunSimulation },
    { id: 'field-update', requiresFn: canSubmitFieldUpdate },
    { id: 'alerts', requiresFn: canViewAlerts },
    { id: 'contractors', requiresFn: canViewContractors },
    { id: 'ai-assistant', requiresFn: canViewAIAssistant },
  ];
  return all.filter(item => item.requiresFn(role)).map(item => item.id);
}

/**
 * Get the default landing page for a role
 */
export function getDefaultPage(role) {
  switch (role) {
    case ROLES.INSPECTOR:
      return 'field-update';
    case ROLES.CONTRACTOR:
      return 'projects';
    case ROLES.OFFICER:
      return 'dashboard';
    case ROLES.ADMIN:
    default:
      return 'dashboard';
  }
}
