/**
 * Utility functions for handling clinic working hours and appointment scheduling
 */

// Parse clinic working hours string like "Mon-Fri 8:00 AM - 6:00 PM"
export const parseWorkingHours = (workingHours?: string): { start: string; end: string } | null => {
  if (!workingHours) return null;
  
  try {
    // Format: "Mon-Fri 8:00 AM - 6:00 PM" or similar
    const timePattern = /(\d{1,2}):(\d{2})\s*(AM|PM)\s*-\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i;
    const match = workingHours.match(timePattern);
    
    if (!match) return null;
    
    const startHour = parseInt(match[1]);
    const startMin = parseInt(match[2]);
    const startPeriod = match[3].toUpperCase();
    
    const endHour = parseInt(match[4]);
    const endMin = parseInt(match[5]);
    const endPeriod = match[6].toUpperCase();
    
    // Convert to 24-hour format
    const start24Hour = convertTo24Hour(startHour, startPeriod);
    const end24Hour = convertTo24Hour(endHour, endPeriod);
    
    return {
      start: `${start24Hour.toString().padStart(2, '0')}:${startMin.toString().padStart(2, '0')}`,
      end: `${end24Hour.toString().padStart(2, '0')}:${endMin.toString().padStart(2, '0')}`
    };
  } catch (error) {
    console.error('Error parsing working hours:', error);
    return null;
  }
};

// Convert 12-hour format to 24-hour
const convertTo24Hour = (hour: number, period: string): number => {
  if (period.toUpperCase() === 'AM') {
    return hour === 12 ? 0 : hour;
  } else {
    return hour === 12 ? 12 : hour + 12;
  }
};

// Convert 24-hour time to 12-hour format with AM/PM
export const formatTimeTo12Hour = (time: string): string => {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
};

// Generate time slots based on clinic hours (30-minute intervals)
export const generateTimeSlots = (workingHours?: string, intervalMinutes: number = 30): string[] => {
  const hours = parseWorkingHours(workingHours);
  if (!hours) {
    // Default time slots if no clinic hours provided
    return ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];
  }

  const slots: string[] = [];
  const [startHour, startMin] = hours.start.split(':').map(Number);
  const [endHour, endMin] = hours.end.split(':').map(Number);
  
  let currentHour = startHour;
  let currentMin = startMin;
  
  const endTotalMin = endHour * 60 + endMin;
  
  while (true) {
    const currentTotalMin = currentHour * 60 + currentMin;
    if (currentTotalMin >= endTotalMin) break;
    
    slots.push(`${currentHour.toString().padStart(2, '0')}:${currentMin.toString().padStart(2, '0')}`);
    
    currentMin += intervalMinutes;
    if (currentMin >= 60) {
      currentHour += 1;
      currentMin -= 60;
    }
  }
  
  return slots;
};

// Check if a time is within clinic working hours
export const isTimeWithinClinicHours = (time: string, workingHours?: string): boolean => {
  const hours = parseWorkingHours(workingHours);
  if (!hours) return true; // If no clinic hours defined, allow any time
  
  try {
    const [timeHour, timeMin] = time.split(':').map(Number);
    const [startHour, startMin] = hours.start.split(':').map(Number);
    const [endHour, endMin] = hours.end.split(':').map(Number);
    
    const timeInMin = timeHour * 60 + timeMin;
    const startInMin = startHour * 60 + startMin;
    const endInMin = endHour * 60 + endMin;
    
    return timeInMin >= startInMin && timeInMin < endInMin;
  } catch (error) {
    console.error('Error checking time within clinic hours:', error);
    return false;
  }
};

// Parse custom time input (handles both 24-hour and 12-hour formats)
export const parseTimeInput = (input: string): string | null => {
  if (!input.trim()) return null;
  
  // Remove extra spaces
  const cleaned = input.trim();
  
  // Try 24-hour format: "14:30" or "14:45"
  const format24 = /^(\d{1,2}):(\d{2})$/.exec(cleaned);
  if (format24) {
    const hour = parseInt(format24[1]);
    const min = parseInt(format24[2]);
    if (hour >= 0 && hour < 24 && min >= 0 && min < 60) {
      return `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
    }
  }
  
  // Try 12-hour format: "2:30 PM", "2:30PM", "02:30 PM", etc.
  const format12 = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(cleaned);
  if (format12) {
    let hour = parseInt(format12[1]);
    const min = parseInt(format12[2]);
    const period = format12[3].toUpperCase();
    
    if (min >= 0 && min < 60) {
      hour = convertTo24Hour(hour, period);
      if (hour >= 0 && hour < 24) {
        return `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
      }
    }
  }
  
  return null;
};

// Validate and format time input
export const validateAndFormatTime = (input: string, workingHours?: string): { time: string | null; error: string | null } => {
  const parsedTime = parseTimeInput(input);
  
  if (!parsedTime) {
    return { time: null, error: 'Invalid time format. Use HH:MM or HH:MM AM/PM' };
  }
  
  if (!isTimeWithinClinicHours(parsedTime, workingHours)) {
    const hours = parseWorkingHours(workingHours);
    if (hours) {
      return { 
        time: null, 
        error: `Time must be between ${formatTimeTo12Hour(hours.start)} and ${formatTimeTo12Hour(hours.end)}` 
      };
    }
  }
  
  return { time: parsedTime, error: null };
};

// Get clinic hours display string (e.g., "8:00 AM - 6:00 PM")
export const getClinicHoursDisplay = (workingHours?: string): string => {
  const hours = parseWorkingHours(workingHours);
  if (!hours) return 'Clinic hours not set';
  
  return `${formatTimeTo12Hour(hours.start)} - ${formatTimeTo12Hour(hours.end)}`;
};
