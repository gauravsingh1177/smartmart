export const STAFF_ROLES = ["admin", "super_admin", "store_admin", "manager"];

export const ADMIN_ROLES = ["admin", "super_admin", "store_admin"];

export const SUPER_ADMIN_ROLES = ["super_admin", "admin"];

export function isStaffRole(role) {
  return STAFF_ROLES.includes(role);
}

export function isAdminRole(role) {
  return ADMIN_ROLES.includes(role);
}

export function isSuperAdminRole(role) {
  return SUPER_ADMIN_ROLES.includes(role);
}

export function roleLabel(role) {
  const map = {
    super_admin: "Super Admin",
    store_admin: "Store Admin",
    admin: "Store Admin",
    manager: "Manager",
    user: "Customer",
  };
  return map[role] || role;
}

export const PERMISSIONS = {
  super_admin: ["*"],
  admin: ["products", "orders", "inventory", "analytics", "users", "campaigns"],
  store_admin: ["products", "orders", "inventory", "analytics", "campaigns"],
  manager: ["orders", "inventory", "analytics"],
  user: [],
};

export function hasPermission(role, permission) {
  const grants = PERMISSIONS[role] || [];
  return grants.includes("*") || grants.includes(permission);
}
