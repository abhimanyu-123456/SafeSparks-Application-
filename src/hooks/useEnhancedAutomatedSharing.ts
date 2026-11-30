import { useState, useEffect, useCallback, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { useNativeGeolocation } from './useNativeGeolocation';
import { useNativeSMS } from './useNativeSMS';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Contact {
  id: string;
  name: string;
  phone: string;
}

interface ShareConfig {
  contacts: Contact[];
  intervalMinutes: number;
  sendSMS: boolean;
  sendToDatabase: boolean;
}

export const useEnhancedAutomatedSharing = () => {
  const [isActive, setIsActive] = useState(false);
  const [config, setConfig] = useState<ShareConfig | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const { toast } = useToast();
  const { isNative, startBackgroundTracking, stopBackgroundTracking } = useNativeGeolocation();
  const { sendAutomatedLocationSMS } = useNativeSMS();

  // Get current location and share
  const shareCurrentLocation = useCallback(async () => {
    if (!config) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get current position
      let position;
      if (isNative) {
        const { Geolocation } = await import('@capacitor/geolocation');
        position = await Geolocation.getCurrentPosition();
      } else {
        position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 15000,
          });
        });
      }

      const { latitude, longitude } = position.coords;

      // Save to database if enabled
      if (config.sendToDatabase) {
        await supabase.from('location_history').insert({
          user_id: user.id,
          lat: latitude,
          lon: longitude,
        });

        for (const contact of config.contacts) {
          await supabase.from('location_shares').upsert({
            user_id: user.id,
            share_type: 'contact',
            target_id: contact.id,
            lat: latitude,
            lon: longitude,
            is_active: true,
            updated_at: new Date().toISOString(),
          });
        }
      }

      // Send SMS if enabled and on native platform
      if (config.sendSMS && isNative) {
        const phoneNumbers = config.contacts.map(c => c.phone);
        const { data: profile } = await supabase
          .from('profiles')
          .select('display_name')
          .eq('id', user.id)
          .single();

        await sendAutomatedLocationSMS(
          phoneNumbers,
          latitude,
          longitude,
          profile?.display_name || 'User'
        );
      }

      setLastUpdate(new Date());

      toast({
        title: 'Location Shared',
        description: `Shared with ${config.contacts.length} contact(s)`,
      });
    } catch (error) {
      console.error('Share location error:', error);
      toast({
        title: 'Share Failed',
        description: 'Could not share location. Will retry.',
        variant: 'destructive',
      });
    }
  }, [config, isNative, sendAutomatedLocationSMS, toast]);

  // Start automated sharing
  const startAutomatedSharing = useCallback(async (shareConfig: ShareConfig) => {
    setConfig(shareConfig);
    setIsActive(true);

    // Share immediately
    await shareCurrentLocation();

    // Set up interval for periodic sharing
    const intervalMs = shareConfig.intervalMinutes * 60 * 1000;
    intervalRef.current = setInterval(shareCurrentLocation, intervalMs);

    // If native, also start background tracking
    if (isNative) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const targets = shareConfig.contacts.map(c => ({
          id: c.id,
          name: c.name,
          type: 'contact' as const,
        }));
        await startBackgroundTracking(user.id, targets);
      }
    }

    toast({
      title: 'Automated Sharing Started',
      description: `Location will be shared every ${shareConfig.intervalMinutes} minutes`,
    });
  }, [isNative, shareCurrentLocation, startBackgroundTracking, toast]);

  // Stop automated sharing
  const stopAutomatedSharing = useCallback(async () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (isNative) {
      await stopBackgroundTracking();
    }

    // Mark shares as inactive
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('location_shares')
          .update({ is_active: false })
          .eq('user_id', user.id);
      }
    } catch (error) {
      console.error('Error stopping shares:', error);
    }

    setIsActive(false);
    setConfig(null);

    toast({
      title: 'Automated Sharing Stopped',
      description: 'Location sharing has been disabled',
    });
  }, [isNative, stopBackgroundTracking, toast]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    isActive,
    isNative,
    config,
    lastUpdate,
    startAutomatedSharing,
    stopAutomatedSharing,
    shareCurrentLocation,
  };
};
