// Security utilities for the application

/**
 * Validates a JWT token structure
 * @param token The JWT token to validate
 * @returns Boolean indicating if the token is structurally valid
 */
export function isValidJWT(token: string): boolean {
  if (!token) return false;
  
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  
  try {
    // Decode header (just to check structure, not validating signature)
    const header = JSON.parse(atob(parts[0]));
    if (!header.alg || !header.typ) return false;
    
    // Decode payload (just to check structure)
    const payload = JSON.parse(atob(parts[1]));
    if (!payload.exp || !payload.iat) return false;
    
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Checks if a JWT token is expired
 * @param token The JWT token to check
 * @returns Boolean indicating if the token is expired
 */
export function isTokenExpired(token: string): boolean {
  if (!token) return true;
  
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    
    const payload = JSON.parse(atob(parts[1]));
    const currentTime = Math.floor(Date.now() / 1000);
    
    return payload.exp < currentTime;
  } catch (error) {
    return true;
  }
}

/**
 * Validates user permissions based on role
 * @param userRole The role of the user
 * @param requiredRoles The roles required to access a resource
 * @returns Boolean indicating if the user has the required permissions
 */
export function hasPermission(userRole: string, requiredRoles: string[]): boolean {
  return requiredRoles.includes(userRole);
}

/**
 * Sanitizes user input to prevent XSS attacks
 * @param input The input string to sanitize
 * @returns The sanitized string
 */
export function sanitizeInput(input: string): string {
  if (!input) return '';
  
  return input
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, ''');
}

/**
 * Validates password strength
 * @param password The password to validate
 * @returns Boolean indicating if the password meets strength requirements
 */
export function isStrongPassword(password: string): boolean {
  if (!password) return false;
  
  // At least 8 characters, one uppercase, one lowercase, one number, one special character
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return regex.test(password);
}

/**
 * Validates email format
 * @param email The email to validate
 * @returns Boolean indicating if the email is valid
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false;
  
  const regex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;
  return regex.test(email);
}

/**
 * Checks if a user has a specific role
 * @param user The user object
 * @param role The role to check
 * @returns Boolean indicating if the user has the specified role
 */
export function hasRole(user: { role: string }, role: string): boolean {
  return user.role === role;
}

/**
 * Validates API response structure
 * @param response The API response to validate
 * @param expectedFields The fields that should be present in the response
 * @returns Boolean indicating if the response has the expected structure
 */
export function validateAPIResponse(response: any, expectedFields: string[]): boolean {
  if (!response) return false;
  
  return expectedFields.every(field => response.hasOwnProperty(field));
}