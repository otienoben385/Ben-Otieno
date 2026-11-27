import { useEffect, useState, type ReactNode } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';

export const MAPS_API_KEY =
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';

export const GOOGLE_MAP_ID =
  (import.meta.env.VITE_GOOGLE_MAPS_MAP_ID as string | undefined)?.trim() ||
  'DEMO_MAP_ID';

export const SAFARI_MAPS_LIBRARIES: string[] = ['marker'];

export type MapMarkerCapabilityState = 'pending' | 'ready' | 'unavailable';

interface SafariMapsProviderProps {
  language: string;
  children: ReactNode;
}

export function SafariMapsProvider({
  language,
  children,
}: SafariMapsProviderProps) {
  if (!MAPS_API_KEY) {
    return <>{children}</>;
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={SAFARI_MAPS_LIBRARIES}
      language={language}
      region="KE"
    >
      {children}
    </APIProvider>
  );
}

export function useAdvancedMarkersCapability(
  mapId?: string
): MapMarkerCapabilityState {
  const map = useMap(mapId);
  const loadingStatus = useApiLoadingStatus();
  const [state, setState] = useState<MapMarkerCapabilityState>('pending');

  useEffect(() => {
    const handleConfigUnavailable = () => {
      setState('unavailable');
    };
    window.addEventListener(
      'gmp-map-config-unavailable',
      handleConfigUnavailable
    );
    return () => {
      window.removeEventListener(
        'gmp-map-config-unavailable',
        handleConfigUnavailable
      );
    };
  }, []);

  useEffect(() => {
    if (
      loadingStatus === APILoadingStatus.FAILED ||
      loadingStatus === APILoadingStatus.AUTH_FAILURE
    ) {
      setState('unavailable');
      return;
    }

    if (!map) return;

    const evaluateCapabilities = () => {
      const capabilities = map.getMapCapabilities?.();
      if (capabilities?.isAdvancedMarkersAvailable === true) {
        setState('ready');
        return true;
      }
      return false;
    };

    if (evaluateCapabilities()) {
      return;
    }

    const capListener = map.addListener('mapcapabilities_changed', () => {
      const capabilities = map.getMapCapabilities?.();
      if (capabilities?.isAdvancedMarkersAvailable === true) {
        setState('ready');
      } else if (capabilities?.isAdvancedMarkersAvailable === false) {
        setState('unavailable');
      }
    });

    let settleTimer: number | undefined;
    const idleListener = map.addListener('idle', () => {
      if (evaluateCapabilities()) return;
      if (settleTimer !== undefined) {
        window.clearTimeout(settleTimer);
      }
      settleTimer = window.setTimeout(() => {
        const capabilities = map.getMapCapabilities?.();
        setState(
          capabilities?.isAdvancedMarkersAvailable === true
            ? 'ready'
            : 'unavailable'
        );
      }, 1500);
    });

    return () => {
      capListener.remove();
      idleListener.remove();
      if (settleTimer !== undefined) {
        window.clearTimeout(settleTimer);
      }
    };
  }, [loadingStatus, map]);

  return state;
}
