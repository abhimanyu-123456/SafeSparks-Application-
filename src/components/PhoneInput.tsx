import { Input } from '@/components/ui/input';
import { formatPhoneNumber, displayPhoneNumber, getPhoneValidationError, isIndianNumber } from '@/lib/phoneUtils';
import { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  id?: string;
  showValidation?: boolean;
}

export const PhoneInput = ({ value, onChange, placeholder, id, showValidation = true }: PhoneInputProps) => {
  const [displayValue, setDisplayValue] = useState(value);
  const [touched, setTouched] = useState(false);

  const validationError = touched ? getPhoneValidationError(value) : null;
  const isValid = touched && !validationError && value.length > 0;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    setDisplayValue(input);
    
    // Auto-format and pass to parent
    const formatted = formatPhoneNumber(input);
    onChange(formatted);
  };

  const handleBlur = () => {
    setTouched(true);
    // Show pretty format on blur
    if (value) {
      setDisplayValue(displayPhoneNumber(value));
    }
  };

  const handleFocus = () => {
    // Show raw format on focus for editing
    setDisplayValue(value);
  };

  return (
    <div className="space-y-1">
      <div className="relative">
        <Input
          id={id}
          type="tel"
          value={displayValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={handleFocus}
          placeholder={placeholder || "+91 12345 67890 or 1234567890"}
          className={`pr-10 ${
            showValidation && touched
              ? validationError
                ? 'border-red-500 focus:ring-red-500'
                : isValid
                ? 'border-green-500 focus:ring-green-500'
                : ''
              : ''
          }`}
        />
        {showValidation && touched && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {validationError ? (
              <AlertCircle className="h-5 w-5 text-red-500" />
            ) : isValid ? (
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            ) : null}
          </div>
        )}
      </div>
      {showValidation && validationError && (
        <p className="text-sm text-red-500 flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          {validationError}
        </p>
      )}
      {showValidation && isValid && isIndianNumber(value) && (
        <p className="text-sm text-green-600 flex items-center gap-1">
          <CheckCircle2 className="h-3 w-3" />
          Valid Indian mobile number
        </p>
      )}
    </div>
  );
};
