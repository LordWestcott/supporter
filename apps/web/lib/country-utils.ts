import * as ct from "countries-and-timezones";

/**
 * Derives the first associated country code and display name for an IANA timezone identifier.
 *
 * @param timezone - An IANA timezone identifier (for example, "Europe/Paris")
 * @returns An object with `code` (ISO country code) and `name` (country name or the code if name is unavailable), or `null` when `timezone` is falsy or no country information is found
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
 * Builds the URL for a 40px PNG flag image for the specified country.
 *
 * @param countryCode - The ISO 3166-1 alpha-2 country code (case-insensitive)
 * @returns The flag image URL in the form `https://flagcdn.com/w40/{lowercase countryCode}.png`
 */
export function getCountryFlagUrl(countryCode: string) {
  return `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
}