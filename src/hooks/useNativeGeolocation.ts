import { useState, useEffect, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { LocalNotifications } from '@capacitor/local-notifications';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useNativeGeolocation = () => {
  const [isTracking, setIsTracking] = useState(false);
  const [watchId, setWatchId] = useState<string | null>(null);
  const { toast } = useToast();

  const isNative = Capacitor.isNativePlatform();

  // Request permissions
  const requestPermissions = async () => {
    if (!isNative) return true;

    try {
      const permission = await Geolocation.checkPermissions();
      
      if (permission.location !== 'granted') {
        const request = await Geolocation.requestPermissions();
        return request.location === 'granted';
      }
      return true;
    } catch (error) {
      console.error('Permission error:', error);
      return false;
    }
  };

  // Start background tracking
  const startBackgroundTracking = useCallback(async (userId: string, targets: any[]) => {
    const hasPermission = await requestPermissions();
    
    if (!hasPermission) {
      toast({
        title: 'Permission Denied',
        description: 'Location permission is required for tracking',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Request notification permission
      if (isNative) {
        await LocalNotifications.requestPermissions();
      }

      // Start watching position
      const id = await Geolocation.watchPosition(
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        },
        async (position, err) => {
          if (err) {
            console.error('Location error:', err);
            return;
          }

          if (position) {
            const { latitude, longitude } = position.coords;

            // Save to Supabase
            for (const target of targets) {
              await supabase.from('location_shares').upsert({
                user_id: userId,
                share_type: target.type,
                target_id: target.id,
                lat: latitude,
                lon: longitude,
                is_active: true,
                updated_at: new Date().toISOString(),
              });
            }

            // Show notification (optional)
            if (isNative) {
              await LocalNotifications.schedule({
                notifications: [{
                  title: 'Location Shared',
                  body: `Location updated at ${new Date().toLocaleTimeString()}`,
                  id: Date.now(),
                  schedule: { at: new Date(Date.now() + 1000) },
                }],
              });
            }
          }
        }
      );

      setWatchId(id);
      setIsTracking(true);

      toast({
        title: 'Tracking Started',
        description: 'Background location tracking is now active',
      });
    } catch (error) {
      console.error('Tracking error:', error);
      toast({
        title: 'Error',
        description: 'Failed to start location tracking',
        variant: 'destructive',
      });
    }
  }, [isNative, toast]);

  // Stop tracking
  const stopBackgroundTracking = useCallback(async () => {
    if (watchId) {
      await Geolocation.clearWatch({ id: watchId });
      setWatchId(null);
      setIsTracking(false);

      toast({
        title: 'Tracking Stopped',
        description: 'Background location tracking has been disabled',
      });
    }
  }, [watchId, toast]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId) {
        Geolocation.clearWatch({ id: watchId });
      }
    };
  }, [watchId]);

  return {
    isNative,
    isTracking,
    startBackgroundTracking,
    stopBackgroundTracking,
    requestPermissions,
  };
};
