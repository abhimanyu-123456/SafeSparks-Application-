import { useState, useEffect, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { useNativeSMS } from './useNativeSMS';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from './use-toast';

const LOW_BATTERY_THRESHOLD = 15; // 15%
const CRITICAL_BATTERY_THRESHOLD = 5; // 5%

export const useBatteryMonitoring = () => {
  const [batteryLevel, setBatteryLevel] = useState<number>(100);
  const [isCharging, setIsCharging] = useState<boolean>(false);
  const [lowBatteryAlertSent, setLowBatteryAlertSent] = useState<boolean>(false);
  const [criticalBatteryAlertSent, setCriticalBatteryAlertSent] = useState<boolean>(false);
  
  const { sendEmergencySMS } = useNativeSMS();
  const { toast } = useToast();
  const isNative = Capacitor.isNativePlatform();

  // Get battery status
  const getBatteryStatus = useCallback(async () => {
    if (!isNative) {
      // Web API fallback
      if ('getBattery' in navigator) {
        const battery: any = await (navigator as any).getBattery();
        setBatteryLevel(Math.round(battery.level * 100));
        setIsCharging(battery.charging);
        return {
          level: Math.round(battery.level * 100),
          charging: battery.charging,
        };
      }
    }
    return null;
  }, [isNative]);

  // Send low battery alert
  const sendLowBatteryAlert = useCallback(async (level: number) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get user profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', user.id)
        .single();

      // Get emergency contacts with phone numbers
      const { data: contacts } = await supabase
        .from('emergency_contacts')
        .select('phone')
        .eq('user_id', user.id)
        .not('phone', 'is', null);

      if (!contacts || contacts.length === 0) return;

      // Get current location
      if (isNative) {
        const { Geolocation } = await import('@capacitor/geolocation');
        const position = await Geolocation.getCurrentPosition();
        
        const phoneNumbers = contacts.map(c => c.phone!);
        const userName = profile?.display_name || 'User';
        
        // Send SMS to all emergency contacts
        await sendEmergencySMS(
          phoneNumbers,
          position.coords.latitude,
          position.coords.longitude,
          userName
        );

        // Also save to database
        await supabase.from('location_history').insert({
          user_id: user.id,
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          battery_level: level,
          is_low_battery_alert: true,
        });

        toast({
          title: '🔋 Low Battery Alert Sent',
          description: `Emergency contacts notified. Battery: ${level}%`,
        });
      } else {
        // Web fallback - just get location
        navigator.geolocation.getCurrentPosition(async (position) => {
          const phoneNumbers = contacts.map(c => c.phone!);
          const userName = profile?.display_name || 'User';
          
          await sendEmergencySMS(
            phoneNumbers,
            position.coords.latitude,
            position.coords.longitude,
            userName
          );
        });
      }
    } catch (error) {
      console.error('Error sending low battery alert:', error);
    }
  }, [isNative, sendEmergencySMS, toast]);

  // Monitor battery level
  useEffect(() => {
    let interval: NodeJS.Timeout;

    const monitorBattery = async () => {
      const status = await getBatteryStatus();
      if (!status) return;

      const { level, charging } = status;

      // Reset alerts when charging
      if (charging) {
        setLowBatteryAlertSent(false);
        setCriticalBatteryAlertSent(false);
        return;
      }

      // Critical battery (5%)
      if (level <= CRITICAL_BATTERY_THRESHOLD && !criticalBatteryAlertSent) {
        await sendLowBatteryAlert(level);
        setCriticalBatteryAlertSent(true);
        toast({
          title: '🚨 Critical Battery!',
          description: `Battery at ${level}%. Emergency contacts alerted!`,
          variant: 'destructive',
        });
      }
      // Low battery (15%)
      else if (level <= LOW_BATTERY_THRESHOLD && !lowBatteryAlertSent) {
        await sendLowBatteryAlert(level);
        setLowBatteryAlertSent(true);
        toast({
          title: '⚠️ Low Battery Alert',
          description: `Battery at ${level}%. Location sent to emergency contacts.`,
        });
      }
    };

    // Check battery every 2 minutes
    interval = setInterval(monitorBattery, 2 * 60 * 1000);
    
    // Initial check
    monitorBattery();

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [getBatteryStatus, sendLowBatteryAlert, lowBatteryAlertSent, criticalBatteryAlertSent, toast]);

  return {
    batteryLevel,
    isCharging,
    lowBatteryAlertSent,
    criticalBatteryAlertSent,
  };
};
