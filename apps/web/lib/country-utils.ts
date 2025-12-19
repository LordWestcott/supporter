import * as ct from "countries-and-timezones";

/**
 * Derives an ISO country code and display name from an IANA timezone string.
 *
 * @param timezone - An IANA timezone identifier (e.g., "America/Los_Angeles")
 * @returns `{ code: string; name: string } | null` — An object containing the ISO country code in `code` and the country's display name in `name`, or `null` if the timezone is falsy or has no associated country
 */
export function getCountryFromTimezone(timezone: string) {
  if (!timezone) {
    return null;
  }
  const timeZoneInfo = ct.getTimezone(timezone);
  if (!timeZoneInfo?.countries?.length) {
    return null;
  }
  const countryCode = timeZoneInfo.countries[0];
  const country = ct.getCountry(countryCode as string);
  return {
    code: countryCode,
    name: country?.name || countryCode,
  };
}

/**
 * Builds a 40px-wide flag image URL for the given ISO 3166-1 alpha-2 country code.
 *
 * @param countryCode - The ISO 3166-1 alpha-2 country code (case-insensitive)
 * @returns The PNG flag image URL at 40px width for the specified country code
 */
export function getCountryFlagUrl(countryCode: string) {
  return `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
}