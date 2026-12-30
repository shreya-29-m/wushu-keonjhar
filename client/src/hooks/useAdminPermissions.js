import { useCallback, useEffect, useRef, useState } from 'react';
import { getAdminPermissions } from '../services/adminService';

const DEFAULT_HIERARCHY = {
  associationAdminRoleId: 'role-association-admin',
  isPlatformAdmin: false,
};

function normalizeCatalog(data) {
  return {
    assignablePermissions: Array.isArray(data?.assignablePermissions) ? data.assignablePermissions : [],
    grantablePermissions: Array.isArray(data?.grantablePermissions) ? data.grantablePermissions : [],
    categories: Array.isArray(data?.categories) ? data.categories : [],
    hierarchy: data?.hierarchy || DEFAULT_HIERARCHY,
    fieldLimits: data?.fieldLimits && typeof data.fieldLimits === 'object' ? data.fieldLimits : {},
  };
}

function buildUserKey(user) {
  if (!user) return '';
  const perms = Array.isArray(user.permissions) ? user.permissions.join(',') : '';
  return `${user.id || ''}:${user.role || ''}:${user.roleId || ''}:${perms}`;
}

export default function useAdminPermissions(initialCatalog = null, user = null) {
  const userKey = buildUserKey(user);
  const [state, setState] = useState(() => ({
    catalog: initialCatalog ? normalizeCatalog(initialCatalog) : null,
    catalogKey: userKey,
    loading: !initialCatalog,
    error: '',
  }));
  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);

  const applySuccess = useCallback((requestId, targetKey, data) => {
    if (!mountedRef.current || requestId !== requestIdRef.current) return;
    setState({ catalog: normalizeCatalog(data), catalogKey: targetKey, loading: false, error: '' });
  }, []);

  const applyError = useCallback((requestId, targetKey, err) => {
    if (!mountedRef.current || requestId !== requestIdRef.current) return;
    setState({
      catalog: null,
      catalogKey: targetKey,
      loading: false,
      error: err instanceof Error ? err.message : 'Unable to load permission catalog.',
    });
  }, []);

  const retry = useCallback(async () => {
    if (initialCatalog) return;
    const requestId = ++requestIdRef.current;
    setState({ catalog: null, catalogKey: userKey, loading: true, error: '' });
    try {
      const data = await getAdminPermissions();
      applySuccess(requestId, userKey, data);
    } catch (err) {
      applyError(requestId, userKey, err);
    }
  }, [initialCatalog, userKey, applySuccess, applyError]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, []);

  useEffect(() => {
    if (initialCatalog) return undefined;
    const requestId = ++requestIdRef.current;
    getAdminPermissions()
      .then((data) => applySuccess(requestId, userKey, data))
      .catch((err) => applyError(requestId, userKey, err));
    return undefined;
  }, [initialCatalog, userKey, applySuccess, applyError]);

  if (initialCatalog) {
    return { ...normalizeCatalog(initialCatalog), loading: false, error: '', retry };
  }

  const isStaleUser = state.catalogKey !== userKey;
  const isLoading = isStaleUser || state.loading;
  const isFailed = !isLoading && Boolean(state.error);
  const resolved = !isLoading && !isFailed && state.catalog ? state.catalog : normalizeCatalog(null);

  return {
    ...resolved,
    loading: isLoading,
    error: isStaleUser ? '' : state.error,
    retry,
  };
}
