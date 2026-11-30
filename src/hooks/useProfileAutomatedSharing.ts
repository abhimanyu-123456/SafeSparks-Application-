import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useEnhancedAutomatedSharing } from './useEnhancedAutomatedSharing';
import { useToast } from './use-toast';

interface EmergencyContact {
  id: string;
  name: string;
  phone: string | null;
}

export const useProfileAutomatedSharing = () => {
  const [autoLocationEnabled, setAutoLocationEnabled] = useState(false);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const { toast } = useToast();
  const { 
    startAutomatedSharing, 
    stopAutomatedSharing, 
    isActive 
  } = useEnhancedAutomatedSharing();

  // Fetch emergency contacts
  const fetchContacts = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('emergency_contacts')
        .select('id, name, phone')
        .eq('user_id', user.id)
        .not('phone', 'is', null); // Only contacts with phone numbers

      if (error) throw error;
      setEmergencyContacts(data || []);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  // Toggle automated location sharing with SMS
  const toggleAutoLocationSharing = async (enabled: boolean) => {
    if (enabled) {
      // Check if there are emergency contacts with phone numbers
      if (emergencyContacts.length === 0) {
        toast({
          title: 'No Emergency Contacts',
          description: 'Please add emergency contacts with phone numbers first.',
          variant: 'destructive',
        });
        return false;
      }

      // Start automated sharing
      await startAutomatedSharing({
        contacts: emergencyContacts.map(c => ({
          id: c.id,
          name: c.name,
          phone: c.phone!,
        })),
        intervalMinutes: 10, // Every 10 minutes
        sendSMS: true,       // Send SMS to contacts
        sendToDatabase: true, // Also save to database
      });

      setAutoLocationEnabled(true);
      return true;
    } else {
      // Stop automated sharing
      await stopAutomatedSharing();
      setAutoLocationEnabled(false);
      return true;
    }
  };

  return {
    autoLocationEnabled: isActive,
    emergencyContacts,
    toggleAutoLocationSharing,
    refreshContacts: fetchContacts,
  };
};
