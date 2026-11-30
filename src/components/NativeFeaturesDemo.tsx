import { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useEnhancedAutomatedSharing } from '@/hooks/useEnhancedAutomatedSharing';
import { useNativeSMS } from '@/hooks/useNativeSMS';
import { Smartphone, MessageSquare, MapPin, Bell } from 'lucide-react';

export const NativeFeaturesDemo = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [intervalMinutes, setIntervalMinutes] = useState(10);
  const [sendSMS, setSendSMS] = useState(true);
  
  const { 
    isActive, 
    isNative, 
    lastUpdate,
    startAutomatedSharing, 
    stopAutomatedSharing 
  } = useEnhancedAutomatedSharing();
  
  const { sendLocationSMS, sendEmergencySMS } = useNativeSMS();

  const handleStartSharing = async () => {
    if (!phoneNumber) {
      alert('Please enter a phone number');
      return;
    }

    await startAutomatedSharing({
      contacts: [
        { id: '1', name: 'Emergency Contact', phone: phoneNumber }
      ],
      intervalMinutes,
      sendSMS,
      sendToDatabase: true,
    });
  };

  const handleSendTestSMS = async () => {
    if (!phoneNumber) {
      alert('Please enter a phone number');
      return;
    }

    // Get current location
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await sendLocationSMS(
          phoneNumber,
          position.coords.latitude,
          position.coords.longitude,
          'Test User'
        );
      },
      (error) => {
        console.error('Location error:', error);
        alert('Could not get location');
      }
    );
  };

  const handleEmergencySOS = async () => {
    if (!phoneNumber) {
      alert('Please enter a phone number');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await sendEmergencySMS(
          [phoneNumber],
          position.coords.latitude,
          position.coords.longitude,
          'Test User'
        );
      },
      (error) => {
        console.error('Location error:', error);
        alert('Could not get location');
      }
    );
  };

  return (
    <div className="container mx-auto p-4 space-y-4">
      {/* Platform Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="w-5 h-5" />
            Platform Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-sm">
              <strong>Platform:</strong> {isNative ? '📱 Native Mobile App' : '🌐 Web Browser'}
            </p>
            <p className="text-sm">
              <strong>SMS Available:</strong> {isNative ? '✅ Yes' : '❌ No (Web limitation)'}
            </p>
            <p className="text-sm">
              <strong>Background Tracking:</strong> {isNative ? '✅ Yes' : '⚠️ Limited'}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* SMS Test */}
      {isNative && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Test SMS Features
            </CardTitle>
            <CardDescription>
              Send test SMS messages with location
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1234567890"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>
            
            <div className="flex gap-2">
              <Button onClick={handleSendTestSMS} variant="outline">
                <MapPin className="w-4 h-4 mr-2" />
                Send Location SMS
              </Button>
              <Button onClick={handleEmergencySOS} variant="destructive">
                <Bell className="w-4 h-4 mr-2" />
                Send Emergency SOS
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Automated Sharing */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Automated Location Sharing
          </CardTitle>
          <CardDescription>
            {isActive 
              ? `Active - Last update: ${lastUpdate?.toLocaleTimeString() || 'N/A'}`
              : 'Configure and start automated sharing'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isActive && (
            <>
              <div>
                <Label htmlFor="phone2">Emergency Contact Phone</Label>
                <Input
                  id="phone2"
                  type="tel"
                  placeholder="+1234567890"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="interval">Update Interval (minutes)</Label>
                <Input
                  id="interval"
                  type="number"
                  min="1"
                  max="60"
                  value={intervalMinutes}
                  onChange={(e) => setIntervalMinutes(Number(e.target.value))}
                />
              </div>

              {isNative && (
                <div className="flex items-center justify-between">
                  <Label htmlFor="sms-toggle">Send SMS Updates</Label>
                  <Switch
                    id="sms-toggle"
                    checked={sendSMS}
                    onCheckedChange={setSendSMS}
                  />
                </div>
              )}
            </>
          )}

          <Button 
            onClick={isActive ? stopAutomatedSharing : handleStartSharing}
            variant={isActive ? 'destructive' : 'default'}
            className="w-full"
          >
            {isActive ? 'Stop Automated Sharing' : 'Start Automated Sharing'}
          </Button>

          {!isNative && (
            <p className="text-sm text-muted-foreground">
              ℹ️ SMS features are only available in the mobile app. 
              Install the app to enable SMS notifications.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Instructions */}
      {!isNative && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-900">
              📱 Want SMS Features?
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-blue-800">
            <p className="mb-2">
              To enable SMS and background location tracking, install the mobile app:
            </p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Run: <code className="bg-blue-100 px-2 py-1 rounded">npm install</code></li>
              <li>Run: <code className="bg-blue-100 px-2 py-1 rounded">npm run build</code></li>
              <li>Run: <code className="bg-blue-100 px-2 py-1 rounded">npx cap add android</code></li>
              <li>Run: <code className="bg-blue-100 px-2 py-1 rounded">npx cap open android</code></li>
              <li>Build and install on your device!</li>
            </ol>
            <p className="mt-2">
              See <strong>MOBILE_APP_SETUP_GUIDE.md</strong> for complete instructions.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
