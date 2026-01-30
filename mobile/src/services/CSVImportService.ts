import { Activity } from '../types';

/**
 * Service to import and parse Garmin Activities CSV data
 */
class CSVImportService {
  /**
   * Parse CSV content into Activity objects
   */
  parseCSV(csvContent: string): Activity[] {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 2) return [];

    const headers = this.parseCSVLine(lines[0]);
    const activities: Activity[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCSVLine(lines[i]);
      const activity = this.mapRowToActivity(headers, values, i);
      if (activity) {
        activities.push(activity);
      }
    }

    return activities.sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  /**
   * Parse a CSV line handling quoted values
   */
  private parseCSVLine(line: string): string[] {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());

    return values;
  }

  /**
   * Map CSV row to Activity object
   */
  private mapRowToActivity(
    headers: string[],
    values: string[],
    index: number
  ): Activity | null {
    const getValue = (header: string): string => {
      const idx = headers.indexOf(header);
      return idx >= 0 ? values[idx] || '' : '';
    };

    const activityType = getValue('Activity Type');
    if (activityType !== 'Running' && activityType !== 'Treadmill Running') {
      return null;
    }

    const dateStr = getValue('Date');
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return null;

    return {
      id: `activity-${index}-${date.getTime()}`,
      type: activityType as 'Running' | 'Treadmill Running',
      date,
      title: getValue('Title') || activityType,
      distance: this.parseNumber(getValue('Distance')),
      duration: this.parseDuration(getValue('Time')),
      calories: this.parseNumber(getValue('Calories')),
      avgHR: this.parseNumber(getValue('Avg HR')),
      maxHR: this.parseNumber(getValue('Max HR')),
      avgCadence: this.parseNumber(getValue('Avg Run Cadence')),
      maxCadence: this.parseNumber(getValue('Max Run Cadence')),
      avgPace: this.normalizePace(getValue('Avg Pace')),
      bestPace: this.normalizePace(getValue('Best Pace')),
      totalAscent: this.parseNumber(getValue('Total Ascent')),
      totalDescent: this.parseNumber(getValue('Total Descent')),
      steps: this.parseNumber(getValue('Steps').replace(/,/g, '')),
    };
  }

  /**
   * Parse a number from string, handling various formats
   */
  private parseNumber(value: string): number {
    if (!value || value === '--') return 0;
    const cleaned = value.replace(/,/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  }

  /**
   * Parse duration string to seconds
   * Supports formats: "HH:MM:SS", "MM:SS", "MM:SS.S"
   */
  private parseDuration(value: string): number {
    if (!value || value === '--') return 0;

    const parts = value.split(':').map((p) => parseFloat(p));
    if (parts.length === 3) {
      // HH:MM:SS
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    } else if (parts.length === 2) {
      // MM:SS
      return parts[0] * 60 + parts[1];
    }
    return 0;
  }

  /**
   * Normalize pace string to "MM:SS" format
   */
  private normalizePace(value: string): string {
    if (!value || value === '--') return '0:00';
    // Remove "/km" suffix if present
    return value.replace('/km', '').trim();
  }
}

export const csvImportService = new CSVImportService();
export default csvImportService;
