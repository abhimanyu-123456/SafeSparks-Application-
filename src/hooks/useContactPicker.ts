import { useState } from "react";
import { toast } from "@/hooks/use-toast";

interface Contact {
  name: string;
  phone: string;
}

declare global {
  interface Navigator {
    contacts?: {
      select: (
        properties: string[],
        options?: { multiple?: boolean }
      ) => Promise<Array<{ name?: string[]; tel?: string[] }>>;
    };
  }
  interface ContactsManager {
    select: (
      properties: string[],
      options?: { multiple?: boolean }
    ) => Promise<Array<{ name?: string[]; tel?: string[] }>>;
  }
}

export const useContactPicker = () => {
  const [loading, setLoading] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  const isContactPickerSupported = () => {
    return "contacts" in navigator && "ContactsManager" in window;
  };

  const pickContact = async (): Promise<Contact | null> => {
    setLoading(true);

    try {
      // Check if Contact Picker API is supported (Chrome on Android mainly)
      if (isContactPickerSupported() && navigator.contacts) {
        const contacts = await navigator.contacts.select(["name", "tel"], {
          multiple: false,
        });

        if (contacts && contacts.length > 0) {
          const contact = contacts[0];
          const result: Contact = {
            name: contact.name?.[0] || "Unknown",
            phone: contact.tel?.[0] || "",
          };
          setSelectedContact(result);
          toast({
            title: "Contact Selected",
            description: `${result.name} - ${result.phone}`,
          });
          return result;
        }
        return null;
      }

      // Fallback for browsers that don't support Contact Picker API
      toast({
        title: "Contact Picker Not Supported",
        description: "Your browser doesn't support contact access. Please add contacts manually in your profile settings.",
        variant: "destructive",
      });
      return null;
    } catch (err) {
      console.error("Contact picker error:", err);
      toast({
        title: "Error",
        description: "Failed to access contacts. Please try again.",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { pickContact, loading, selectedContact, isContactPickerSupported };
};
