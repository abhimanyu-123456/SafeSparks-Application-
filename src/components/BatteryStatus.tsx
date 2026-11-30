import { useBatteryMonitoring } from '@/hooks/useBatteryMonitoring';
import { Battery, BatteryCharging, BatteryWarning } from 'lucide-react';

export const BatteryStatus = () => {
  const { batteryLevel, isCharging, lowBatteryAlertSent } = useBatteryMonitoring();

  const getBatteryColor = () => {
    if (isCharging) return 'text-green-500';
    if (batteryLevel <= 5) return 'text-red-600';
    if (batteryLevel <= 15) return 'text-orange-500';
    if (batteryLevel <= 30) return 'text-yellow-500';
    return 'text-green-500';
  };

  const getBatteryIcon = () => {
    if (isCharging) return <BatteryCharging className={`h-5 w-5 ${getBatteryColor()}`} />;
    if (batteryLevel <= 15) return <BatteryWarning className={`h-5 w-5 ${getBatteryColor()}`} />;
    return <Battery className={`h-5 w-5 ${getBatteryColor()}`} />;
  };

  return (
    <div className="flex items-center gap-2">
      {getBatteryIcon()}
      <span className={`text-sm font-medium ${getBatteryColor()}`}>
        {batteryLevel}%
      </span>
      {lowBatteryAlertSent && (
        <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
          Alert Sent
        </span>
      )}
    </div>
  );
};
