import { Capacitor } from '@capacitor/core';
import { useToast } from '@/hooks/use-toast';
import { formatPhoneNumber } from '@/lib/phoneUtils';

// Register custom SMS plugin
const SMSPlugin = Capacitor.registerPlugin('SMSPlugin');

export const useNativeSMS = () => {
  const { toast } = useToast();
  const isNative = Capacitor.isNativePlatform();

  // Check SMS permissions
  const checkPermissions = async () => {
    if (!isNative) return false;
    
    try {
      const result = await SMSPlugin.checkPermissions();
      return result.sms === 'granted';
    } catch (error) {
      console.error('Permission check error:', error);
      return false;
    }
  };

  // Request SMS permissions
  const requestPermissions = async () => {
    if (!isNative) return false;
    
    try {
      const result = await SMSPlugin.requestPermissions();
      return result.sms === 'granted';
    } catch (error) {
      console.error('Permission request error:', error);
      return false;
    }
  };

  // Send SMS with location
  const sendLocationSMS = async (
    phoneNumber: string,
    latitude: number,
    longitude: number,
    userName: string = 'User'
  ) => {
    if (!isNative) {
      toast({
        title: 'Not Available',
        description: 'SMS is only available in the mobile app',
        variant: 'destructive',
      });
      return false;
    }

    try {
      // Check and request permission if needed
      const hasPermission = await checkPermissions();
      if (!hasPermission) {
        const granted = await requestPermissions();
        if (!granted) {
          toast({
            title: 'Permission Denied',
            description: 'SMS permission is required to send messages',
            variant: 'destructive',
          });
          return false;
        }
      }

      const locationLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
      const message = `📍 ${userName} is sharing their location with you:\n${locationLink}\n\nSent from SafeSparks Guardian`;

      // Auto-format phone number
      const formattedPhone = formatPhoneNumber(phoneNumber);

      await SMSPlugin.sendSMS({
        phoneNumber: formattedPhone,
        message: message,
      });

      toast({
        title: 'SMS Sent',
        description: `Location sent to ${phoneNumber}`,
      });

      return true;
    } catch (error) {
      console.error('SMS error:', error);
      toast({
        title: 'SMS Failed',
        description: 'Could not send SMS. Please try again.',
        variant: 'destructive',
      });
      return false;
    }
  };

  // Send emergency SOS SMS
  const sendEmergencySMS = async (
    phoneNumbers: string[],
    latitude: number,
    longitude: number,
    userName: string = 'User'
  ) => {
    if (!isNative) {
      toast({
        title: 'Not Available',
        description: 'SMS is only available in the mobile app',
        variant: 'destructive',
      });
      return false;
    }

    try {
      // Check and request permission if needed
      const hasPermission = await checkPermissions();
      if (!hasPermission) {
        const granted = await requestPermissions();
        if (!granted) {
          toast({
            title: 'Permission Denied',
            description: 'SMS permission is required',
            variant: 'destructive',
          });
          return false;
        }
      }

      const locationLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
      const message = `🚨 EMERGENCY ALERT 🚨\n\n${userName} needs help!\n\nLocation: ${locationLink}\n\nThis is an automated emergency message from SafeSparks Guardian.`;

      for (const number of phoneNumbers) {
        // Auto-format each phone number
        const formattedPhone = formatPhoneNumber(number);
        await SMSPlugin.sendSMS({
          phoneNumber: formattedPhone,
          message: message,
        });
      }

      toast({
        title: 'Emergency SMS Sent',
        description: `Alert sent to ${phoneNumbers.length} contact(s)`,
      });

      return true;
    } catch (error) {
      console.error('Emergency SMS error:', error);
      toast({
        title: 'Emergency SMS Failed',
        description: 'Could not send emergency alerts',
        variant: 'destructive',
      });
      return false;
    }
  };

  // Send automated location update SMS
  const sendAutomatedLocationSMS = async (
    phoneNumbers: string[],
    latitude: number,
    longitude: number,
    userName: string = 'User'
  ) => {
    if (!isNative) return false;

    try {
      const hasPermission = await checkPermissions();
      if (!hasPermission) return false;

      const locationLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
      const message = `📍 Location Update from ${userName}\n\n${locationLink}\n\nUpdated: ${new Date().toLocaleString()}\n\nSafeSparks Guardian - Automated Update`;

      for (const number of phoneNumbers) {
        // Auto-format each phone number
        const formattedPhone = formatPhoneNumber(number);
        await SMSPlugin.sendSMS({
          phoneNumber: formattedPhone,
          message: message,
        });
      }

      return true;
    } catch (error) {
      console.error('Automated SMS error:', error);
      return false;
    }
  };

  return {
    isNative,
    checkPermissions,
    requestPermissions,
    sendLocationSMS,
    sendEmergencySMS,
    sendAutomatedLocationSMS,
  };
};
